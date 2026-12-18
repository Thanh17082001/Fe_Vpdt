import { describe, expect, it } from "vitest";
import { safeRedirectPath } from "@/features/auth/utils/safe-redirect";
import { ROUTES } from "@/lib/constants/routes";

describe("safeRedirectPath", () => {
  it("follows same-origin paths", () => {
    expect(safeRedirectPath("/admin/users?status=LOCKED")).toBe("/admin/users?status=LOCKED");
  });

  it("falls back to home for anything that could leave the site", () => {
    for (const next of [
      undefined,
      "",
      "https://evil.example",
      "//evil.example",
      "/\\evil.example",
      "admin",
    ]) {
      expect(safeRedirectPath(next)).toBe(ROUTES.DASHBOARD.HOME);
    }
  });
});
