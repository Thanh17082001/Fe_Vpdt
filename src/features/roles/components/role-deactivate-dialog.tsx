"use client";

import { UserX } from "lucide-react";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";

type RoleDeactivateDialogProps = {
  open: boolean;
  roleName: string;
  holderCount: number;
  isPending: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

/** Holders lose the role's permissions the moment it is saved as inactive. */
export function RoleDeactivateDialog({
  open,
  roleName,
  holderCount,
  isPending,
  onConfirm,
  onCancel,
}: RoleDeactivateDialogProps) {
  return (
    <ConfirmDialog
      open={open}
      onOpenChange={(next) => !next && onCancel()}
      title="Ngừng dùng vai trò?"
      description={`${holderCount} tài khoản đang giữ vai trò "${roleName}" sẽ mất các quyền của vai trò này ngay sau khi lưu.`}
      confirmLabel="Ngừng dùng và lưu"
      icon={UserX}
      destructive
      isPending={isPending}
      onConfirm={onConfirm}
    />
  );
}
