"use client";

import { initialsOf } from "@/lib/utils";
import { useSession } from "@/providers/session-provider";

/** Pinned user summary at the bottom of the desktop sidebar. */
export function SidebarFooter() {
  const session = useSession();
  if (!session) return null;

  const displayName = session.employee?.fullName ?? session.email;

  return (
    <div className="shrink-0 border-t border-border p-4">
      <div className="flex items-center gap-3 rounded-xl px-2 py-1.5">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-bold text-primary">
          {initialsOf(displayName)}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-semibold text-foreground">{displayName}</p>
          <p className="truncate text-[11px] text-muted-foreground">{session.email}</p>
        </div>
      </div>
    </div>
  );
}
