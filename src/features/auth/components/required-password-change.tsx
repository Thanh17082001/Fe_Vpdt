"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/constants/routes";
import { logoutAction } from "../actions/auth-actions";
import { ChangePasswordForm } from "./change-password-form";

/**
 * Forced change of a temporary password: the user cannot enter the app yet, so this sits on the
 * auth layout and offers sign-out in case it is not their account.
 */
export function RequiredPasswordChange({ email }: { email: string }) {
  const router = useRouter();

  const enterApp = () => {
    router.replace(ROUTES.DASHBOARD.HOME);
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Đổi mật khẩu</h1>
        <p className="text-xs text-muted-foreground">
          Bạn đang dùng mật khẩu tạm. Hãy đặt mật khẩu mới để tiếp tục sử dụng hệ thống.
        </p>
        <p className="text-xs text-muted-foreground">
          Đang đăng nhập: <span className="font-medium text-foreground">{email}</span>
        </p>
      </div>
      <ChangePasswordForm onSuccess={enterApp} />
      <form action={logoutAction}>
        <Button type="submit" variant="ghost" className="w-full text-muted-foreground">
          Đăng xuất
        </Button>
      </form>
    </div>
  );
}
