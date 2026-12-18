import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { RequiredPasswordChange } from "@/features/auth/components/required-password-change";
import { getSession } from "@/lib/auth/session";
import { ROUTES } from "@/lib/constants/routes";

export const metadata: Metadata = { title: "Đổi mật khẩu" };

/** Only for temporary passwords; a voluntary change happens in the account dialog. */
export default async function ChangePasswordPage() {
  const session = await getSession();
  if (!session.mustChangePassword) redirect(ROUTES.DASHBOARD.HOME);
  return <RequiredPasswordChange email={session.email} />;
}
