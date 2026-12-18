import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import type { ExportColumn } from "@/components/data-table/types";
import { Badge } from "@/components/ui/badge";
import { ROUTES } from "@/lib/constants/routes";
import { formatDateTime } from "@/lib/utils";
import { UserFlagBadges } from "../components/user-flag-badges";
import { USER_STATUS_LABEL, USER_STATUS_TONE, type User } from "../types";
import { assignmentScopeLabel } from "./scope";

const NO_EMPLOYEE = "Chưa gắn nhân sự";
const NEVER_LOGGED_IN = "Chưa đăng nhập";

export const userDisplayName = (user: User) => user.employee?.fullName ?? user.email;

const rolesText = (user: User) =>
  user.roleAssignments.map((a) => `${a.role.name} (${assignmentScopeLabel(a)})`).join("; ");

export const USER_DATA_COLUMNS: ColumnDef<User>[] = [
  {
    id: "name",
    header: "Người dùng",
    meta: { label: "Người dùng", sticky: "left", className: "min-w-56" },
    cell: ({ row }) => (
      <div className="space-y-0.5">
        <Link
          href={ROUTES.ADMIN.USERS.DETAILS(row.original.id)}
          className="font-semibold text-foreground hover:text-primary hover:underline"
        >
          {userDisplayName(row.original)}
        </Link>
        <div className="text-[11px] text-muted-foreground">{row.original.email}</div>
      </div>
    ),
  },
  {
    id: "employee",
    header: "Đơn vị",
    meta: { label: "Đơn vị", className: "min-w-48" },
    cell: ({ row }) => {
      const employee = row.original.employee;
      if (!employee) return <span className="text-muted-foreground">{NO_EMPLOYEE}</span>;
      return (
        <div className="space-y-0.5">
          <div>{employee.department.name}</div>
          <div className="text-[11px] text-muted-foreground">
            <span className="font-mono">{employee.employeeCode}</span> · {employee.company.code}
          </div>
        </div>
      );
    },
  },
  {
    id: "roles",
    header: "Vai trò · phạm vi",
    meta: { label: "Vai trò", className: "min-w-64" },
    cell: ({ row }) => (
      <ul className="flex flex-wrap gap-1">
        {row.original.roleAssignments.map((assignment) => (
          <li key={assignment.id}>
            <Badge tone="primary" title={assignmentScopeLabel(assignment)}>
              {assignment.role.name}
              <span className="font-normal opacity-80">· {assignmentScopeLabel(assignment)}</span>
            </Badge>
          </li>
        ))}
      </ul>
    ),
  },
  {
    id: "status",
    header: "Trạng thái",
    meta: { label: "Trạng thái" },
    cell: ({ row }) => (
      <div className="flex flex-col items-start gap-1">
        <Badge tone={USER_STATUS_TONE[row.original.status]}>
          {USER_STATUS_LABEL[row.original.status]}
        </Badge>
        <UserFlagBadges user={row.original} />
      </div>
    ),
  },
  {
    id: "lastLoginAt",
    header: "Đăng nhập gần nhất",
    meta: { sortKey: "lastLoginAt", label: "Đăng nhập gần nhất" },
    cell: ({ row }) => (
      <span className="font-mono text-muted-foreground">
        {formatDateTime(row.original.lastLoginAt) || NEVER_LOGGED_IN}
      </span>
    ),
  },
];

export const USER_EXPORT_COLUMNS: ExportColumn<User>[] = [
  { header: "Họ tên", value: userDisplayName },
  { header: "Email", value: (user) => user.email },
  { header: "Mã nhân sự", value: (user) => user.employee?.employeeCode ?? "" },
  { header: "Công ty", value: (user) => user.employee?.company.name ?? "" },
  { header: "Phòng ban", value: (user) => user.employee?.department.name ?? "" },
  { header: "Vai trò", value: rolesText },
  { header: "Trạng thái", value: (user) => USER_STATUS_LABEL[user.status] },
  { header: "Đăng nhập gần nhất", value: (user) => formatDateTime(user.lastLoginAt) },
];
