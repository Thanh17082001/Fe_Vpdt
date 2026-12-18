"use client";

import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Plus } from "lucide-react";
import { DataTable } from "@/components/data-table/data-table";
import type { Pagination, TableFilter } from "@/components/data-table/types";
import { useGrant } from "@/components/shared/can";
import { Button } from "@/components/ui/button";
import { scopeCoversUnit } from "@/lib/auth/permissions";
import { PERMISSIONS } from "@/lib/constants/permissions";
import { RECORD_STATUS_LABEL, RECORD_STATUSES } from "../types";
import type { CompanyRecord } from "../types/company";
import { COMPANY_DATA_COLUMNS, COMPANY_EXPORT_COLUMNS } from "../utils/company-columns";
import { CompanyDeleteDialog } from "./company-delete-dialog";
import { CompanyFormDialog } from "./company-form-dialog";
import { CompanyRowActions } from "./company-row-actions";

type CompanyTableProps = { companies: CompanyRecord[]; pagination: Pagination };

const STATUS_FILTERS: TableFilter[] = [
  {
    param: "status",
    label: "Trạng thái",
    options: RECORD_STATUSES.map((status) => ({
      value: status,
      label: RECORD_STATUS_LABEL[status],
    })),
  },
];

export function CompanyTable({ companies, pagination }: CompanyTableProps) {
  const updateGrant = useGrant(PERMISSIONS.Organization.Update);
  // Adding and removing companies is tenant-wide only (API rule), unlike editing one.
  const canCreate = useGrant(PERMISSIONS.Organization.Create)?.all ?? false;
  const canDelete = useGrant(PERMISSIONS.Organization.Delete)?.all ?? false;
  const [editing, setEditing] = useState<CompanyRecord | null | undefined>(undefined);
  const [deleting, setDeleting] = useState<CompanyRecord | null>(null);

  const columns = useMemo<ColumnDef<CompanyRecord>[]>(
    () => [
      ...COMPANY_DATA_COLUMNS,
      {
        id: "actions",
        enableHiding: false,
        meta: { sticky: "right", className: "w-12" },
        cell: ({ row }) => (
          <CompanyRowActions
            company={row.original}
            canEdit={scopeCoversUnit(updateGrant, { companyId: row.original.id })}
            canDelete={canDelete}
            onEdit={setEditing}
            onDelete={setDeleting}
          />
        ),
      },
    ],
    [updateGrant, canDelete],
  );

  const createButton = canCreate && (
    <Button size="sm" onClick={() => setEditing(null)}>
      <Plus aria-hidden />
      Thêm công ty
    </Button>
  );

  return (
    <>
      <DataTable
        columns={columns}
        data={companies}
        pagination={pagination}
        getRowId={(company) => company.id}
        searchPlaceholder="Tìm theo mã hoặc tên công ty"
        filters={STATUS_FILTERS}
        exportFile={{ name: "cong-ty", columns: COMPANY_EXPORT_COLUMNS }}
        toolbarActions={createButton}
        empty={{
          title: "Chưa có công ty nào",
          description:
            "Công ty là đơn vị gốc: chi nhánh, phòng ban và nhân sự đều thuộc một công ty.",
          action: createButton,
        }}
      />
      <CompanyFormDialog company={editing} onClose={() => setEditing(undefined)} />
      <CompanyDeleteDialog company={deleting} onClose={() => setDeleting(null)} />
    </>
  );
}
