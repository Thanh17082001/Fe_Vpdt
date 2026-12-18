import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createSingleFlight } from "@/lib/api/single-flight";

type Result = { ok: boolean; value: number };

const deferred = () => {
  let resolve!: (value: Result) => void;
  const promise = new Promise<Result>((r) => (resolve = r));
  return { promise, resolve };
};

describe("createSingleFlight", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  const create = () =>
    createSingleFlight<Result>({ reuseMs: 30_000, isReusable: (result) => result.ok });

  it("runs one task for concurrent callers with the same key", async () => {
    const run = create();
    const pending = deferred();
    const task = vi.fn(() => pending.promise);

    const first = run("rt-1", task);
    const second = run("rt-1", task);
    pending.resolve({ ok: true, value: 1 });

    await expect(Promise.all([first, second])).resolves.toEqual([
      { ok: true, value: 1 },
      { ok: true, value: 1 },
    ]);
    expect(task).toHaveBeenCalledTimes(1);
  });

  it("keeps different keys independent", async () => {
    const run = create();
    const task = vi.fn(async () => ({ ok: true, value: 1 }));
    await Promise.all([run("rt-1", task), run("rt-2", task)]);
    expect(task).toHaveBeenCalledTimes(2);
  });

  it("reuses a successful result within the window, then runs again", async () => {
    const run = create();
    const task = vi.fn(async () => ({ ok: true, value: 1 }));

    await run("rt-1", task);
    vi.advanceTimersByTime(29_000);
    await run("rt-1", task);
    expect(task).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(2_000);
    await run("rt-1", task);
    expect(task).toHaveBeenCalledTimes(2);
  });

  it("does not reuse failed results or rejections", async () => {
    const run = create();
    const failing = vi.fn(async () => ({ ok: false, value: 0 }));
    await run("rt-1", failing);
    await run("rt-1", failing);
    expect(failing).toHaveBeenCalledTimes(2);

    const throwing = vi.fn(async (): Promise<Result> => {
      throw new Error("network");
    });
    await expect(run("rt-2", throwing)).rejects.toThrow("network");
    await expect(run("rt-2", throwing)).rejects.toThrow("network");
    expect(throwing).toHaveBeenCalledTimes(2);
  });
});
