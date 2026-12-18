import {
  BarChart3,
  Bot,
  ClipboardList,
  Clock,
  FolderOpen,
  House,
  Kanban,
  type LucideIcon,
  Package,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { canSeeAudit } from "@/lib/auth/permissions";
import type { Session } from "@/types/session";
import { PERMISSIONS, type PermissionKey } from "./permissions";
import { ROUTES } from "./routes";

/** A plain menu link; children of a tree item have no icon. */
export type NavLeaf = {
  label: string;
  href: string;
  /** Shown only to users holding it. Omit for items everyone sees. */
  permission?: PermissionKey;
  /** Optional right-aligned pill badge (e.g. "Mới", "Live", "4"). */
  badge?: string;
  /** Extra check when holding `permission` is not enough (e.g. the scope also matters). */
  visibleIf?: (session: Session | null) => boolean;
};

export type NavLink = NavLeaf & { icon: LucideIcon };

/** A collapsible item whose children render as a tree. */
export type NavParent = { label: string; icon: LucideIcon; children: NavLeaf[] };

export type NavItem = NavLink | NavParent;

export const isNavParent = (item: NavItem): item is NavParent => "children" in item;

export type NavGroup = { id: string; title: string; items: NavItem[] };

const ORG_VIEW = PERMISSIONS.Organization.View;

/** Sidebar menu ordered by implementation priority (implemented modules first). */
export const NAV_GROUPS: NavGroup[] = [
  {
    id: "overview",
    title: "Tổng quan",
    items: [
      { label: "Trang chủ", href: ROUTES.DASHBOARD.HOME, icon: House },
      {
        label: "Dashboard & Báo cáo",
        icon: BarChart3,
        children: [
          { label: "Dashboard", href: ROUTES.NOT_FOUND },
          { label: "Báo cáo", href: ROUTES.NOT_FOUND },
        ],
      },
    ],
  },
  {
    id: "admin",
    title: "Tổ chức & Bảo mật",
    items: [
      {
        label: "Quản lý tổ chức",
        icon: ClipboardList,
        children: [
          {
            label: "Quản lý công ty",
            href: ROUTES.ADMIN.ORG_UNITS.COMPANIES,
            permission: ORG_VIEW,
          },
          {
            label: "Quản lý chi nhánh",
            // Page not built yet: points to the 404 until the module ships.
            href: ROUTES.NOT_FOUND,
            permission: ORG_VIEW,
          },
          {
            label: "Quản lý phòng ban",
            // Page not built yet: points to the 404 until the module ships.
            href: ROUTES.NOT_FOUND,
            permission: ORG_VIEW,
          },
          {
            label: "Quản lý chức vụ",
            // Page not built yet: points to the 404 until the module ships.
            href: ROUTES.NOT_FOUND,
            permission: ORG_VIEW,
          },
          {
            label: "Quản lý chức danh",
            // Page not built yet: points to the 404 until the module ships.
            href: ROUTES.NOT_FOUND,
            permission: ORG_VIEW,
          },
        ],
      },
      {
        label: "Quản lý phân quyền",
        icon: ShieldCheck,
        children: [
          {
            label: "Người dùng",
            href: ROUTES.ADMIN.USERS.INDEX,
            permission: PERMISSIONS.User.View,
          },
          {
            label: "Vai trò & quyền",
            href: ROUTES.ADMIN.ROLES.INDEX,
            permission: PERMISSIONS.Role.View,
          },
          {
            label: "Nhật ký hệ thống",
            href: ROUTES.ADMIN.AUDIT_LOGS.INDEX,
            permission: PERMISSIONS.Audit.View,
            // A branch, department or self grant gets an empty log from the API: hide it too.
            visibleIf: canSeeAudit,
          },
        ],
      },
    ],
  },
  {
    id: "hrm",
    title: "Nhân sự & Tiền lương",
    items: [
      {
        label: "Quản lý nhân sự",
        icon: UserCheck,
        children: [
          { label: "Hồ sơ nhân sự", href: ROUTES.NOT_FOUND },
          { label: "Hợp đồng lao động", href: ROUTES.NOT_FOUND },
          { label: "Bảo hiểm", href: ROUTES.NOT_FOUND },
          { label: "Quyết định", href: ROUTES.NOT_FOUND },
        ],
      },
      {
        label: "Chấm công & Tiền lương",
        icon: Clock,
        children: [
          { label: "Chấm công", href: ROUTES.NOT_FOUND },
          { label: "Đơn từ", href: ROUTES.NOT_FOUND },
          { label: "Tính lương", href: ROUTES.NOT_FOUND },
        ],
      },
    ],
  },
  {
    id: "operations",
    title: "Vận hành & Tài sản",
    items: [
      {
        label: "Công việc & Dự án",
        icon: Kanban,
        children: [
          { label: "Công việc", href: ROUTES.NOT_FOUND },
          { label: "Công việc lặp", href: ROUTES.NOT_FOUND },
          { label: "Quy trình", href: ROUTES.NOT_FOUND },
          { label: "Dự án", href: ROUTES.NOT_FOUND },
        ],
      },
      {
        label: "Tài sản & Ký số",
        icon: Package,
        children: [
          { label: "Tài sản", href: ROUTES.NOT_FOUND },
          { label: "Ký số", href: ROUTES.NOT_FOUND },
        ],
      },
    ],
  },
  {
    id: "collaboration",
    title: "Cộng tác & Tài liệu",
    items: [
      {
        label: "Truyền thông & Lịch",
        icon: FolderOpen,
        children: [
          { label: "Mạng nội bộ", href: ROUTES.NOT_FOUND },
          { label: "Chat", href: ROUTES.NOT_FOUND },
          { label: "Tài liệu", href: ROUTES.NOT_FOUND },
          { label: "Lịch biểu", href: ROUTES.NOT_FOUND },
        ],
      },
    ],
  },
  {
    id: "resources",
    title: "Tài nguyên & Hỗ trợ",
    items: [
      { label: "AI Agents", href: ROUTES.NOT_FOUND, icon: Bot, badge: "Mới" },
      {
        label: "Tài nguyên & Hỗ trợ",
        icon: Sparkles,
        children: [
          { label: "Tài nguyên", href: ROUTES.NOT_FOUND },
          { label: "Hỗ trợ", href: ROUTES.NOT_FOUND },
        ],
      },
    ],
  },
];
