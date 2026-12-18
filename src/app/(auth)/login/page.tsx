import type { Metadata } from "next";
import { LoginForm } from "@/features/auth/components/login-form";
import { safeRedirectPath } from "@/features/auth/utils/safe-redirect";
import { SESSION_ENDED_QUERY } from "@/lib/api/session-cookies";

export const metadata: Metadata = {
  title: "Đăng nhập",
  description: "Đăng nhập  E-OFFICE",
};

type PageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function LoginPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const next = typeof params.next === "string" ? params.next : undefined;
  return (
    <LoginForm
      redirectTo={safeRedirectPath(next)}
      isSessionEnded={params[SESSION_ENDED_QUERY.key] === SESSION_ENDED_QUERY.value}
    />
  );
}
