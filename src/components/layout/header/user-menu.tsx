"use client";

import { useState } from "react";
import { LogOut } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { logoutAction } from "@/features/auth/actions/auth-actions";
import { AccountDialog } from "@/features/auth/components/account-dialog";
import { ACCOUNT_TAB_ICON } from "@/features/auth/components/account-tab-icon";
import { ACCOUNT_TAB_LABEL, ACCOUNT_TABS, type AccountTab } from "@/features/auth/types";
import { initialsOf } from "@/lib/utils";
import { useSession } from "@/providers/session-provider";

export function UserMenu() {
  const session = useSession();
  const [accountTab, setAccountTab] = useState<AccountTab | null>(null);
  if (!session) return null;
  const displayName = session.employee?.fullName ?? session.email;

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-xs font-bold text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          aria-label={`Tài khoản: ${displayName}`}
        >
          {initialsOf(displayName)}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-60">
          <div className="space-y-0.5 px-2 py-1.5">
            <p className="truncate text-xs font-semibold">{displayName}</p>
            <p className="truncate text-[11px] text-muted-foreground">{session.email}</p>
            {session.employee && (
              <p className="truncate text-[11px] text-muted-foreground">
                {session.employee.department.name} · {session.employee.company.name}
              </p>
            )}
          </div>
          <DropdownMenuSeparator />
          {ACCOUNT_TABS.map((tab) => {
            const Icon = ACCOUNT_TAB_ICON[tab];
            return (
              <DropdownMenuItem key={tab} onSelect={() => setAccountTab(tab)}>
                <Icon aria-hidden />
                {ACCOUNT_TAB_LABEL[tab]}
              </DropdownMenuItem>
            );
          })}
          <DropdownMenuItem destructive onSelect={() => void logoutAction()}>
            <LogOut aria-hidden />
            Đăng xuất
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <AccountDialog
        session={session}
        tab={accountTab}
        onTabChange={setAccountTab}
        onClose={() => setAccountTab(null)}
      />
    </>
  );
}
