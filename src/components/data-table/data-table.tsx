"use client";

import * as React from "react";
import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  type RowSelectionState,
  useReactTable,
  type VisibilityState,
} from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ArrowUpDown, Inbox, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { DataTablePagination } from "./data-table-pagination";
import { DataTableToolbar, StatusTabBar } from "./data-table-toolbar";
import { exportCsv } from "./export-csv";
import type { ExportColumn, Pagination, StatusTabs, TableFilter } from "./types";
import { useTableUrlState } from "./use-table-url-state";

export type DataTableProps<T> = {
  columns: ColumnDef<T>[];
  data: T[];
  pagination: Pagination;
  getRowId: (row: T) => string;
  searchPlaceholder: string;
  statusTabs?: StatusTabs;
  filters?: TableFilter[];
  /** Enables row selection; rendered in the bulk bar when rows are selected. */
  bulkActions?: (rows: T[], clear: () => void) => React.ReactNode;
  exportFile?: { name: string; columns: ExportColumn<T>[] };
  toolbarActions?: React.ReactNode;
  empty: { title: string; description: string; action?: React.ReactNode };
};

/**
 * Server-paginated table: page, size, search, sort and filters live in the URL and the page
 * re-fetches on change. Modules only declare columns, filters and row actions.
 */
export function DataTable<T>({
  columns,
  data,
  pagination,
  getRowId,
  searchPlaceholder,
  statusTabs,
  filters,
  bulkActions,
  exportFile,
  toolbarActions,
  empty,
}: DataTableProps<T>) {
  const url = useTableUrlState();
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = React.useState<RowSelectionState>({});

  const allColumns = React.useMemo(
    () => (bulkActions ? [selectionColumn<T>(), ...columns] : columns),
    [bulkActions, columns],
  );
  const table = useReactTable({
    data,
    columns: allColumns,
    getRowId,
    state: { columnVisibility, rowSelection },
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    enableRowSelection: Boolean(bulkActions),
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    manualSorting: true,
  });

  const selectedRows = table.getSelectedRowModel().rows.map((r) => r.original);
  const filterParams = ["search", ...(filters ?? []).map((f) => f.param), statusTabs?.param];
  const isFiltered = filterParams.some((param) => param && url.get(param));
  const clearFilters = () =>
    url.setParams(Object.fromEntries(filterParams.flatMap((p) => (p ? [[p, undefined]] : []))));

  return (
    <div className="space-y-3">
      {statusTabs && <StatusTabBar statusTabs={statusTabs} url={url} />}
      <DataTableToolbar
        table={table}
        url={url}
        searchPlaceholder={searchPlaceholder}
        filters={filters}
        actions={toolbarActions}
        onExport={exportFile && (() => exportCsv(exportFile.name, exportFile.columns, data))}
      />
      {bulkActions && selectedRows.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-primary/30 bg-primary/5 px-3 py-2 text-xs">
          <span className="font-semibold">Đã chọn {selectedRows.length}</span>
          {bulkActions(selectedRows, () => setRowSelection({}))}
        </div>
      )}

      <div
        className={cn(
          "overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-opacity",
          url.isPending && "opacity-60",
        )}
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-xs">
            <thead>
              {table.getHeaderGroups().map((group) => (
                <tr key={group.id} className="border-b border-border bg-muted">
                  {group.headers.map((header) => (
                    <th
                      key={header.id}
                      className={cn(
                        "h-10 whitespace-nowrap px-4 text-left font-medium text-muted-foreground",
                        stickyClass(header.column.columnDef.meta?.sticky, "bg-muted"),
                        header.column.columnDef.meta?.className,
                      )}
                    >
                      {header.isPlaceholder ? null : (
                        <SortableHeader
                          sortKey={header.column.columnDef.meta?.sortKey}
                          url={url}
                          label={flexRender(header.column.columnDef.header, header.getContext())}
                        />
                      )}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody>
              {table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  data-state={row.getIsSelected() ? "selected" : undefined}
                  className="group border-b border-border transition-colors last:border-0 hover:bg-muted/40 data-[state=selected]:bg-primary/5"
                >
                  {row.getVisibleCells().map((cell) => (
                    <td
                      key={cell.id}
                      className={cn(
                        "px-4 py-3 align-middle",
                        stickyClass(
                          cell.column.columnDef.meta?.sticky,
                          "bg-card group-hover:bg-muted",
                        ),
                        cell.column.columnDef.meta?.className,
                      )}
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {data.length === 0 && (
          <EmptyState
            icon={isFiltered ? SearchX : Inbox}
            title={isFiltered ? "Không có kết quả phù hợp" : empty.title}
            description={isFiltered ? "Thử đổi từ khoá hoặc bộ lọc." : empty.description}
            action={
              isFiltered ? (
                <Button variant="outline" size="sm" onClick={clearFilters}>
                  Xoá bộ lọc
                </Button>
              ) : (
                empty.action
              )
            }
          />
        )}
        <DataTablePagination
          pagination={pagination}
          onPageChange={(page) => url.setParams({ page })}
          onLimitChange={(limit) => url.setParams({ limit })}
        />
      </div>
    </div>
  );
}

function SortableHeader({
  sortKey,
  url,
  label,
}: {
  sortKey?: string;
  url: ReturnType<typeof useTableUrlState>;
  label: React.ReactNode;
}) {
  if (!sortKey) return label;
  const direction = url.sort?.key === sortKey ? url.sort.direction : null;
  const next = direction === "asc" ? "desc" : "asc";
  const Icon = direction === "asc" ? ArrowUp : direction === "desc" ? ArrowDown : ArrowUpDown;
  return (
    <button
      type="button"
      onClick={() => url.setParams({ sort: `${sortKey}:${next}` })}
      className="-mx-1 inline-flex items-center gap-1 rounded-md px-1 py-0.5 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      aria-label={`Sắp xếp theo ${typeof label === "string" ? label : sortKey}`}
    >
      {label}
      <Icon className={cn("h-3 w-3", !direction && "opacity-50")} aria-hidden />
    </button>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-12 text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
        <Icon className="h-5 w-5" />
      </div>
      <p className="text-sm font-semibold">{title}</p>
      <p className="max-w-sm text-xs text-muted-foreground">{description}</p>
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}

function selectionColumn<T>(): ColumnDef<T> {
  return {
    id: "select",
    enableHiding: false,
    meta: { className: "w-10" },
    header: ({ table }) => (
      <Checkbox
        aria-label="Chọn tất cả"
        checked={
          table.getIsAllRowsSelected()
            ? true
            : table.getIsSomeRowsSelected()
              ? "indeterminate"
              : false
        }
        onCheckedChange={(checked) => table.toggleAllRowsSelected(checked === true)}
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        aria-label="Chọn dòng"
        checked={row.getIsSelected()}
        disabled={!row.getCanSelect()}
        onCheckedChange={(checked) => row.toggleSelected(checked === true)}
      />
    ),
  };
}

function stickyClass(sticky: "left" | "right" | undefined, background: string): string | undefined {
  if (!sticky) return undefined;
  return cn("sticky z-10", sticky === "left" ? "left-0" : "right-0", background);
}
