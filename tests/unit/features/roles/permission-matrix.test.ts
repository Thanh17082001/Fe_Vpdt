import { describe, expect, it } from "vitest";
import { diffKeys, normalizeText, toggleKeys } from "@/features/roles/utils/permission-matrix";

describe("toggleKeys and diffKeys", () => {
  it("adds and removes keys without mutating the input", () => {
    const initial = new Set(["a", "b"]);
    const next = toggleKeys(toggleKeys(initial, ["c"], true), ["a"], false);
    expect([...initial]).toEqual(["a", "b"]);
    expect(diffKeys(initial, next)).toEqual({ added: 1, removed: 1 });
  });
});

describe("normalizeText", () => {
  it("folds đ and diacritics, so searches work without accents", () => {
    expect(normalizeText("Điều chuyển Lương")).toBe("dieu chuyen luong");
    expect(normalizeText("Xem bảng lương").includes(normalizeText("luong"))).toBe(true);
  });
});
