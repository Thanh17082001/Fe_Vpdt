"use client";

import * as React from "react";
import type { Table } from "@tanstack/react-table";
import { Columns3, Download, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Select } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { StatusTabs, TableFilter } from "./types";
import type { useTableUrlState } from "./use-table-url-state";

const SEARCH_DEBOUNCE_MS = 300;
const ALL = "__all__";

type UrlState = ReturnType<typeof useTableUrlState>;

export function StatusTabBar({ statusTabs, url }: { statusTabs: StatusTabs; url: UrlState }) {
  const current = url.get(statusTabs.param) ?? "";
  const tabs = [{ value: "", label: "Tất cả" }, ...statusTabs.tabs];
  return (
    <div
      role="tablist"
      className="inline-flex max-w-full gap-1 overflow-x-auto rounded-xl border border-border bg-muted p-1"
    >
      {tabs.map((tab) => {
        const active = tab.value === current;
        return (
          <button
            key={tab.value || "all"}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => url.setParams({ [statusTabs.param]: tab.value })}
            className={cn(
              "inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              active
                ? "bg-background font-semibold text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {tab.label}
            {"count" in tab && tab.count !== undefined && (
              <span className="rounded-full bg-muted-foreground/10 px-1.5 font-mono text-[10px]">
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export type DataTableToolbarProps<T> = {
  table: Table<T>;
  url: UrlState;
  searchPlaceholder: string;
  filters?: TableFilter[];
  onExport?: () => void;
  actions?: React.ReactNode;
};

export function DataTableToolbar<T>({
  table,
  url,
  searchPlaceholder,
  filters = [],
  onExport,
  actions,
}: DataTableToolbarProps<T>) {
  const urlSearch = url.get("search") ?? "";
  const [search, setSearch] = React.useState(urlSearch);
  const [syncedUrlSearch, setSyncedUrlSearch] = React.useState(urlSearch);
  const { setParams } = url;

  // URL changed from outside (e.g. "Xoá bộ lọc"): adopt it during render, no effect needed.
  if (syncedUrlSearch !== urlSearch) {
    setSyncedUrlSearch(urlSearch);
    setSearch(urlSearch);
  }

  // Debounce typing into the URL; skip when the input already matches it.
  React.useEffect(() => {
    if (search === urlSearch) return;
    const timer = setTimeout(() => setParams({ search: search.trim() }), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [search, urlSearch, setParams]);

  const hideableColumns = table.getAllLeafColumns().filter((c) => c.getCanHide());

  return (
    <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
      <div className="flex flex-1 flex-wrap items-center gap-2">
        <div className="relative w-full md:w-72">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="h-9 w-full rounded-xl border border-input bg-card pl-8 pr-8 text-xs outline-none transition-colors placeholder:text-muted-foreground/70 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/30"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Xoá tìm kiếm"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" aria-hidden />
            </button>
          )}
        </div>
        {filters.map((filter) => (
          <Select
            key={filter.param}
            aria-label={filter.label}
            className="w-full sm:w-48"
            value={url.get(filter.param) ?? ALL}
            onValueChange={(value) =>
              url.setParams({ [filter.param]: value === ALL ? undefined : value })
            }
            options={[{ value: ALL, label: `${filter.label}: tất cả` }, ...filter.options]}
          />
        ))}
      </div>

      <div className="flex items-center gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" aria-label="Ẩn/hiện cột">
              <Columns3 aria-hidden />
              <span className="hidden sm:inline">Cột</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            {hideableColumns.map((column) => (
              <DropdownMenuCheckboxItem
                key={column.id}
                checked={column.getIsVisible()}
                onCheckedChange={(checked) => column.toggleVisibility(checked)}
                onSelect={(e) => e.preventDefault()}
              >
                {column.columnDef.meta?.label ?? column.id}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        {onExport && (
          <Button variant="outline" size="sm" onClick={onExport}>
            <Download aria-hidden />
            <span className="hidden sm:inline">Xuất CSV</span>
          </Button>
        )}
        {actions}
      </div>
    </div>
  );
}
