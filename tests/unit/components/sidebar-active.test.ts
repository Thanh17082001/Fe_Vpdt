import { describe, expect, it } from "vitest";
import { isActivePath } from "@/components/layout/sidebar/sidebar-link";
import { ROUTES } from "@/lib/constants/routes";

describe("isActivePath", () => {
  it("matches home exactly", () => {
    expect(isActivePath("/", ROUTES.DASHBOARD.HOME)).toBe(true);
    expect(isActivePath("/admin/users", ROUTES.DASHBOARD.HOME)).toBe(false);
  });

  it("keeps an item active on its sub-pages", () => {
    expect(isActivePath("/admin/users/u1", ROUTES.ADMIN.USERS.INDEX)).toBe(true);
  });

  it("never marks the shared 404 link of unbuilt modules active", () => {
    expect(isActivePath(ROUTES.NOT_FOUND, ROUTES.NOT_FOUND)).toBe(false);
  });
});
