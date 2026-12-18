import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import { ROLE_STATUS_LABEL, type RoleDetail } from "../types";
import { roleOwnerLabel } from "../utils/role-columns";

/** Read-only role info as a description list (readable and copyable, unlike disabled inputs). */
export function RoleInfoView({ role }: { role: RoleDetail }) {
  const items = [
    { label: "Mã vai trò", value: <span className="font-mono">{role.code}</span> },
    { label: "Tên vai trò", value: role.name },
    { label: "Phạm vi sử dụng", value: roleOwnerLabel(role) },
    {
      label: "Trạng thái",
      value: (
        <Badge tone={role.status === "ACTIVE" ? "success" : "neutral"}>
          {ROLE_STATUS_LABEL[role.status]}
        </Badge>
      ),
    },
    { label: "Ngày tạo", value: <span className="font-mono">{formatDate(role.createdAt)}</span> },
    {
      label: "Cập nhật lần cuối",
      value: <span className="font-mono">{formatDate(role.updatedAt)}</span>,
    },
  ];

  return (
    <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
      {items.map((item) => (
        <div key={item.label} className="space-y-1">
          <dt className="text-xs text-muted-foreground">{item.label}</dt>
          <dd className="text-sm">{item.value}</dd>
        </div>
      ))}
      <div className="space-y-1 sm:col-span-2">
        <dt className="text-xs text-muted-foreground">Mô tả</dt>
        <dd className="whitespace-pre-line text-sm">
          {role.description || <span className="text-muted-foreground">Chưa có mô tả</span>}
        </dd>
      </div>
    </dl>
  );
}
