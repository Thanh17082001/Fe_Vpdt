"use client";

import { useCan } from "@/components/shared/can";
import { isNavParent, NAV_GROUPS, type NavItem, type NavLeaf } from "@/lib/constants/navigation";
import { useSession } from "@/providers/session-provider";
import { SidebarLink } from "./sidebar-link";
import { SidebarTree } from "./sidebar-tree";

/** Menu groups the current user may see; empty trees and groups are hidden. */
export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const can = useCan();
  const session = useSession();
  const isAllowed = (leaf: NavLeaf) =>
    (!leaf.permission || can(leaf.permission)) && (!leaf.visibleIf || leaf.visibleIf(session));
  const visible = (item: NavItem): NavItem | null => {
    if (!isNavParent(item)) return isAllowed(item) ? item : null;
    const children = item.children.filter(isAllowed);
    return children.length > 0 ? { ...item, children } : null;
  };
  const groups = NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.map(visible).filter((item) => item !== null),
  })).filter((group) => group.items.length > 0);

  return (
    <nav className="flex-1 space-y-5 overflow-y-auto p-4" aria-label="Menu chính">
      {groups.map((group) => (
        <div key={group.id} className="space-y-1">
          <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/80">
            {group.title}
          </p>
          {group.items.map((item) =>
            isNavParent(item) ? (
              <SidebarTree key={item.label} item={item} onNavigate={onNavigate} />
            ) : (
              <SidebarLink key={item.label} item={item} onNavigate={onNavigate} />
            ),
          )}
        </div>
      ))}
    </nav>
  );
}
