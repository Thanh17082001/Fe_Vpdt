import type { Metadata } from "next";
import { getExampleList } from "@/features/examples/services/example-service";
import { ExampleTable } from "@/features/examples/components/example-table";
import { ExampleKpiMetrics } from "@/features/examples/components/example-kpi-metrics";
import { Table } from "lucide-react";

export const metadata: Metadata = {
  title: "Example List — FLUX Enterprise",
  description: "Bảng dữ liệu mẫu chuẩn Enterprise gọi Placeholder API",
};

export default async function ExampleListPage() {
  // Fetch data từ Placeholder API trên Server (SSR / Server Component)
  const data = await getExampleList();

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-5 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
              <Table className="h-4 w-4" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-foreground">Example List</h1>
            <span className="rounded-full border border-primary/20 bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
              Template Mẫu
            </span>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Bảng dữ liệu quản trị chuẩn toàn bộ hệ thống — Tích hợp sẵn call API Placeholder
            (JSONPlaceholder), bộ lọc, phân trang, sắp xếp và hành động.
          </p>
        </div>
      </div>

      {/* KPI Metrics & Summary Cards */}
      <ExampleKpiMetrics items={data} />

      {/* Main Table Component */}
      <ExampleTable initialData={data} />
    </div>
  );
}
