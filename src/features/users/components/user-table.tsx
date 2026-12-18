"use client";

import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { UserPlus } from "lucide-react";
import { DataTable } from "@/components/data-table/data-table";
import type { Pagination, TableFilter } from "@/components/data-table/types";
import { useCan } from "@/components/shared/can";
import { Button } from "@/components/ui/button";
import { PERMISSIONS } from "@/lib/constants/permissions";
import type { Company } from "@/features/organization/types";
import type { Role } from "@/features/roles/types";
import { USER_STATUS_LABEL, USER_STATUSES, type User } from "../types";
import { USER_DATA_COLUMNS, USER_EXPORT_COLUMNS } from "../utils/user-columns";
import { UserAccountDialogs, type PendingAccountAction } from "./user-account-dialogs";
import { UserCreateDialog } from "./user-create-dialog";
import { UserEditDialog } from "./user-edit-dialog";
import { UserRowActions } from "./user-row-actions";

type UserTableProps = {
  users: User[];
  pagination: Pagination;
  companies: Company[];
  roles: Role[];
};

export function UserTable({ users, pagination, companies, roles }: UserTableProps) {
  const can = useCan();
  const [isCreating, setIsCreating] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [pending, setPending] = useState<PendingAccountAction | null>(null);

  const columns = useMemo<ColumnDef<User>[]>(
    () => [
      ...USER_DATA_COLUMNS,
      {
        id: "actions",
        enableHiding: false,
        meta: { sticky: "right", className: "w-12" },
        cell: ({ row }) => (
          <UserRowActions
            user={row.original}
            onEdit={setEditing}
            onAction={(user, action) => setPending({ user, action })}
          />
        ),
      },
    ],
    [],
  );
  const filters: TableFilter[] = [
    {
      param: "companyId",
      label: "Công ty",
      options: companies.map((c) => ({ value: c.id, label: c.name })),
    },
    {
      param: "roleId",
      label: "Vai trò",
      options: roles.map((r) => ({ value: r.id, label: r.name })),
    },
    {
      param: "status",
      label: "Trạng thái",
      options: USER_STATUSES.map((status) => ({
        value: status,
        label: USER_STATUS_LABEL[status],
      })),
    },
  ];
  const createButton = can(PERMISSIONS.User.Create) && (
    <Button size="sm" onClick={() => setIsCreating(true)}>
      <UserPlus aria-hidden />
      Tạo tài khoản
    </Button>
  );

  return (
    <>
      <DataTable
        columns={columns}
        data={users}
        pagination={pagination}
        getRowId={(user) => user.id}
        searchPlaceholder="Tìm theo tên, mã nhân sự hoặc email"
        filters={filters}
        exportFile={{ name: "nguoi-dung", columns: USER_EXPORT_COLUMNS }}
        toolbarActions={createButton}
        empty={{
          title: "Chưa có tài khoản nào",
          description: "Tạo tài khoản để nhân sự đăng nhập, rồi giao vai trò kèm phạm vi dữ liệu.",
          action: createButton,
        }}
      />
      <UserCreateDialog open={isCreating} onClose={() => setIsCreating(false)} />
      <UserEditDialog user={editing} onClose={() => setEditing(null)} />
      <UserAccountDialogs pending={pending} onClose={() => setPending(null)} />
    </>
  );
}
