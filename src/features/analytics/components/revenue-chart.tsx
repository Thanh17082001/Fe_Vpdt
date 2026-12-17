"use client";
import { useIsMounted } from "@/hooks/use-is-mounted";
import { formatCurrency } from "@/lib/utils";
import { useState } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from "recharts";

const data = [
  { month: "Jul", mrr: 28000, arr: 336000 },
  { month: "Aug", mrr: 31000, arr: 372000 },
  { month: "Sep", mrr: 35000, arr: 420000 },
  { month: "Oct", mrr: 39000, arr: 468000 },
  { month: "Nov", mrr: 43000, arr: 516000 },
  { month: "Dec", mrr: 45000, arr: 540000 },
  { month: "Jan", mrr: 48200, arr: 578400 },
];

export function RevenueChart() {
  const [metric, setMetric] = useState<"mrr" | "arr">("mrr");
  const isMounted = useIsMounted();

  return (
    <Card className="rounded-2xl border-border bg-card">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div>
          <CardTitle className="text-base font-semibold">Revenue Growth</CardTitle>
          <CardDescription className="text-xs">Monthly recurring revenue trend</CardDescription>
        </div>
        <div className="inline-flex rounded-full bg-accent/50 p-1 text-xs">
          <button
            onClick={() => setMetric("mrr")}
            className={`rounded-full px-3 py-1 font-medium transition-all ${
              metric === "mrr"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            MRR
          </button>
          <button
            onClick={() => setMetric("arr")}
            className={`rounded-full px-3 py-1 font-medium transition-all ${
              metric === "arr"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            ARR
          </button>
        </div>
      </CardHeader>
      <CardContent className="pt-4">
        <div className="h-72 w-full">
          {isMounted ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="month"
                  stroke="#64748b"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#64748b"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value: number) => `$${value / 1000}k`}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="rounded-xl border border-border bg-card/95 p-3 shadow-xl backdrop-blur-md">
                          <p className="text-xs text-muted-foreground">
                            Tháng {payload[0]?.payload.month}
                          </p>
                          <p className="text-sm font-bold text-primary">
                            {formatCurrency(Number(payload[0]?.value ?? 0))}
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Area
                  type="monotone"
                  dataKey={metric}
                  stroke="var(--primary)"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#revenueGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full w-full animate-pulse rounded-xl bg-muted/40" aria-hidden />
          )}
        </div>
      </CardContent>
    </Card>
  );
}
