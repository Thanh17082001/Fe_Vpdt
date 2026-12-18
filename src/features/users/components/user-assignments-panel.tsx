"use client";

import { useState, useTransition } from "react";
import { Plus, Undo2 } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { useCan } from "@/components/shared/can";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PERMISSIONS } from "@/lib/constants/permissions";
import { cn, formatDate, formatDateTime } from "@/lib/utils";
import type { Role } from "@/features/roles/types";
import { useSession } from "@/providers/session-provider";
import { revokeAssignmentAction } from "../actions/user-actions";
import { ASSIGNMENT_SOURCE_LABEL, type RoleAssignment } from "../types";
import { canRevokeAssignment } from "../utils/account-actions";
import { assignmentScopeLabel, type OrgUnits } from "../utils/scope";
import { UserAssignRoleDialog } from "./user-assign-role-dialog";

type UserAssignmentsPanelProps = {
  userId: string;
  assignments: RoleAssignment[];
  roles: Role[];
  units: OrgUnits;
};

export function UserAssignmentsPanel({
  userId,
  assignments,
  roles,
  units,
}: UserAssignmentsPanelProps) {
  const can = useCan();
  const canAssign = can(PERMISSIONS.User.AssignRole);
  const isSelf = useSession()?.id === userId;
  const [showRevoked, setShowRevoked] = useState(false);
  const [isAssigning, setIsAssigning] = useState(false);
  const [revoking, setRevoking] = useState<RoleAssignment | null>(null);
  const [isPending, startTransition] = useTransition();
  const revokedCount = assignments.filter((a) => a.revokedAt).length;
  const visible = showRevoked ? assignments : assignments.filter((a) => !a.revokedAt);

  const handleRevoke = () => {
    if (!revoking) return;
    startTransition(async () => {
      const result = await revokeAssignmentAction(userId, revoking.id);
      if (!result.success) return void toast.error(result.message);
      toast.success(result.message);
      setRevoking(null);
    });
  };

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {revokedCount > 0 ? (
          <Button variant="ghost" size="sm" onClick={() => setShowRevoked((value) => !value)}>
            {showRevoked ? "Ẩn vai trò đã thu hồi" : `Xem cả ${revokedCount} lần đã thu hồi`}
          </Button>
        ) : (
          <span />
        )}
        {canAssign && (
          <Button size="sm" onClick={() => setIsAssigning(true)}>
            <Plus aria-hidden />
            Giao vai trò
          </Button>
        )}
      </div>
      {visible.length === 0 && (
        <p className="rounded-xl border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
          Tài khoản chưa có vai trò nào đang hiệu lực.
        </p>
      )}
      <ul className="space-y-2">
        {visible.map((assignment) => (
          <AssignmentItem
            key={assignment.id}
            assignment={assignment}
            onRevoke={
              canRevokeAssignment(assignment, { canAssign, isSelf })
                ? () => setRevoking(assignment)
                : undefined
            }
          />
        ))}
      </ul>
      {canAssign && (
        <UserAssignRoleDialog
          open={isAssigning}
          userId={userId}
          roles={roles}
          units={units}
          onClose={() => setIsAssigning(false)}
        />
      )}
      <ConfirmDialog
        open={revoking !== null}
        onOpenChange={(open) => !open && setRevoking(null)}
        title="Thu hồi vai trò?"
        description={
          revoking
            ? `Vai trò "${revoking.role.name}" (${assignmentScopeLabel(revoking)}) hết hiệu lực ngay. Lịch sử giao vẫn được giữ.`
            : ""
        }
        confirmLabel="Thu hồi"
        destructive
        isPending={isPending}
        onConfirm={handleRevoke}
      />
    </section>
  );
}

function AssignmentItem({
  assignment,
  onRevoke,
}: {
  assignment: RoleAssignment;
  onRevoke?: () => void;
}) {
  const validity = [formatDate(assignment.validFrom), formatDate(assignment.validTo)];
  return (
    <li
      className={cn(
        "flex flex-col gap-2 rounded-xl border border-border bg-card p-3 sm:flex-row sm:items-start sm:justify-between",
        assignment.revokedAt && "opacity-60",
      )}
    >
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-semibold">{assignment.role.name}</span>
          <span className="font-mono text-[11px] text-muted-foreground">
            {assignment.role.code}
          </span>
          <Badge tone="primary">{assignmentScopeLabel(assignment)}</Badge>
          <Badge outline>{ASSIGNMENT_SOURCE_LABEL[assignment.source]}</Badge>
          {assignment.revokedAt && (
            <Badge tone="danger">Đã thu hồi {formatDate(assignment.revokedAt)}</Badge>
          )}
        </div>
        <p className="text-[11px] text-muted-foreground">
          Hiệu lực: {validity[0] || "ngay khi giao"} → {validity[1] || "không thời hạn"} · Giao lúc{" "}
          {formatDateTime(assignment.createdAt)}
          {assignment.assignedBy && ` bởi ${assignment.assignedBy.email}`}
        </p>
        {assignment.note && <p className="text-xs">{assignment.note}</p>}
      </div>
      {onRevoke && (
        <Button variant="outline" size="sm" onClick={onRevoke} className="self-start">
          <Undo2 aria-hidden />
          Thu hồi
        </Button>
      )}
    </li>
  );
}
