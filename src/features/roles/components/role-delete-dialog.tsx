"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Trash2, TriangleAlert } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { ROUTES } from "@/lib/constants/routes";
import { deleteRoleAction } from "../actions/role-actions";
import type { Role } from "../types";

type RoleDeleteDialogProps = { role: Role | null; onClose: () => void; onDeleted?: () => void };

/**
 * A role that is still held cannot be deleted (the API answers 409), so the dialog then points
 * to the holders instead of offering a delete that would fail.
 */
export function RoleDeleteDialog({ role, onClose, onDeleted }: RoleDeleteDialogProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const isHeld = (role?.holderCount ?? 0) > 0;

  const handleDelete = () => {
    if (!role) return;
    startTransition(async () => {
      const result = await deleteRoleAction(role.id);
      if (!result.success) {
        toast.error(result.message);
        return;
      }
      toast.success(result.message);
      onClose();
      onDeleted?.();
    });
  };

  const showHolders = () => {
    if (!role) return;
    onClose();
    router.push(ROUTES.ADMIN.USERS.BY_ROLE(role.id));
  };

  return (
    <ConfirmDialog
      open={role !== null}
      onOpenChange={(open) => !open && onClose()}
      title={isHeld ? "Chưa thể xoá vai trò" : "Xoá vai trò?"}
      description={
        isHeld
          ? `Vai trò "${role?.name ?? ""}" đang được giao cho ${role?.holderCount ?? 0} tài khoản. Hãy thu hồi vai trò ở các tài khoản này trước khi xoá.`
          : `Vai trò "${role?.name ?? ""}" sẽ bị xoá. Lịch sử phân quyền trước đây vẫn được giữ.`
      }
      confirmLabel={
        isHeld ? (
          <>
            Xem {role?.holderCount ?? 0} tài khoản
            <ArrowRight aria-hidden />
          </>
        ) : (
          "Xoá vai trò"
        )
      }
      icon={isHeld ? TriangleAlert : Trash2}
      destructive={!isHeld}
      isPending={isPending}
      onConfirm={isHeld ? showHolders : handleDelete}
    />
  );
}
