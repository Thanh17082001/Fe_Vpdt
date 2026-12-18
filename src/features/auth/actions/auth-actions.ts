"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { invalidInput } from "@/lib/action-result";
import { apiFetch, toUserMessage } from "@/lib/api/api-client";
import { AuthApi, type AuthTokens } from "@/lib/api/auth-api";
import { SESSION_COOKIES, sessionCookieOptions } from "@/lib/api/session-cookies";
import { ROUTES } from "@/lib/constants/routes";
import { changePasswordSchema, loginSchema, type AuthActionResult } from "../types";

/** The back end signs out other devices and keeps the current session (handoff 18/12, 7.1). */
const PASSWORD_CHANGED_MESSAGE = "Đã đổi mật khẩu. Các thiết bị khác đã được đăng xuất.";

export async function loginAction(input: unknown): Promise<AuthActionResult> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) return invalidInput(parsed.error);

  const result = await AuthApi.login(parsed.data.email, parsed.data.password);
  if (!result.ok) return { success: false, message: result.message };

  await storeSession(result.tokens);
  return { success: true, message: "Đăng nhập thành công" };
}

export async function logoutAction(): Promise<never> {
  const store = await cookies();
  const refreshToken = store.get(SESSION_COOKIES.refresh)?.value;
  const accessToken = store.get(SESSION_COOKIES.access)?.value;
  if (refreshToken || accessToken) await AuthApi.logout({ refreshToken, accessToken });
  store.delete(SESSION_COOKIES.access);
  store.delete(SESSION_COOKIES.refresh);
  redirect(ROUTES.AUTH.LOGIN);
}

export async function changePasswordAction(input: unknown): Promise<AuthActionResult> {
  const parsed = changePasswordSchema.safeParse(input);
  if (!parsed.success) return invalidInput(parsed.error);

  try {
    const res = await apiFetch<{ message?: string }>("/me/change-password", {
      method: "POST",
      body: {
        currentPassword: parsed.data.currentPassword,
        newPassword: parsed.data.newPassword,
      },
    });
    return { success: true, message: res.message ?? PASSWORD_CHANGED_MESSAGE };
  } catch (error) {
    return { success: false, message: toUserMessage(error, "Không đổi được mật khẩu.") };
  }
}

async function storeSession(tokens: AuthTokens): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIES.access, tokens.accessToken, sessionCookieOptions(tokens.expiresIn));
  store.set(
    SESSION_COOKIES.refresh,
    tokens.refreshToken,
    sessionCookieOptions(tokens.refreshMaxAge),
  );
}
