"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Copy, Trash2 } from "lucide-react";
import { useCan } from "@/components/shared/can";
import { Button } from "@/components/ui/button";
import type { Company } from "@/features/organization/types";
import { PERMISSIONS } from "@/lib/constants/permissions";
import { ROUTES } from "@/lib/constants/routes";
import type { Role } from "../types";
import { RoleCloneDialog } from "./role-clone-dialog";
import { RoleDeleteDialog } from "./role-delete-dialog";

type RoleDetailActionsProps = { role: Role; companies: Company[] };

export function RoleDetailActions({ role, companies }: RoleDetailActionsProps) {
  const can = useCan();
  const router = useRouter();
  const [isCloning, setIsCloning] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const canDelete = !role.isSystem && can(PERMISSIONS.Role.Delete);

  return (
    <>
      {can(PERMISSIONS.Role.Create) && (
        <Button variant="outline" size="sm" onClick={() => setIsCloning(true)}>
          <Copy aria-hidden />
          Nhân bản
        </Button>
      )}
      {canDelete && (
        <Button variant="outline" size="sm" onClick={() => setIsDeleting(true)}>
          <Trash2 aria-hidden />
          Xoá vai trò
        </Button>
      )}
      <RoleCloneDialog
        role={isCloning ? role : null}
        companies={companies}
        onClose={() => setIsCloning(false)}
      />
      <RoleDeleteDialog
        role={isDeleting ? role : null}
        onClose={() => setIsDeleting(false)}
        onDeleted={() => router.push(ROUTES.ADMIN.ROLES.INDEX)}
      />
    </>
  );
}
