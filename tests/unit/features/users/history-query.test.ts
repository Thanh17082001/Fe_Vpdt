import { describe, expect, it } from "vitest";
import { HISTORY_FILTER_ACTION, historyQuerySchema, isHistoryFilter } from "@/features/users/types";

describe("historyQuerySchema", () => {
  it("accepts a filter, a page from 1 and a page size", () => {
    expect(historyQuerySchema.safeParse({ filter: "auth", page: 2, limit: 5 }).success).toBe(true);
  });

  it("caps the page size", () => {
    expect(historyQuerySchema.safeParse({ filter: "all", page: 1, limit: 0 }).success).toBe(false);
    expect(historyQuerySchema.safeParse({ filter: "all", page: 1, limit: 500 }).success).toBe(
      false,
    );
  });

  it("rejects unknown filters and invalid pages", () => {
    expect(historyQuerySchema.safeParse({ filter: "login", page: 1, limit: 5 }).success).toBe(
      false,
    );
    expect(historyQuerySchema.safeParse({ filter: "all", page: 0, limit: 5 }).success).toBe(false);
    expect(historyQuerySchema.safeParse({ filter: "all", page: 1.5, limit: 5 }).success).toBe(
      false,
    );
  });

  it("accepts an optional, ordered day range", () => {
    const base = { filter: "all", page: 1, limit: 5 };
    expect(historyQuerySchema.safeParse({ ...base, from: "2026-12-01" }).success).toBe(true);
    expect(
      historyQuerySchema.safeParse({ ...base, from: "2026-12-01", to: "2026-12-01" }).success,
    ).toBe(true);
  });

  it("rejects a reversed range or a non-date day", () => {
    const base = { filter: "all", page: 1, limit: 5 };
    const reversed = historyQuerySchema.safeParse({
      ...base,
      from: "2026-12-10",
      to: "2026-12-01",
    });
    expect(reversed.success).toBe(false);
    expect(reversed.error?.issues[0]?.path).toEqual(["to"]);
    expect(historyQuerySchema.safeParse({ ...base, from: "01/12/2026" }).success).toBe(false);
  });
});

describe("history filters", () => {
  it("recognises only the known filters", () => {
    expect(isHistoryFilter("all")).toBe(true);
    expect(isHistoryFilter("auth")).toBe(true);
    expect(isHistoryFilter("sessions")).toBe(false);
  });

  it("sends the auth prefix only for sign-in events", () => {
    expect(HISTORY_FILTER_ACTION.all).toBeUndefined();
    expect(HISTORY_FILTER_ACTION.auth).toBe("auth.");
  });
});
