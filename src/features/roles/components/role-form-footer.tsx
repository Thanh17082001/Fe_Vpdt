"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle } from "lucide-react";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/constants/routes";

type RoleFormFooterProps = {
  isEditing: boolean;
  isDirty: boolean;
  isPending: boolean;
  added: number;
  removed: number;
  /** Accounts that get the permission change at once; 0 hides the warning. */
  affectedHolders: number;
};

/** Sticky save bar: what changed, who it affects, and a guarded cancel. */
export function RoleFormFooter(props: RoleFormFooterProps) {
  const { isEditing, isDirty, isPending, added, removed, affectedHolders } = props;
  const router = useRouter();
  const [isConfirmingLeave, setIsConfirmingLeave] = useState(false);
  const hasPermissionChanges = added + removed > 0;
  const leave = () => router.push(ROUTES.ADMIN.ROLES.INDEX);

  return (
    <div className="sticky bottom-0 z-10 -mx-4 flex flex-col gap-3 border-t border-border bg-background/95 px-4 py-3 backdrop-blur sm:mx-0 sm:flex-row sm:items-center sm:rounded-2xl sm:border">
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1 text-xs">
        {hasPermissionChanges ? (
          <span className="font-mono font-semibold">
            <span className="text-emerald-700 dark:text-emerald-400">+{added}</span>
            {" / "}
            <span className="text-rose-700 dark:text-rose-400">−{removed}</span>
            <span className="font-sans font-normal text-muted-foreground"> quyền</span>
          </span>
        ) : (
          <span className="text-muted-foreground">
            {isDirty ? "Có thay đổi chưa lưu" : "Chưa có thay đổi"}
          </span>
        )}
        {hasPermissionChanges && affectedHolders > 0 && (
          <span className="inline-flex items-center gap-1.5 font-medium text-amber-800 dark:text-amber-300">
            <AlertTriangle className="size-3.5 shrink-0" aria-hidden />
            Áp dụng ngay cho {affectedHolders} tài khoản
          </span>
        )}
      </div>
      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={isPending}
          onClick={() => (isDirty ? setIsConfirmingLeave(true) : leave())}
        >
          Huỷ
        </Button>
        <Button type="submit" isLoading={isPending}>
          {isEditing ? "Lưu thay đổi" : "Tạo vai trò"}
        </Button>
      </div>
      <ConfirmDialog
        open={isConfirmingLeave}
        onOpenChange={setIsConfirmingLeave}
        title="Bỏ các thay đổi?"
        description="Những thay đổi chưa lưu trên vai trò này sẽ bị mất."
        confirmLabel="Bỏ thay đổi"
        destructive
        onConfirm={leave}
      />
    </div>
  );
}
