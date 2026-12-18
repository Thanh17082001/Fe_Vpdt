import { describe, expect, it } from "vitest";
import { ACCOUNT_TABS, isAccountTab } from "@/features/auth/types";

describe("isAccountTab", () => {
  it("accepts every account tab", () => {
    for (const tab of ACCOUNT_TABS) expect(isAccountTab(tab)).toBe(true);
  });

  it("rejects anything else", () => {
    expect(isAccountTab("sessions")).toBe(false);
    expect(isAccountTab("")).toBe(false);
  });
});
