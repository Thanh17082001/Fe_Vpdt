import { describe, expect, it } from "vitest";
import { isOrderedRange } from "@/features/audit/types";
import { toAuditInstants } from "@/features/audit/utils/day-range";

describe("toAuditInstants", () => {
  it("covers whole Vietnam days, both ends inclusive", () => {
    expect(toAuditInstants({ from: "2026-12-01", to: "2026-12-18" })).toEqual({
      from: "2026-12-01T00:00:00.000+07:00",
      to: "2026-12-18T23:59:59.999+07:00",
    });
  });

  it("starts the day at 17:00 UTC of the previous day", () => {
    const { from } = toAuditInstants({ from: "2026-12-01" });
    expect(new Date(from ?? "").toISOString()).toBe("2026-11-30T17:00:00.000Z");
  });

  it("leaves missing ends open", () => {
    expect(toAuditInstants({})).toEqual({ from: undefined, to: undefined });
  });
});

describe("isOrderedRange", () => {
  it("allows open or same-day ranges", () => {
    expect(isOrderedRange({})).toBe(true);
    expect(isOrderedRange({ from: "2026-12-01" })).toBe(true);
    expect(isOrderedRange({ from: "2026-12-01", to: "2026-12-01" })).toBe(true);
  });

  it("rejects a range that ends before it starts", () => {
    expect(isOrderedRange({ from: "2026-12-02", to: "2026-12-01" })).toBe(false);
  });
});
