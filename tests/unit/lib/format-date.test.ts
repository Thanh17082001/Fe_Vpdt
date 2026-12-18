import { describe, expect, it } from "vitest";
import { formatDate, formatDateTime, initialsOf } from "@/lib/utils";

describe("formatDate / formatDateTime", () => {
  it("shows Vietnam time (UTC+7) whatever the machine time zone", () => {
    expect(formatDate("2026-12-17T18:30:00.000Z")).toBe("18/12/2026");
    expect(formatDateTime("2026-12-17T03:05:00.000Z")).toBe("17/12/2026 10:05");
  });

  it("returns an empty string for missing or invalid input", () => {
    expect(formatDate(null)).toBe("");
    expect(formatDate(undefined)).toBe("");
    expect(formatDateTime("not a date")).toBe("");
  });
});

describe("initialsOf", () => {
  it("uses the given name, then the family name", () => {
    expect(initialsOf("Nguyễn Văn An")).toBe("AN");
    expect(initialsOf("  Đức  ")).toBe("Đ");
  });
});
