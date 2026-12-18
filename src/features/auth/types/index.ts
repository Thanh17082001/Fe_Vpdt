import { z } from "zod";
import type { ActionResult } from "@/types/action";

/** Mirrors the back end's password policy (src/auth/password.ts) so errors show before submit. */
export const PASSWORD_POLICY = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,128}$/;
export const PASSWORD_POLICY_MESSAGE = "Mật khẩu 8–128 ký tự, gồm chữ hoa, chữ thường và chữ số";

export const loginSchema = z.object({
  email: z.email("Email không đúng định dạng"),
  password: z.string().min(1, "Vui lòng nhập mật khẩu"),
});

export type LoginFormData = z.infer<typeof loginSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Vui lòng nhập mật khẩu hiện tại"),
    newPassword: z.string().regex(PASSWORD_POLICY, PASSWORD_POLICY_MESSAGE),
    confirmPassword: z.string().min(1, "Vui lòng nhập lại mật khẩu mới"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Mật khẩu nhập lại không khớp",
    path: ["confirmPassword"],
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    message: "Mật khẩu mới phải khác mật khẩu hiện tại",
    path: ["newPassword"],
  });

export type ChangePasswordFormData = z.infer<typeof changePasswordSchema>;

export type AuthActionResult<T = undefined> = ActionResult<T>;

export const ACCOUNT_TABS = ["info", "password"] as const;
export type AccountTab = (typeof ACCOUNT_TABS)[number];

export const ACCOUNT_TAB_LABEL: Record<AccountTab, string> = {
  info: "Thông tin tài khoản",
  password: "Đổi mật khẩu",
};

export function isAccountTab(value: string): value is AccountTab {
  return ACCOUNT_TABS.some((tab) => tab === value);
}
