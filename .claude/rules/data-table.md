---
paths:
  - "src/features/**/components/**"
  - "src/components/**"
---

# Data tables

Reference: `src/features/examples/components/example-table.tsx`. Every P1/P4 list has all eight features below. P2 catalogs may drop 2 (status tabs) and 7 (export) when the entity has no status or fewer than ~50 rows.

1. **Headers**: `h-10`, sentence case, `text-muted-foreground`, sortable columns show a sort button with direction state.
2. **Status tabs**: segmented pill tabs (`Tất cả`, then each status) with a count badge.
3. **Toolbar**: search with a clear (`X`) button, debounced 300 ms; one or more filter dropdowns (department, category, type).
4. **Selection**: row and select-all checkboxes; selecting shows a bulk bar with `Xoá (N)` and other bulk actions.
5. **Column visibility**: popover to toggle columns.
6. **Row menu `···`**: Xem chi tiết, Sửa nhanh (modal), Sửa trang riêng, Xoá (confirm dialog). P4 adds the state actions allowed by the transition map (Gửi duyệt, In, Ký…).
7. **Export**: Excel, CSV (UTF-8 BOM, so Vietnamese opens correctly in Excel) and PDF (A4 landscape). Export the filtered rows, with Vietnamese headers.
8. **Pagination**: rows per page 5/10/15 (add 50/100 for server-paginated lists), "Hiển thị X–Y trên Z", page numbers, previous/next.

## Rules

- New tables are built on `@tanstack/react-table` through the shared DataTable in `components/ui` (roadmap phase 0). Module tables only declare columns, filters and row actions. Do not copy another 800-line table.
- Table state (page, page size, search, status, sort) lives in URL search params, so a filtered view can be shared and survives refresh.
- In-memory filtering only for small lists (< ~500 rows). Larger lists use server pagination (see `data-layer.md`).
- Empty state with an icon, one sentence and a primary action ("Thêm nhân sự"). Distinguish "no data yet" from "no results for this filter" (with a "Xoá bộ lọc" action).
- Loading state: skeleton rows with the same column widths. No layout shift when data arrives.
- Numbers, money and dates are right-aligned where numeric, `font-mono`, formatted with the shared formatters.
- Wide tables scroll horizontally inside the card, with the first column (name/code) and the actions column sticky.
- Optimistic UI is allowed for delete and status changes, rolled back with an error toast on failure.
