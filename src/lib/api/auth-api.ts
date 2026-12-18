/**
 * Token endpoints of the back end, called server to server (server actions and middleware).
 * Uses only Web APIs so it also runs in the Edge middleware.
 */
import { serverEnv } from "@/lib/env";
import { NETWORK_ERROR_MESSAGE, RATE_LIMITED_MESSAGE, TOO_MANY_REQUESTS } from "./api-messages";
import { createSingleFlight } from "./single-flight";

export interface AuthTokens {
  accessToken: string;
  expiresIn: number;
  refreshToken: string;
  /** Seconds until the refresh token expires. */
  refreshMaxAge: number;
}

export type AuthResult =
  { ok: true; tokens: AuthTokens } | { ok: false; status: number; message: string };

const REFRESH_COOKIE = "vpdt_rt";
const CSRF_COOKIE = "vpdt_csrf";
const FALLBACK_REFRESH_SECONDS = 7 * 24 * 60 * 60;

/**
 * The back end treats a second rotation of the same refresh token as theft and revokes the whole
 * session. Pages fire several requests at once (prefetches, parallel loads), each passing through
 * the middleware with the same expiring token, so they must share a single rotation. The result
 * is kept briefly for requests that still carry the old cookie before the browser stores the new
 * one.
 */
const sharedRefresh = createSingleFlight<AuthResult>({
  reuseMs: 30_000,
  isReusable: (result) => result.ok,
});

export const AuthApi = {
  async login(email: string, password: string): Promise<AuthResult> {
    return tokenRequest("/auth/login", { body: JSON.stringify({ email, password }) });
  },

  /**
   * Rotates the refresh token. The CSRF double-submit pair is generated here: this call is
   * server to server, so both halves come from the Next server, never from the browser.
   */
  async refreshTokens(refreshToken: string): Promise<AuthResult> {
    return sharedRefresh(refreshToken, () =>
      tokenRequest("/auth/refresh", { headers: csrfHeaders(refreshToken) }),
    );
  },

  /**
   * Revokes the whole session. Either token is enough for the back end, so the access token is
   * sent too: it still signs the user out when the refresh cookie is gone.
   */
  async logout(session: {
    refreshToken: string | undefined;
    accessToken: string | undefined;
  }): Promise<void> {
    const headers = csrfHeaders(session.refreshToken);
    if (session.accessToken) headers.authorization = `Bearer ${session.accessToken}`;
    await fetch(`${serverEnv.BACKEND_API_URL}/auth/logout`, {
      method: "POST",
      cache: "no-store",
      headers,
    }).catch(() => undefined); // Local cookies are cleared regardless; the token expires anyway.
  },
};

/**
 * CSRF double-submit pair (plus the refresh cookie when there is one), as `/auth/refresh` and
 * `/auth/logout` expect.
 */
function csrfHeaders(refreshToken: string | undefined): Record<string, string> {
  const csrf = crypto.randomUUID();
  const csrfCookie = `${CSRF_COOKIE}=${csrf}`;
  return {
    cookie: refreshToken ? `${REFRESH_COOKIE}=${refreshToken}; ${csrfCookie}` : csrfCookie,
    "x-csrf-token": csrf,
  };
}

async function tokenRequest(
  path: string,
  init: { body?: string; headers?: Record<string, string> },
): Promise<AuthResult> {
  let res: Response;
  try {
    res = await fetch(`${serverEnv.BACKEND_API_URL}${path}`, {
      method: "POST",
      cache: "no-store",
      headers: { "content-type": "application/json", ...init.headers },
      body: init.body,
    });
  } catch {
    return { ok: false, status: 503, message: NETWORK_ERROR_MESSAGE };
  }
  if (res.status === TOO_MANY_REQUESTS) {
    return { ok: false, status: res.status, message: RATE_LIMITED_MESSAGE };
  }

  const body = (await res.json().catch(() => null)) as {
    data?: { accessToken?: string; expiresIn?: number };
    message?: string;
  } | null;
  const refresh = readRefreshCookie(res.headers.getSetCookie());
  if (!res.ok || !body?.data?.accessToken || !refresh) {
    return { ok: false, status: res.status, message: body?.message ?? NETWORK_ERROR_MESSAGE };
  }
  return {
    ok: true,
    tokens: {
      accessToken: body.data.accessToken,
      expiresIn: body.data.expiresIn ?? 900,
      refreshToken: refresh.value,
      refreshMaxAge: refresh.maxAge,
    },
  };
}

function readRefreshCookie(setCookies: string[]): { value: string; maxAge: number } | null {
  const raw = setCookies.find((c) => c.startsWith(`${REFRESH_COOKIE}=`));
  if (!raw) return null;
  const [pair, ...attributes] = raw.split(";");
  const value = decodeURIComponent(pair?.slice(REFRESH_COOKIE.length + 1) ?? "");
  if (!value) return null;
  const expires = attributes.find((a) => a.trim().toLowerCase().startsWith("expires="));
  const expiresAt = expires ? Date.parse(expires.split("=").slice(1).join("=")) : NaN;
  const maxAge = Number.isNaN(expiresAt)
    ? FALLBACK_REFRESH_SECONDS
    : Math.floor((expiresAt - Date.now()) / 1000);
  return { value, maxAge };
}
