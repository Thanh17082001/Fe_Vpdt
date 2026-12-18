"use client";

import { useState, useTransition } from "react";
import { LogOut, Monitor } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { useCan } from "@/components/shared/can";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PERMISSIONS } from "@/lib/constants/permissions";
import { formatDateTime } from "@/lib/utils";
import { revokeSessionAction } from "../actions/user-actions";
import type { UserSession } from "../types";

const UNKNOWN_DEVICE = "Thiết bị không xác định";

type UserSessionsPanelProps = { userId: string; sessions: UserSession[] };

export function UserSessionsPanel({ userId, sessions }: UserSessionsPanelProps) {
  const can = useCan();
  const [revoking, setRevoking] = useState<UserSession | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleRevoke = () => {
    if (!revoking) return;
    startTransition(async () => {
      const result = await revokeSessionAction(userId, revoking.id);
      if (!result.success) return void toast.error(result.message);
      toast.success(result.message);
      setRevoking(null);
    });
  };

  if (sessions.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
        Không có phiên đăng nhập nào đang hoạt động.
      </p>
    );
  }

  return (
    <>
      <ul className="space-y-2">
        {sessions.map((session) => (
          <li
            key={session.id}
            className="flex flex-col gap-2 rounded-xl border border-border bg-card p-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex min-w-0 items-start gap-3">
              <Monitor className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
              <div className="min-w-0 space-y-0.5">
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  <span className="truncate">{session.userAgent ?? UNKNOWN_DEVICE}</span>
                  {session.isCurrent && <Badge tone="success">Phiên của bạn</Badge>}
                </div>
                <p className="text-[11px] text-muted-foreground">
                  IP <span className="font-mono">{session.ip ?? "—"}</span> · Đăng nhập{" "}
                  {formatDateTime(session.createdAt)} · Hết hạn {formatDateTime(session.expiresAt)}
                </p>
              </div>
            </div>
            {can(PERMISSIONS.UserSession.Revoke) && !session.isCurrent && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setRevoking(session)}
                className="self-start"
              >
                <LogOut aria-hidden />
                Đăng xuất phiên này
              </Button>
            )}
          </li>
        ))}
      </ul>
      <ConfirmDialog
        open={revoking !== null}
        onOpenChange={(open) => !open && setRevoking(null)}
        title="Thu hồi phiên đăng nhập?"
        description="Thiết bị này bị đăng xuất ngay và phải đăng nhập lại."
        confirmLabel="Thu hồi phiên"
        destructive
        isPending={isPending}
        onConfirm={handleRevoke}
      />
    </>
  );
}
