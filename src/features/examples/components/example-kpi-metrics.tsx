"use client";
import { useIsMounted } from "@/hooks/use-is-mounted";

import * as React from "react";
import { FileText, DollarSign, Eye, TrendingUp } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from "recharts";
import { type ExampleItem } from "../types";
import { formatNumber, formatCurrency } from "@/lib/utils";

interface ExampleKpiMetricsProps {
  items: ExampleItem[];
}

export function ExampleKpiMetrics({ items }: ExampleKpiMetricsProps) {
  const isMounted = useIsMounted();
  // 1. Calculate Aggregated Metrics
  const totalPosts = items.length;
  const totalRevenue = items.reduce((sum, item) => sum + item.amount, 0);
  const totalViews = items.reduce((sum, item) => sum + item.views, 0);
  const publishedCount = items.filter((item) => item.status === "published").length;
  const draftCount = items.filter((item) => item.status === "draft").length;
  const archivedCount = items.filter((item) => item.status === "archived").length;

  // 2. Aggregate Data by Category for the Mini-BarChart
  const categoryStats = React.useMemo(() => {
    const map: Record<string, { count: number; revenue: number }> = {};
    items.forEach((item) => {
      const bucket = (map[item.category] ??= { count: 0, revenue: 0 });
      bucket.count += 1;
      bucket.revenue += item.amount;
    });

    return Object.entries(map).map(([name, stats]) => ({
      name,
      count: stats.count,
      revenue: Math.round(stats.revenue),
    }));
  }, [items]);

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
      {/* Card 1: Tổng Doanh Thu */}
      <div className="shadow-2xs flex flex-col justify-between rounded-2xl border border-border bg-card p-4 transition-all hover:shadow-sm">
        <div className="flex items-center justify-between text-muted-foreground">
          <span className="text-xs font-medium">Tổng doanh thu</span>
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <DollarSign className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-3">
          <div className="font-mono text-2xl font-bold text-foreground" suppressHydrationWarning>
            {formatCurrency(totalRevenue)}
          </div>
          <div className="mt-1 flex items-center gap-1.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
            <TrendingUp className="h-3 w-3" />
            <span>+18.4% so với tháng trước</span>
          </div>
        </div>
      </div>

      {/* Card 2: Lượt Xem & Tương Tác */}
      <div className="shadow-2xs flex flex-col justify-between rounded-2xl border border-border bg-card p-4 transition-all hover:shadow-sm">
        <div className="flex items-center justify-between text-muted-foreground">
          <span className="text-xs font-medium">Tổng lượt tương tác</span>
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
            <Eye className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-3">
          <div className="font-mono text-2xl font-bold text-foreground" suppressHydrationWarning>
            {formatNumber(totalViews)}
          </div>
          <div className="mt-1 flex items-center gap-1.5 text-[11px] font-medium text-blue-600 dark:text-blue-400">
            <TrendingUp className="h-3 w-3" />
            <span>
              Trung bình {formatNumber(Math.round(totalViews / (totalPosts || 1)))} lượt/bài
            </span>
          </div>
        </div>
      </div>

      {/* Card 3: Phân Bố Trạng Thái */}
      <div className="shadow-2xs flex flex-col justify-between rounded-2xl border border-border bg-card p-4 transition-all hover:shadow-sm">
        <div className="flex items-center justify-between text-muted-foreground">
          <span className="text-xs font-medium">Trạng thái phát hành</span>
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <FileText className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-3 space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <span className="h-2 w-2 rounded-full bg-emerald-500" /> Published
            </span>
            <span className="font-mono font-semibold text-foreground">{publishedCount}</span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <span className="h-2 w-2 rounded-full bg-amber-500" /> Draft
            </span>
            <span className="font-mono font-semibold text-foreground">{draftCount}</span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <span className="h-2 w-2 rounded-full bg-muted-foreground" /> Archived
            </span>
            <span className="font-mono font-semibold text-foreground">{archivedCount}</span>
          </div>
        </div>
      </div>

      {/* Card 4: Mini Biểu Đồ Doanh Thu Theo Danh Mục */}
      <div className="shadow-2xs flex flex-col justify-between rounded-2xl border border-border bg-card p-4 transition-all hover:shadow-sm">
        <div className="mb-1 flex items-center justify-between text-muted-foreground">
          <span className="text-xs font-medium">Doanh thu theo nhóm</span>
          <span className="text-[11px] text-muted-foreground">{categoryStats.length} nhóm</span>
        </div>
        <div className="flex h-20 w-full items-center justify-center">
          {isMounted ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryStats} margin={{ top: 5, right: 0, left: -25, bottom: -5 }}>
                <XAxis dataKey="name" tick={false} axisLine={false} tickLine={false} />
                <YAxis tick={false} axisLine={false} tickLine={false} />
                <Tooltip
                  content={({ active, payload }) => {
                    const data = payload?.[0]?.payload;
                    if (active && data) {
                      return (
                        <div className="rounded-xl border border-border bg-popover px-2.5 py-1.5 text-xs shadow-md">
                          <p className="font-semibold text-foreground">{data.name}</p>
                          <p className="font-mono font-bold text-primary">
                            ${formatNumber(data.revenue)}
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="revenue" radius={[4, 4, 0, 0]} fill="var(--primary)" opacity={0.85} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full w-full animate-pulse rounded-lg bg-muted/20" />
          )}
        </div>
      </div>
    </div>
  );
}
