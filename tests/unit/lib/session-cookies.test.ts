import { describe, expect, it } from "vitest";
import { accessTokenExpiresAt } from "@/lib/api/session-cookies";

const base64Url = (value: object) =>
  btoa(JSON.stringify(value)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const tokenWith = (payload: object) => `header.${base64Url(payload)}.signature`;

describe("accessTokenExpiresAt", () => {
  it("reads exp from the payload", () => {
    expect(accessTokenExpiresAt(tokenWith({ sub: "u1", exp: 1_800_000_000 }))).toBe(1_800_000_000);
  });

  it("returns null when there is no usable exp", () => {
    expect(accessTokenExpiresAt(undefined)).toBeNull();
    expect(accessTokenExpiresAt("not-a-jwt")).toBeNull();
    expect(accessTokenExpiresAt("a.%%%.c")).toBeNull();
    expect(accessTokenExpiresAt(tokenWith({ exp: "soon" }))).toBeNull();
  });
});
