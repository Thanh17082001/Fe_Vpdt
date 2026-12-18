"use client";

import Link from "next/link";
import { Copy, Eye, MoreHorizontal, Trash2 } from "lucide-react";
import { useCan } from "@/components/shared/can";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PERMISSIONS } from "@/lib/constants/permissions";
import { ROUTES } from "@/lib/constants/routes";
import type { Role } from "../types";

type RoleRowActionsProps = {
  role: Role;
  onClone: (role: Role) => void;
  onDelete: (role: Role) => void;
};

export function RoleRowActions({ role, onClone, onDelete }: RoleRowActionsProps) {
  const can = useCan();
  const canDelete = can(PERMISSIONS.Role.Delete) && !role.isSystem;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label={`Thao tác với ${role.name}`}>
          <MoreHorizontal aria-hidden />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuItem asChild>
          <Link href={ROUTES.ADMIN.ROLES.DETAILS(role.id)}>
            <Eye aria-hidden />
            Xem chi tiết
          </Link>
        </DropdownMenuItem>
        {can(PERMISSIONS.Role.Create) && (
          <DropdownMenuItem onSelect={() => onClone(role)}>
            <Copy aria-hidden />
            Nhân bản
          </DropdownMenuItem>
        )}
        {canDelete && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem destructive onSelect={() => onDelete(role)}>
              <Trash2 aria-hidden />
              Xoá
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
