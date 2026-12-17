"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronRight,
  Sparkles,
  LayoutDashboard,
  BarChart3,
  Globe,
  Radio,
  Boxes,
  ShoppingCart,
  Users,
  CreditCard,
  Building2,
  Mail,
  FolderGit2,
  Calendar,
  Layers,
  Terminal,
  Activity,
  Code2,
  Cpu,
  Wallet,
  Coins,
  Receipt,
  PiggyBank,
  ShieldCheck,
  Settings,
  Shield,
  FileCode,
  KeyRound,
  BookOpen,
  LifeBuoy,
  TableProperties,
  Plus,
} from "lucide-react";

interface MenuItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

interface MenuGroup {
  id: string;
  title: string;
  items: MenuItem[];
}

const MENU_GROUPS: MenuGroup[] = [
  {
    id: "example",
    title: "EXAMPLE CRUD",
    items: [
      { label: "Example List", href: "/examples/list", icon: TableProperties, badge: "API" },
      { label: "Create Post", href: "/examples/new", icon: Plus, badge: "New" },
    ],
  },
  {
    id: "overview",
    title: "OVERVIEW",
    items: [
      { label: "Dashboard", href: "/", icon: LayoutDashboard },
      { label: "Analytics", href: "/analytics", icon: BarChart3 },
      { label: "Geographics", href: "/analytics/geo", icon: Globe },
      { label: "Realtime", href: "/analytics/realtime", icon: Radio, badge: "Live" },
    ],
  },
  {
    id: "commerce",
    title: "COMMERCE",
    items: [
      { label: "Products", href: "/products", icon: Boxes },
      { label: "Orders", href: "/orders", icon: ShoppingCart, badge: "12" },
      { label: "Customers", href: "/customers", icon: Users },
      { label: "Transactions", href: "/transactions", icon: CreditCard },
      { label: "Vendors", href: "/vendors", icon: Building2 },
    ],
  },
  {
    id: "apps",
    title: "APPS",
    items: [
      { label: "Mail", href: "/apps/mail", icon: Mail, badge: "4" },
      { label: "File Manager", href: "/apps/files", icon: FolderGit2 },
      { label: "Calendar", href: "/apps/calendar", icon: Calendar },
      { label: "Kanban Board", href: "/apps/kanban", icon: Layers },
    ],
  },
  {
    id: "dev-tools",
    title: "DEV TOOLS",
    items: [
      { label: "API Explorer", href: "/tools/api", icon: Terminal },
      { label: "System Metrics", href: "/tools/metrics", icon: Activity },
      { label: "Code Snippets", href: "/tools/snippets", icon: Code2 },
      { label: "Hardware Nodes", href: "/tools/hardware", icon: Cpu },
    ],
  },
  {
    id: "finance",
    title: "FINANCE",
    items: [
      { label: "Wallets", href: "/finance/wallets", icon: Wallet },
      { label: "Crypto Assets", href: "/finance/crypto", icon: Coins },
      { label: "Invoices", href: "/finance/invoices", icon: Receipt },
      { label: "Investments", href: "/finance/investments", icon: PiggyBank },
    ],
  },
  {
    id: "system",
    title: "SYSTEM",
    items: [
      { label: "Audit Logs", href: "/system/audit", icon: ShieldCheck },
      { label: "Settings", href: "/settings", icon: Settings },
      { label: "Security & Roles", href: "/system/roles", icon: Shield },
      { label: "API Keys", href: "/system/keys", icon: KeyRound },
    ],
  },
  {
    id: "documentation",
    title: "DOCUMENTATION",
    items: [
      { label: "Getting Started", href: "/docs", icon: BookOpen },
      { label: "API Reference", href: "/docs/api", icon: FileCode },
      { label: "Support Ticket", href: "/support", icon: LifeBuoy },
    ],
  },
];

export function Sidebar() {
  const pathname = usePathname();

  // Mặc định mở Example, Overview, Commerce và Apps
  const [openSections, setOpenSections] = React.useState<Record<string, boolean>>({
    example: true,
    overview: true,
    commerce: true,
    apps: true,
    "dev-tools": false,
    finance: false,
    system: false,
    documentation: false,
  });

  const toggleSection = (id: string) => {
    setOpenSections((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <aside className="fixed inset-y-0 left-0 z-30 flex w-64 flex-col border-r border-border bg-card/75 backdrop-blur-xl">
      {/* Brand Header */}
      <div className="flex h-16 items-center gap-3 border-b border-border px-6">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-md shadow-primary/20">
          <Sparkles className="h-5 w-5" />
        </div>
        <div>
          <span className="font-bold tracking-tight text-foreground">FLUX</span>
          <span className="ml-1 text-xs font-semibold text-primary">Enterprise</span>
        </div>
      </div>

      {/* Navigation Tree Cha - Con */}
      <nav className="flex-1 space-y-4 overflow-y-auto p-4">
        {MENU_GROUPS.map((group) => {
          const isOpen = openSections[group.id] ?? true;

          return (
            <div key={group.id} className="space-y-1">
              {/* Node Cha (Group Header Button có Chevron xoay 90 độ) */}
              <button
                type="button"
                onClick={() => toggleSection(group.id)}
                className="group flex w-full items-center justify-between px-2.5 py-1 text-[11px] font-bold tracking-wider text-muted-foreground/70 transition-colors hover:text-foreground"
              >
                <span className="transition-all duration-150 group-hover:tracking-widest">
                  {group.title}
                </span>
                <ChevronRight
                  className={`h-3.5 w-3.5 text-muted-foreground/60 transition-transform duration-200 ease-in-out ${
                    isOpen ? "rotate-90 text-foreground" : "rotate-0"
                  }`}
                />
              </button>

              {/* Node Con (Hiệu ứng mở đóng accordion mượt dạng Grid rows [1fr]/[0fr]) */}
              <div
                className={`grid transition-all duration-200 ease-in-out ${
                  isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                }`}
              >
                <div className="space-y-0.5 overflow-hidden pt-1">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const isActive =
                      item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={`group flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition-all ${
                          isActive
                            ? "bg-primary/15 font-semibold text-primary shadow-sm"
                            : "text-muted-foreground hover:bg-accent hover:text-foreground"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <Icon
                            className={`h-4 w-4 transition-colors ${
                              isActive
                                ? "text-primary"
                                : "text-muted-foreground group-hover:text-foreground"
                            }`}
                          />
                          <span>{item.label}</span>
                        </div>

                        {item.badge && (
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wide ${
                              isActive
                                ? "bg-primary text-primary-foreground"
                                : item.badge === "Live"
                                  ? "bg-rose-500/20 text-rose-400"
                                  : item.badge === "API"
                                    ? "bg-primary/20 font-bold text-primary"
                                    : "bg-accent text-muted-foreground group-hover:text-foreground"
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </nav>

      {/* User Footer Profile */}
      <div className="border-t border-border p-4">
        <div className="flex cursor-pointer items-center gap-3 rounded-xl bg-accent/30 p-2.5 transition-colors hover:bg-accent/60">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
            AS
          </div>
          <div className="flex-1 truncate">
            <div className="truncate text-xs font-semibold text-foreground">Aigars Silkalns</div>
            <div className="truncate text-[10px] text-muted-foreground">admin@flux.io</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
