"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";
import type { NavParent } from "@/lib/constants/navigation";
import { cn } from "@/lib/utils";
import { LinkPendingIndicator } from "./link-pending-indicator";
import { isActivePath, sidebarItemClass, sidebarItemStateClass } from "./sidebar-link";

type SidebarTreeProps = { item: NavParent; onNavigate?: () => void };

/**
 * Collapsible item with its children drawn as a tree. It opens by itself on a child's page
 * until the user toggles it.
 */
export function SidebarTree({ item, onNavigate }: SidebarTreeProps) {
  const pathname = usePathname();
  const listId = useId();
  const hasActiveChild = item.children.some((child) => isActivePath(pathname, child.href));
  const [toggled, setToggled] = useState<boolean | null>(null);
  const isOpen = toggled ?? hasActiveChild;
  const Icon = item.icon;

  return (
    <div>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={listId}
        onClick={() => setToggled(!isOpen)}
        className={cn(sidebarItemClass, sidebarItemStateClass(hasActiveChild))}
      >
        <Icon className="h-4 w-4" aria-hidden />
        <span className="flex-1 text-left">{item.label}</span>
        <ChevronDown
          className={cn("h-4 w-4 transition-transform", isOpen && "rotate-180")}
          aria-hidden
        />
      </button>
      {isOpen && (
        <ul id={listId} className="ml-5 mt-1">
          {item.children.map((child) => {
            const isActive = isActivePath(pathname, child.href);
            return (
              <li
                key={child.label}
                className={cn(
                  "relative pl-4",
                  // Trunk: full height, except under the last child where the elbow ends it.
                  "before:absolute before:left-0 before:top-0 before:h-full before:border-l before:border-muted-foreground/40 last:before:hidden",
                  // Branch: a rounded elbow into each child.
                  "after:absolute after:left-0 after:top-0 after:h-1/2 after:w-3 after:rounded-bl-md after:border-b after:border-l after:border-muted-foreground/40",
                )}
              >
                <Link
                  href={child.href}
                  onClick={onNavigate}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex min-h-9 items-center gap-2 rounded-lg px-3 py-2 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    isActive
                      ? "bg-primary/10 font-semibold text-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  <span className="flex-1 truncate">{child.label}</span>
                  <LinkPendingIndicator />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
