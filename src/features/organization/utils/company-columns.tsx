import type { ColumnDef } from "@tanstack/react-table";
import type { ExportColumn } from "@/components/data-table/types";
import { formatDate, formatNumber } from "@/lib/utils";
import { RECORD_STATUS_LABEL } from "../types";
import type { CompanyRecord } from "../types/company";
import { RecordStatusBadge } from "../components/record-status-badge";

const EMPTY = "—";

const countColumn = (
  id: keyof CompanyRecord["_count"],
  header: string,
): ColumnDef<CompanyRecord> => ({
  id,
  header,
  meta: { label: header, className: "text-right" },
  cell: ({ row }) => <span className="font-mono">{formatNumber(row.original._count[id])}</span>,
});

export const COMPANY_DATA_COLUMNS: ColumnDef<CompanyRecord>[] = [
  {
    id: "name",
    header: "Công ty",
    meta: { sortKey: "name", label: "Công ty", sticky: "left", className: "min-w-56" },
    cell: ({ row }) => (
      <div className="space-y-0.5">
        <p className="font-semibold text-foreground">{row.original.name}</p>
        <p className="font-mono text-[11px] text-muted-foreground">
          {row.original.code}
          {row.original.shortName && ` · ${row.original.shortName}`}
        </p>
      </div>
    ),
  },
  {
    id: "taxCode",
    header: "Mã số thuế",
    meta: { label: "Mã số thuế" },
    cell: ({ row }) => <span className="font-mono">{row.original.taxCode ?? EMPTY}</span>,
  },
  {
    id: "representative",
    header: "Người đại diện",
    meta: { label: "Người đại diện" },
    cell: ({ row }) => row.original.representative ?? EMPTY,
  },
  countColumn("branches", "Chi nhánh"),
  countColumn("departments", "Phòng ban"),
  countColumn("employees", "Nhân sự"),
  {
    id: "status",
    header: "Trạng thái",
    meta: { label: "Trạng thái" },
    cell: ({ row }) => <RecordStatusBadge status={row.original.status} />,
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

export const COMPANY_EXPORT_COLUMNS: ExportColumn<CompanyRecord>[] = [
  { header: "Mã", value: (company) => company.code },
  { header: "Tên công ty", value: (company) => company.name },
  { header: "Tên viết tắt", value: (company) => company.shortName ?? "" },
  { header: "Mã số thuế", value: (company) => company.taxCode ?? "" },
  { header: "Địa chỉ", value: (company) => company.address ?? "" },
  { header: "Điện thoại", value: (company) => company.phone ?? "" },
  { header: "Email", value: (company) => company.email ?? "" },
  { header: "Người đại diện", value: (company) => company.representative ?? "" },
  { header: "Chi nhánh", value: (company) => company._count.branches },
  { header: "Phòng ban", value: (company) => company._count.departments },
  { header: "Nhân sự", value: (company) => company._count.employees },
  { header: "Trạng thái", value: (company) => RECORD_STATUS_LABEL[company.status] },
  { header: "Ngày tạo", value: (company) => formatDate(company.createdAt) },
];
