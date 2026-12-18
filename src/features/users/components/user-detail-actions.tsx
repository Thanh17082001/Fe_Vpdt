"use client";

import { useState } from "react";
import { useCan } from "@/components/shared/can";
import { Button } from "@/components/ui/button";
import { useSession } from "@/providers/session-provider";
import type { User } from "../types";
import { availableAccountActions } from "../utils/account-actions";
import { UserAccountDialogs, type PendingAccountAction } from "./user-account-dialogs";
import { ACCOUNT_ACTION_MENU } from "./user-row-actions";

export function UserDetailActions({ user }: { user: User }) {
  const can = useCan();
  const session = useSession();
  const [pending, setPending] = useState<PendingAccountAction | null>(null);
  const actions = availableAccountActions({ user, currentUserId: session?.id ?? "", can });
  if (actions.length === 0) return null;

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {actions.map((action) => {
          const { label, icon: Icon } = ACCOUNT_ACTION_MENU[action];
          return (
            <Button
              key={action}
              variant="outline"
              size="sm"
              onClick={() => setPending({ user, action })}
            >
              <Icon aria-hidden />
              {label}
            </Button>
          );
        })}
      </div>
      <UserAccountDialogs pending={pending} onClose={() => setPending(null)} />
    </>
  );
}
