"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { lockUserAction, resetPasswordAction, unlockUserAction } from "../actions/user-actions";
import type { AccountAction, User } from "../types";
import { isTemporarilyLocked } from "../utils/account-actions";
import { userDisplayName } from "../utils/user-columns";
import { TemporaryPasswordDialog } from "./temporary-password-dialog";

export type PendingAccountAction = { user: User; action: AccountAction };

const CONFIRM: Record<
  AccountAction,
  {
    title: string;
    label: string;
    destructive: boolean;
    text: (name: string, user: User) => string;
  }
> = {
  lock: {
    title: "Khoá tài khoản?",
    label: "Khoá tài khoản",
    destructive: true,
    text: (name) =>
      `${name} sẽ bị đăng xuất khỏi mọi thiết bị và không đăng nhập được cho đến khi mở khoá.`,
  },
  unlock: {
    title: "Mở khoá tài khoản?",
    label: "Mở khoá",
    destructive: false,
    text: (name, user) =>
      isTemporarilyLocked(user)
        ? `${name} đang bị khoá tạm do nhập sai mật khẩu nhiều lần. Mở khoá để họ đăng nhập lại ngay với mật khẩu hiện tại.`
        : `${name} sẽ đăng nhập lại được với mật khẩu hiện tại.`,
  },
  reset: {
    title: "Đặt lại mật khẩu?",
    label: "Đặt lại mật khẩu",
    destructive: true,
    text: (name) =>
      `Mật khẩu hiện tại của ${name} hết hiệu lực, mọi phiên đăng nhập bị thu hồi. Bạn sẽ nhận mật khẩu tạm để gửi cho họ.`,
  },
};

type UserAccountDialogsProps = { pending: PendingAccountAction | null; onClose: () => void };

/** Confirm step for lock / unlock / reset password, then the one-time password after a reset. */
export function UserAccountDialogs({ pending, onClose }: UserAccountDialogsProps) {
  const [isPending, startTransition] = useTransition();
  const [issued, setIssued] = useState<{ password: string; accountLabel: string } | null>(null);
  const confirm = pending ? CONFIRM[pending.action] : null;

  const handleConfirm = () => {
    if (!pending) return;
    const { user, action } = pending;
    startTransition(async () => {
      if (action === "reset") {
        const result = await resetPasswordAction(user.id);
        if (!result.success || !result.data) return void toast.error(result.message);
        setIssued({ password: result.data.temporaryPassword, accountLabel: userDisplayName(user) });
        toast.success(result.message);
        onClose();
        return;
      }
      const result =
        action === "lock" ? await lockUserAction(user.id) : await unlockUserAction(user.id);
      if (!result.success) return void toast.error(result.message);
      toast.success(result.message);
      onClose();
    });
  };

  return (
    <>
      <ConfirmDialog
        open={pending !== null}
        onOpenChange={(open) => !open && onClose()}
        title={confirm?.title ?? ""}
        description={
          pending && confirm ? confirm.text(userDisplayName(pending.user), pending.user) : ""
        }
        confirmLabel={confirm?.label ?? ""}
        destructive={confirm?.destructive}
        isPending={isPending}
        onConfirm={handleConfirm}
      />
      <TemporaryPasswordDialog
        password={issued?.password ?? null}
        accountLabel={issued?.accountLabel ?? ""}
        onClose={() => setIssued(null)}
      />
    </>
  );
}
