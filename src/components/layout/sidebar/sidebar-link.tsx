"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavLink } from "@/lib/constants/navigation";
import { ROUTES } from "@/lib/constants/routes";
import { cn } from "@/lib/utils";
import { LinkPendingIndicator } from "./link-pending-indicator";

/**
 * Home matches exactly; any other item also stays active on its sub-pages. Items of unbuilt
 * modules all share `ROUTES.NOT_FOUND`, so none of them is ever marked active.
 */
export function isActivePath(pathname: string, href: string): boolean {
  if (href === ROUTES.NOT_FOUND) return false;
  return href === ROUTES.DASHBOARD.HOME ? pathname === href : pathname.startsWith(href);
}

export const sidebarItemClass =
  "flex min-h-9 w-full items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export const sidebarItemStateClass = (isActive: boolean) =>
  isActive
    ? "bg-primary/15 font-semibold text-primary"
    : "text-muted-foreground hover:bg-muted hover:text-foreground";

type SidebarLinkProps = { item: NavLink; onNavigate?: () => void };

export function SidebarLink({ item, onNavigate }: SidebarLinkProps) {
  const isActive = isActivePath(usePathname(), item.href);
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={isActive ? "page" : undefined}
      className={cn(sidebarItemClass, sidebarItemStateClass(isActive))}
    >
      <Icon className="h-4 w-4 shrink-0" aria-hidden />
      <span className="flex-1 truncate">{item.label}</span>
      <LinkPendingIndicator />
      {item.badge && (
        <span className="ml-auto rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-semibold text-primary">
          {item.badge}
        </span>
      )}
    </Link>
  );
}
