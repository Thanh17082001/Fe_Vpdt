"use client";

import Link from "next/link";
import { Eye, KeyRound, Lock, LockOpen, MoreHorizontal, Pencil } from "lucide-react";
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
import { useSession } from "@/providers/session-provider";
import type { AccountAction, User } from "../types";
import { availableAccountActions } from "../utils/account-actions";
import { userDisplayName } from "../utils/user-columns";

export const ACCOUNT_ACTION_MENU: Record<AccountAction, { label: string; icon: typeof Lock }> = {
  lock: { label: "Khoá tài khoản", icon: Lock },
  unlock: { label: "Mở khoá", icon: LockOpen },
  reset: { label: "Đặt lại mật khẩu", icon: KeyRound },
};

type UserRowActionsProps = {
  user: User;
  onEdit: (user: User) => void;
  onAction: (user: User, action: AccountAction) => void;
};

export function UserRowActions({ user, onEdit, onAction }: UserRowActionsProps) {
  const can = useCan();
  const session = useSession();
  const canUpdate = can(PERMISSIONS.User.Update);
  const actions = availableAccountActions({ user, currentUserId: session?.id ?? "", can });

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label={`Thao tác với ${userDisplayName(user)}`}>
          <MoreHorizontal aria-hidden />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem asChild>
          <Link href={ROUTES.ADMIN.USERS.DETAILS(user.id)}>
            <Eye aria-hidden />
            Xem chi tiết
          </Link>
        </DropdownMenuItem>
        {canUpdate && (
          <DropdownMenuItem onSelect={() => onEdit(user)}>
            <Pencil aria-hidden />
            Chỉnh sửa
          </DropdownMenuItem>
        )}
        {actions.length > 0 && <DropdownMenuSeparator />}
        {actions.map((action) => {
          const { label, icon: Icon } = ACCOUNT_ACTION_MENU[action];
          return (
            <DropdownMenuItem
              key={action}
              destructive={action === "lock"}
              onSelect={() => onAction(user, action)}
            >
              <Icon aria-hidden />
              {label}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
