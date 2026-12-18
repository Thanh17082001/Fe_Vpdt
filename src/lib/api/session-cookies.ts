/**
 * BFF session cookies. The browser holds them but can never read them (httpOnly): every call
 * to the back end goes through the Next server, which attaches the token itself.
 */
export const SESSION_COOKIES = {
  /** Short-lived access JWT from the back end. */
  access: "fx_at",
  /** Opaque, rotating refresh token from the back end. */
  refresh: "fx_rt",
} as const;

/**
 * Query flag the server adds when the back end rejects a token the cookies still hold (user
 * locked, sessions revoked). The middleware then clears the cookies instead of bouncing the
 * user back into the app, which would loop.
 */
export const SESSION_ENDED_QUERY = { key: "session", value: "ended" } as const;

/** Refresh this many seconds before the access token expires, so in-flight calls never fail. */
export const REFRESH_LEEWAY_SECONDS = 30;

export function sessionCookieOptions(maxAgeSeconds: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: Math.max(0, Math.floor(maxAgeSeconds)),
  };
}

/**
 * Reads `exp` from a JWT without verifying it. Only used to decide when to refresh: the back
 * end verifies every token it receives.
 */
export function accessTokenExpiresAt(token: string | undefined): number | null {
  const payload = token?.split(".")[1];
  if (!payload) return null;
  try {
    const json = JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/"))) as {
      exp?: unknown;
    };
    return typeof json.exp === "number" ? json.exp : null;
  } catch {
    return null; // Malformed token: treat as expired so the session is refreshed or dropped.
  }
}
