"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import { Plus } from "lucide-react";
import { DataTable } from "@/components/data-table/data-table";
import type { Pagination, TableFilter } from "@/components/data-table/types";
import { useCan } from "@/components/shared/can";
import { Button } from "@/components/ui/button";
import { PERMISSIONS } from "@/lib/constants/permissions";
import { ROUTES } from "@/lib/constants/routes";
import type { Company } from "@/features/organization/types";
import { ROLE_STATUS_LABEL, ROLE_STATUSES, type Role } from "../types";
import { ROLE_DATA_COLUMNS, ROLE_EXPORT_COLUMNS } from "../utils/role-columns";
import { RoleCloneDialog } from "./role-clone-dialog";
import { RoleDeleteDialog } from "./role-delete-dialog";
import { RoleRowActions } from "./role-row-actions";

type RoleTableProps = { roles: Role[]; pagination: Pagination; companies: Company[] };

const STATUS_TABS = {
  param: "status",
  tabs: ROLE_STATUSES.map((status) => ({ value: status, label: ROLE_STATUS_LABEL[status] })),
};

export function RoleTable({ roles, pagination, companies }: RoleTableProps) {
  const can = useCan();
  const [cloning, setCloning] = useState<Role | null>(null);
  // Kept by id and read from the latest rows, so the dialog shows fresh data after a refresh
  // (e.g. the holder count once a delete was refused because someone was just given the role).
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const deleting = roles.find((role) => role.id === deletingId) ?? null;

  const columns = useMemo<ColumnDef<Role>[]>(
    () => [
      ...ROLE_DATA_COLUMNS,
      {
        id: "actions",
        enableHiding: false,
        meta: { sticky: "right", className: "w-12" },
        cell: ({ row }) => (
          <RoleRowActions
            role={row.original}
            onClone={setCloning}
            onDelete={(role) => setDeletingId(role.id)}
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
      options: companies.map((company) => ({ value: company.id, label: company.name })),
    },
  ];
  const createButton = can(PERMISSIONS.Role.Create) && (
    <Button asChild size="sm">
      <Link href={ROUTES.ADMIN.ROLES.NEW}>
        <Plus aria-hidden />
        Thêm vai trò
      </Link>
    </Button>
  );

  return (
    <>
      <DataTable
        columns={columns}
        data={roles}
        pagination={pagination}
        getRowId={(role) => role.id}
        searchPlaceholder="Tìm theo mã hoặc tên vai trò"
        statusTabs={STATUS_TABS}
        filters={filters}
        exportFile={{ name: "vai-tro", columns: ROLE_EXPORT_COLUMNS }}
        toolbarActions={createButton}
        empty={{
          title: "Chưa có vai trò nào",
          description: "Vai trò gom các quyền lại để giao cho nhiều người cùng lúc.",
          action: createButton,
        }}
      />
      <RoleCloneDialog role={cloning} companies={companies} onClose={() => setCloning(null)} />
      <RoleDeleteDialog role={deleting} onClose={() => setDeletingId(null)} />
    </>
  );
}
