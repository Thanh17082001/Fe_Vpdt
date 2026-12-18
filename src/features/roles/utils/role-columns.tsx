import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import type { ExportColumn } from "@/components/data-table/types";
import { ROUTES } from "@/lib/constants/routes";
import { formatDate } from "@/lib/utils";
import { ROLE_STATUS_LABEL, SHARED_ROLE_LABEL, type Role } from "../types";

export const roleOwnerLabel = (role: Role) => role.company?.name ?? SHARED_ROLE_LABEL;

export const ROLE_DATA_COLUMNS: ColumnDef<Role>[] = [
  {
    id: "name",
    header: "Vai trò",
    meta: { sortKey: "name", label: "Vai trò", sticky: "left", className: "min-w-56" },
    cell: ({ row }) => (
      <div className="space-y-0.5">
        <Link
          href={ROUTES.ADMIN.ROLES.DETAILS(row.original.id)}
          className="font-semibold text-foreground hover:text-primary hover:underline"
        >
          {row.original.name}
        </Link>
        <div className="flex items-center gap-1.5">
          <span className="font-mono text-[11px] text-muted-foreground">{row.original.code}</span>
          {row.original.isSystem && <Badge tone="info">Mặc định</Badge>}
        </div>
        {row.original.description && (
          <p className="line-clamp-1 max-w-xs text-xs text-muted-foreground">
            {row.original.description}
          </p>
        )}
      </div>
    ),
  },
  {
    id: "owner",
    header: "Phạm vi sử dụng",
    meta: { label: "Phạm vi sử dụng" },
    cell: ({ row }) => (
      <span className="text-muted-foreground">{roleOwnerLabel(row.original)}</span>
    ),
  },
  {
    id: "permissionCount",
    header: "Số quyền",
    meta: { label: "Số quyền", className: "text-right" },
    cell: ({ row }) => <span className="font-mono">{row.original.permissionCount}</span>,
  },
  {
    id: "holderCount",
    header: "Người được giao",
    meta: { label: "Người được giao", className: "text-right" },
    cell: ({ row }) => <span className="font-mono">{row.original.holderCount}</span>,
  },
  {
    id: "status",
    header: "Trạng thái",
    meta: { label: "Trạng thái" },
    cell: ({ row }) => (
      <Badge tone={row.original.status === "ACTIVE" ? "success" : "neutral"}>
        {ROLE_STATUS_LABEL[row.original.status]}
      </Badge>
    ),
  },
  {
    id: "createdAt",
    header: "Ngày tạo",
    meta: { sortKey: "createdAt", label: "Ngày tạo" },
    cell: ({ row }) => (
      <span className="font-mono text-muted-foreground">{formatDate(row.original.createdAt)}</span>
    ),
  },
];

export const ROLE_EXPORT_COLUMNS: ExportColumn<Role>[] = [
  { header: "Mã", value: (role) => role.code },
  { header: "Tên vai trò", value: (role) => role.name },
  { header: "Phạm vi sử dụng", value: roleOwnerLabel },
  { header: "Số quyền", value: (role) => role.permissionCount },
  { header: "Người được giao", value: (role) => role.holderCount },
  { header: "Trạng thái", value: (role) => ROLE_STATUS_LABEL[role.status] },
  { header: "Ngày tạo", value: (role) => formatDate(role.createdAt) },
];
