import { describe, expect, it } from "vitest";
import { cn, formatCurrency, formatNumber } from "@/lib/utils";

describe("formatNumber", () => {
  it("groups thousands with commas, independent of locale", () => {
    expect(formatNumber(0)).toBe("0");
    expect(formatNumber(1234)).toBe("1,234");
    expect(formatNumber(1234567.89)).toBe("1,234,567.89");
  });

  it("keeps the sign on negative numbers", () => {
    expect(formatNumber(-98765)).toBe("-98,765");
  });
});

describe("formatCurrency", () => {
  it("prefixes $ and rounds to 2 decimals", () => {
    expect(formatCurrency(48200)).toBe("$48,200");
    expect(formatCurrency(1999.999)).toBe("$2,000");
    expect(formatCurrency(12.5)).toBe("$12.5");
  });
});

describe("cn", () => {
  it("merges conflicting Tailwind classes, last one wins", () => {
    expect(cn("px-2 py-1", "px-4")).toBe("py-1 px-4");
    expect(cn("text-sm", false && "hidden", undefined)).toBe("text-sm");
  });
});
