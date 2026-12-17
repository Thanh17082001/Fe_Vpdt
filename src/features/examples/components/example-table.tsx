"use client";
import { ROUTES } from "@/lib/constants/routes";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Search,
  ArrowUpDown,
  MoreHorizontal,
  Eye,
  Trash2,
  FileEdit,
  Download,
  Plus,
  X,
  SlidersHorizontal,
  ChevronDown,
  Package,
  FileSpreadsheet,
  Printer,
  FileDown,
} from "lucide-react";
import { type ExampleItem } from "../types";
import { formatNumber, formatCurrency } from "@/lib/utils";
import { deleteExampleAction, bulkDeleteExampleAction } from "../actions/example-actions";
import { ExampleModalDialog } from "./example-modal-dialog";
import { exportToCSV, exportToExcel, printAsPDF } from "../utils/export-utils";

export function ExampleTable({ initialData }: { initialData: ExampleItem[] }) {
  const router = useRouter();
  const [data, setData] = React.useState<ExampleItem[]>(initialData);

  // Sync internal state if initialData changes via router.refresh()
  React.useEffect(() => {
    setData(initialData);
  }, [initialData]);
  const [search, setSearch] = React.useState("");
  const [statusTab, setStatusTab] = React.useState<string>("all");
  const [categoryFilter, setCategoryFilter] = React.useState<string>("all");
  const [sortField, setSortField] = React.useState<"id" | "title" | "views" | "amount">("id");
  const [sortOrder, setSortOrder] = React.useState<"asc" | "desc">("asc");
  const [selectedIds, setSelectedIds] = React.useState<number[]>([]);
  const [openDropdownId, setOpenDropdownId] = React.useState<number | null>(null);
  const [showColumnsPopover, setShowColumnsPopover] = React.useState(false);
  const [showExportMenu, setShowExportMenu] = React.useState(false);

  // Modal Dialog States
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [editingItem, setEditingItem] = React.useState<ExampleItem | null>(null);

  const handleOpenCreateModal = () => {
    setEditingItem(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (item: ExampleItem) => {
    setEditingItem(item);
    setIsModalOpen(true);
    setOpenDropdownId(null);
  };

  const handleModalSuccess = (savedItem: ExampleItem, isEdit: boolean) => {
    if (isEdit) {
      setData((prev) => prev.map((item) => (item.id === savedItem.id ? savedItem : item)));
    } else {
      setData((prev) => [savedItem, ...prev]);
    }
  };

  // Column visibility state (Chuẩn FLUX)
  const [visibleColumns, setVisibleColumns] = React.useState({
    author: true,
    category: true,
    status: true,
    views: true,
    amount: true,
    createdAt: true,
  });

  // Pagination State
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(5);

  // Close dropdowns when clicking outside
  React.useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (
        !target.closest("[data-row-menu]") &&
        !target.closest("[data-columns-popover]") &&
        !target.closest("[data-export-menu]")
      ) {
        setOpenDropdownId(null);
        setShowColumnsPopover(false);
        setShowExportMenu(false);
      }
    };
    window.addEventListener("click", handleOutsideClick);
    return () => window.removeEventListener("click", handleOutsideClick);
  }, []);

  // Filter & Search Logic
  const filteredData = React.useMemo(() => {
    return data
      .filter((item) => {
        const matchesSearch =
          item.title.toLowerCase().includes(search.toLowerCase()) ||
          item.author.name.toLowerCase().includes(search.toLowerCase()) ||
          item.author.email.toLowerCase().includes(search.toLowerCase());
        const matchesStatus = statusTab === "all" || item.status === statusTab;
        const matchesCategory = categoryFilter === "all" || item.category === categoryFilter;
        return matchesSearch && matchesStatus && matchesCategory;
      })
      .sort((a, b) => {
        const aVal = a[sortField];
        const bVal = b[sortField];
        if (sortOrder === "asc") return aVal > bVal ? 1 : -1;
        return aVal < bVal ? 1 : -1;
      });
  }, [data, search, statusTab, categoryFilter, sortField, sortOrder]);

  const totalPages = Math.ceil(filteredData.length / pageSize) || 1;
  const paginatedData = filteredData.slice((page - 1) * pageSize, page * pageSize);

  const toggleSort = (field: "id" | "title" | "views" | "amount") => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(paginatedData.map((d) => d.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectRow = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleDeleteSelected = async () => {
    if (confirm(`Bạn có chắc muốn xoá ${selectedIds.length} mục đã chọn?`)) {
      const res = await bulkDeleteExampleAction(selectedIds);
      if (res.success) {
        toast.success(res.message);
        setData((prev) => prev.filter((item) => !selectedIds.includes(item.id)));
        setSelectedIds([]);
        router.refresh();
      } else {
        toast.error(res.message);
      }
    }
  };

  const handleDeleteSingle = async (id: number) => {
    if (confirm(`Bạn có chắc muốn xoá mục #${id}?`)) {
      const res = await deleteExampleAction(id);
      if (res.success) {
        toast.success(res.message);
        setData((prev) => prev.filter((item) => item.id !== id));
        setSelectedIds((prev) => prev.filter((itemId) => itemId !== id));
        setOpenDropdownId(null);
        router.refresh();
      } else {
        toast.error(res.message);
      }
    }
  };

  // FLUX Status Pills
  const getStatusBadge = (status: ExampleItem["status"]) => {
    switch (status) {
      case "published":
        return (
          <span className="inline-flex items-center rounded-md border border-transparent bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold capitalize tracking-wide text-emerald-600 dark:text-emerald-400">
            <span className="mr-1.5 h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
            Published
          </span>
        );
      case "draft":
        return (
          <span className="inline-flex items-center rounded-md border border-transparent bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold capitalize tracking-wide text-amber-600 dark:text-amber-400">
            <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-amber-500" />
            Draft
          </span>
        );
      case "archived":
        return (
          <span className="inline-flex items-center rounded-md border border-border bg-muted/60 px-2.5 py-0.5 text-[11px] font-medium capitalize tracking-wide text-muted-foreground">
            <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-muted-foreground" />
            Archived
          </span>
        );
    }
  };

  const statusCounts = {
    all: data.length,
    published: data.filter((d) => d.status === "published").length,
    draft: data.filter((d) => d.status === "draft").length,
    archived: data.filter((d) => d.status === "archived").length,
  };

  return (
    <div className="space-y-4">
      {/* 1. FLUX Segmented Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center rounded-xl border border-border bg-muted/50 p-1">
          {(["all", "published", "draft", "archived"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => {
                setStatusTab(tab);
                setPage(1);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                statusTab === tab
                  ? "bg-background font-semibold text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab === "all" ? "All Items" : tab.charAt(0).toUpperCase() + tab.slice(1)}
              <span className="ml-1.5 text-[11px] opacity-70">({statusCounts[tab]})</span>
            </button>
          ))}
        </div>

        {/* Global Action: New Button (Modal or Link) */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleOpenCreateModal}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-primary px-3.5 text-xs font-semibold text-primary-foreground shadow-sm shadow-primary/20 transition-all hover:opacity-90"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Thêm Mới (Modal)</span>
          </button>
          <Link
            href={ROUTES.DASHBOARD.EXAMPLES.NEW}
            className="hidden h-9 cursor-pointer items-center gap-1 rounded-xl border border-input bg-background px-3 text-xs font-medium text-muted-foreground transition-all hover:bg-muted hover:text-foreground sm:inline-flex"
          >
            <span>Trang mới</span>
          </Link>
        </div>
      </div>

      {/* 2. FLUX Top Toolbar: Search, Filters, Bulk Actions, Columns Toggle */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        {/* Left: Search input + Category Filter */}
        <div className="flex max-w-lg flex-1 items-center gap-2.5">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search posts, authors, emails..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="h-9 w-full rounded-xl border border-input bg-background pe-4 ps-9 text-xs text-foreground transition-all placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Category Dropdown */}
          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 cursor-pointer rounded-xl border border-input bg-background px-3 text-xs font-medium text-foreground focus:border-ring focus:outline-none"
          >
            <option value="all">All Categories</option>
            <option value="Templates">Templates</option>
            <option value="Design Systems">Design Systems</option>
            <option value="Components">Components</option>
            <option value="Marketing">Marketing</option>
            <option value="Integrations">Integrations</option>
          </select>
        </div>

        {/* Right: Bulk Actions or Columns + Export */}
        <div className="flex items-center gap-2">
          {selectedIds.length > 0 ? (
            <div className="flex items-center gap-2 duration-200 animate-in fade-in">
              <span className="text-xs font-medium text-muted-foreground">
                {selectedIds.length} selected
              </span>
              <button
                onClick={handleDeleteSelected}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-destructive px-3 text-xs font-semibold text-white shadow-xs transition-all hover:bg-destructive/90"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete ({selectedIds.length})</span>
              </button>
              <button
                onClick={() => setSelectedIds([])}
                className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-border bg-card px-2.5 text-xs font-medium text-muted-foreground transition-all hover:bg-muted hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
                <span>Clear</span>
              </button>
            </div>
          ) : (
            <>
              {/* Columns Popover Toggle */}
              <div className="relative" data-columns-popover>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowColumnsPopover((prev) => !prev);
                  }}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-input bg-background px-3 text-xs font-medium text-muted-foreground shadow-xs transition-all hover:bg-muted hover:text-foreground"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  <span>Columns</span>
                  <ChevronDown className="h-3 w-3 opacity-60" />
                </button>

                {showColumnsPopover && (
                  <div className="absolute right-0 top-10 z-50 w-44 rounded-xl border border-border bg-popover p-2 shadow-lg animate-in fade-in zoom-in-95">
                    <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Toggle Columns
                    </p>
                    <div className="mt-1 space-y-1">
                      {Object.entries(visibleColumns).map(([key, isVis]) => (
                        <label
                          key={key}
                          className="flex cursor-pointer items-center justify-between rounded-lg px-2 py-1.5 text-xs capitalize text-foreground hover:bg-accent/50"
                        >
                          <span>{key}</span>
                          <input
                            type="checkbox"
                            checked={isVis}
                            onChange={() =>
                              setVisibleColumns((prev) => ({
                                ...prev,
                                [key]: !prev[key as keyof typeof visibleColumns],
                              }))
                            }
                            className="h-3.5 w-3.5 cursor-pointer rounded border-input text-primary focus:ring-0"
                          />
                        </label>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Advanced Export Dropdown Menu */}
              <div className="relative" data-export-menu>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowExportMenu((prev) => !prev);
                  }}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-input bg-background px-3 text-xs font-medium text-muted-foreground shadow-xs transition-all hover:bg-muted hover:text-foreground"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Xuất dữ liệu</span>
                  <ChevronDown className="h-3 w-3 opacity-60" />
                </button>

                {showExportMenu && (
                  <div className="absolute right-0 top-10 z-50 w-48 rounded-xl border border-border bg-popover p-1.5 shadow-lg animate-in fade-in zoom-in-95">
                    <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Định dạng xuất ({filteredData.length})
                    </p>
                    <div className="mt-1 space-y-0.5">
                      <button
                        onClick={() => {
                          exportToExcel(filteredData, `example-data-${Date.now()}.xls`);
                          toast.success(`Đã xuất ${filteredData.length} bản ghi sang Excel (.xls)`);
                          setShowExportMenu(false);
                        }}
                        className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-foreground transition-colors hover:bg-accent"
                      >
                        <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-500" />
                        <span>Xuất Excel (.xls)</span>
                      </button>

                      <button
                        onClick={() => {
                          exportToCSV(filteredData, `example-data-${Date.now()}.csv`);
                          toast.success(`Đã xuất ${filteredData.length} bản ghi sang CSV`);
                          setShowExportMenu(false);
                        }}
                        className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-foreground transition-colors hover:bg-accent"
                      >
                        <FileDown className="h-3.5 w-3.5 text-blue-500" />
                        <span>Xuất CSV (UTF-8)</span>
                      </button>

                      <div className="my-1 border-t border-border" />

                      <button
                        onClick={() => {
                          printAsPDF(filteredData);
                          setShowExportMenu(false);
                        }}
                        className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-foreground transition-colors hover:bg-accent"
                      >
                        <Printer className="h-3.5 w-3.5 text-purple-500" />
                        <span>In / Lưu PDF (A4)</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* 3. Main FLUX Table Container */}
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            {/* Header: Exact FLUX Height h-10, sentence-case, muted-foreground, font-medium */}
            <thead className="border-b border-border bg-muted/30">
              <tr className="border-b border-border">
                {/* Select All Checkbox */}
                <th className="h-10 w-10 px-3 text-center align-middle">
                  <input
                    type="checkbox"
                    checked={
                      paginatedData.length > 0 &&
                      paginatedData.every((item) => selectedIds.includes(item.id))
                    }
                    onChange={handleSelectAll}
                    className="h-4 w-4 cursor-pointer rounded-[4px] border-input align-middle text-primary focus:ring-0"
                  />
                </th>

                {/* ID Column */}
                <th className="h-10 w-16 px-2 align-middle font-medium text-muted-foreground">
                  <button
                    onClick={() => toggleSort("id")}
                    className="-ml-2 inline-flex h-8 items-center gap-1 rounded-md px-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent/50 hover:text-foreground"
                  >
                    <span>ID</span>
                    <ArrowUpDown className="h-3 w-3 opacity-60" />
                  </button>
                </th>

                {/* Item / Title Column */}
                <th className="h-10 min-w-[260px] px-3 align-middle font-medium text-muted-foreground">
                  <button
                    onClick={() => toggleSort("title")}
                    className="-ml-2 inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent/50 hover:text-foreground"
                  >
                    <span>Post & Description</span>
                    <ArrowUpDown className="h-3 w-3 opacity-60" />
                  </button>
                </th>

                {/* Author Column */}
                {visibleColumns.author && (
                  <th className="h-10 min-w-[200px] px-3 align-middle font-medium text-muted-foreground">
                    Author
                  </th>
                )}

                {/* Category Column */}
                {visibleColumns.category && (
                  <th className="h-10 w-32 px-3 align-middle font-medium text-muted-foreground">
                    Category
                  </th>
                )}

                {/* Status Column */}
                {visibleColumns.status && (
                  <th className="h-10 w-32 px-3 align-middle font-medium text-muted-foreground">
                    Status
                  </th>
                )}

                {/* Views Column */}
                {visibleColumns.views && (
                  <th className="h-10 w-28 px-3 text-right align-middle font-medium text-muted-foreground">
                    <button
                      onClick={() => toggleSort("views")}
                      className="-mr-2 inline-flex h-8 w-full items-center justify-end gap-1.5 rounded-md px-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent/50 hover:text-foreground"
                    >
                      <span>Views</span>
                      <ArrowUpDown className="h-3 w-3 opacity-60" />
                    </button>
                  </th>
                )}

                {/* Amount / Price Column */}
                {visibleColumns.amount && (
                  <th className="h-10 w-28 px-3 text-right align-middle font-medium text-muted-foreground">
                    <button
                      onClick={() => toggleSort("amount")}
                      className="-mr-2 inline-flex h-8 w-full items-center justify-end gap-1.5 rounded-md px-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent/50 hover:text-foreground"
                    >
                      <span>Revenue</span>
                      <ArrowUpDown className="h-3 w-3 opacity-60" />
                    </button>
                  </th>
                )}

                {/* Created At Column */}
                {visibleColumns.createdAt && (
                  <th className="h-10 w-32 px-3 align-middle font-medium text-muted-foreground">
                    Date
                  </th>
                )}

                {/* Action Kebab Column */}
                <th className="h-10 w-12 px-3 text-center align-middle font-medium text-muted-foreground">
                  Action
                </th>
              </tr>
            </thead>

            {/* Body: Clean rows, subtle hover, p-2 / p-3 alignment */}
            <tbody className="divide-y divide-border [&_tr:last-child]:border-0">
              {paginatedData.length === 0 ? (
                <tr>
                  <td colSpan={10} className="p-12 text-center text-muted-foreground">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                        <Package className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <p className="text-sm font-medium text-foreground">No results found</p>
                      <p className="max-w-xs text-xs text-muted-foreground">
                        Try adjusting your search or filters to find what you&apos;re looking for.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedData.map((item) => {
                  const isSelected = selectedIds.includes(item.id);
                  const isMenuOpen = openDropdownId === item.id;

                  return (
                    <tr
                      key={item.id}
                      className={`group transition-colors hover:bg-muted/50 ${
                        isSelected ? "bg-muted/70" : ""
                      }`}
                    >
                      {/* Checkbox */}
                      <td className="px-3 py-3 text-center align-middle">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleSelectRow(item.id)}
                          className="h-4 w-4 cursor-pointer rounded-[4px] border-input align-middle text-primary focus:ring-0"
                        />
                      </td>

                      {/* ID with Mono Font */}
                      <td className="px-2 py-3 align-middle font-mono font-medium text-muted-foreground">
                        #{item.id}
                      </td>

                      {/* Title + Body preview with FLUX Product style */}
                      <td className="px-3 py-3 align-middle">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border/50 bg-accent/60 text-foreground transition-transform group-hover:scale-105">
                            <Package className="h-4 w-4 text-primary" />
                          </div>
                          <div className="max-w-[280px] lg:max-w-[340px]">
                            <p className="line-clamp-1 text-sm font-semibold capitalize leading-snug text-foreground">
                              {item.title}
                            </p>
                            <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                              {item.body}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Author Multi-line Cell with Pastel Avatar */}
                      {visibleColumns.author && (
                        <td className="px-3 py-3 align-middle">
                          <div className="flex items-center gap-2.5">
                            <div
                              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${item.author.avatarBg}`}
                            >
                              {item.author.avatarText}
                            </div>
                            <div className="flex flex-col">
                              <span className="text-xs font-semibold leading-tight text-foreground">
                                {item.author.name}
                              </span>
                              <span className="text-[11px] text-muted-foreground">
                                {item.author.email}
                              </span>
                            </div>
                          </div>
                        </td>
                      )}

                      {/* Category Badge (Outline style) */}
                      {visibleColumns.category && (
                        <td className="px-3 py-3 align-middle">
                          <span className="shadow-2xs inline-flex items-center rounded-md border border-border bg-background px-2 py-0.5 text-[11px] font-medium text-foreground">
                            {item.category}
                          </span>
                        </td>
                      )}

                      {/* Status Badge */}
                      {visibleColumns.status && (
                        <td className="px-3 py-3 align-middle">{getStatusBadge(item.status)}</td>
                      )}

                      {/* Views */}
                      {visibleColumns.views && (
                        <td
                          className="px-3 py-3 text-right align-middle font-mono font-medium text-foreground"
                          suppressHydrationWarning
                        >
                          {formatNumber(item.views)}
                        </td>
                      )}

                      {/* Amount / Price */}
                      {visibleColumns.amount && (
                        <td
                          className="px-3 py-3 text-right align-middle font-mono font-semibold text-foreground"
                          suppressHydrationWarning
                        >
                          {formatCurrency(item.amount)}
                        </td>
                      )}

                      {/* Created Date */}
                      {visibleColumns.createdAt && (
                        <td className="px-3 py-3 align-middle text-xs font-medium text-muted-foreground">
                          {item.createdAt}
                        </td>
                      )}

                      {/* Row Actions Menu */}
                      <td className="px-3 py-3 text-center align-middle" data-row-menu>
                        <div className="relative inline-block text-left">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenDropdownId(isMenuOpen ? null : item.id);
                            }}
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-all hover:bg-accent hover:text-foreground"
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </button>

                          {isMenuOpen && (
                            <div className="absolute right-0 top-9 z-50 w-36 rounded-xl border border-border bg-popover p-1 shadow-md animate-in fade-in zoom-in-95">
                              <Link
                                href={ROUTES.DASHBOARD.EXAMPLES.DETAILS(item.id)}
                                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-foreground transition-colors hover:bg-accent"
                              >
                                <Eye className="h-3.5 w-3.5 text-muted-foreground" />
                                <span>View Details</span>
                              </Link>
                              <button
                                onClick={() => handleOpenEditModal(item)}
                                className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-foreground transition-colors hover:bg-accent"
                              >
                                <FileEdit className="h-3.5 w-3.5 text-muted-foreground" />
                                <span>Sửa (Modal)</span>
                              </button>
                              <Link
                                href={ROUTES.DASHBOARD.EXAMPLES.EDIT(item.id)}
                                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                              >
                                <FileEdit className="h-3.5 w-3.5 opacity-60" />
                                <span>Sửa trang rời</span>
                              </Link>
                              <div className="my-1 border-t border-border" />
                              <button
                                onClick={() => handleDeleteSingle(item.id)}
                                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-destructive transition-colors hover:bg-destructive/10"
                              >
                                <Trash2 className="h-3.5 w-3.5 text-destructive" />
                                <span>Delete</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. FLUX Pagination Bar: Rows per page + Page buttons + Results summary */}
      <div className="flex flex-col items-center justify-between gap-4 py-2 sm:flex-row">
        <div className="text-xs font-medium text-muted-foreground">
          {selectedIds.length > 0 ? (
            <span>
              <strong className="text-foreground">{selectedIds.length}</strong> of{" "}
              {filteredData.length} row(s) selected
            </span>
          ) : (
            <span>
              Showing{" "}
              <strong className="text-foreground">
                {filteredData.length === 0 ? 0 : (page - 1) * pageSize + 1}
              </strong>{" "}
              to{" "}
              <strong className="text-foreground">
                {Math.min(page * pageSize, filteredData.length)}
              </strong>{" "}
              of <strong className="text-foreground">{filteredData.length}</strong> results
            </span>
          )}
        </div>

        <div className="flex items-center gap-6">
          {/* Rows per page dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">Rows per page</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              className="h-8 cursor-pointer rounded-lg border border-input bg-background px-2 text-xs font-medium text-foreground focus:border-ring focus:outline-none"
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={15}>15</option>
            </select>
          </div>

          {/* Page numbers navigation */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="h-8 rounded-lg border border-input bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-40"
            >
              Previous
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`h-8 w-8 rounded-lg text-xs font-semibold transition-all ${
                  page === p
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "border border-input bg-background text-foreground hover:bg-muted"
                }`}
              >
                {p}
              </button>
            ))}

            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages || totalPages === 0}
              className="h-8 rounded-lg border border-input bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* 5. Modal Dialog for Create & Edit */}
      <ExampleModalDialog
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={handleModalSuccess}
        initialData={editingItem}
      />
    </div>
  );
}
