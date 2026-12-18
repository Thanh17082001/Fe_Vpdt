import { ROUTES } from "@/lib/constants/routes";

/**
 * Only same-origin paths are followed after login: "//evil.com" or "https://…" in `next` would
 * otherwise turn the login page into an open redirect.
 */
export function safeRedirectPath(next: string | undefined): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) {
    return ROUTES.DASHBOARD.HOME;
  }
  return next;
}
