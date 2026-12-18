import { type NextRequest, NextResponse } from "next/server";
import { AuthApi } from "@/lib/api/auth-api";
import {
  accessTokenExpiresAt,
  REFRESH_LEEWAY_SECONDS,
  SESSION_COOKIES,
  SESSION_ENDED_QUERY,
  sessionCookieOptions,
} from "@/lib/api/session-cookies";
import { PUBLIC_PATHS, ROUTES } from "@/lib/constants/routes";

/**
 * Session gate for every page and server action:
 * - no session → login (with `next` to come back);
 * - access token missing or about to expire → rotate it once with the refresh token, so pages
 *   and actions always call the API with a valid token;
 * - already signed in → keep them away from the login page.
 */
export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const isPublic = PUBLIC_PATHS.includes(pathname);
  const access = request.cookies.get(SESSION_COOKIES.access)?.value;
  const refresh = request.cookies.get(SESSION_COOKIES.refresh)?.value;

  if (!refresh) {
    return isPublic ? NextResponse.next() : toLogin(request, `${pathname}${search}`);
  }
  if (isPublic) {
    const isSessionEnded =
      request.nextUrl.searchParams.get(SESSION_ENDED_QUERY.key) === SESSION_ENDED_QUERY.value;
    return isSessionEnded
      ? clearSession(NextResponse.next())
      : NextResponse.redirect(new URL(ROUTES.DASHBOARD.HOME, request.url));
  }

  const expiresAt = accessTokenExpiresAt(access);
  const nowSeconds = Math.floor(Date.now() / 1000);
  if (expiresAt && expiresAt - REFRESH_LEEWAY_SECONDS > nowSeconds) return NextResponse.next();

  const result = await AuthApi.refreshTokens(refresh);
  if (!result.ok) return toLogin(request, `${pathname}${search}`);

  const { accessToken, expiresIn, refreshToken, refreshMaxAge } = result.tokens;
  // Hand the new token to this very request, then persist both cookies in the browser.
  request.cookies.set(SESSION_COOKIES.access, accessToken);
  request.cookies.set(SESSION_COOKIES.refresh, refreshToken);
  const response = NextResponse.next({ request });
  response.cookies.set(SESSION_COOKIES.access, accessToken, sessionCookieOptions(expiresIn));
  response.cookies.set(SESSION_COOKIES.refresh, refreshToken, sessionCookieOptions(refreshMaxAge));
  return response;
}

function toLogin(request: NextRequest, next: string) {
  const url = new URL(ROUTES.AUTH.LOGIN, request.url);
  if (next !== ROUTES.DASHBOARD.HOME) url.searchParams.set("next", next);
  return clearSession(NextResponse.redirect(url));
}

function clearSession(response: NextResponse) {
  response.cookies.delete(SESSION_COOKIES.access);
  response.cookies.delete(SESSION_COOKIES.refresh);
  return response;
}

export const config = {
  // Everything except Next internals, static files and the health probe.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api/health|.*\\.[\\w]+$).*)"],
};
