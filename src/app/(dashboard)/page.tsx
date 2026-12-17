import { HeroBanner } from "@/components/data-display/hero-banner";
import { RevenueChart } from "@/features/analytics/components/revenue-chart";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      {/* 1. Hero Banner Gradient + Glassmorphism Cards */}
      <HeroBanner userName="Aigars" />

      {/* 2. Middle Row: Revenue Area Chart (7 cols) + Sprint & Activity (5 cols) */}
      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12 lg:col-span-7">
          <RevenueChart />
        </div>

        <div className="col-span-12 flex flex-col gap-6 lg:col-span-5">
          {/* Sprint Progress Card */}
          <Card className="rounded-2xl border-border bg-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div>
                <CardTitle className="text-base font-semibold">Sprint 24</CardTitle>
                <CardDescription className="text-xs">4 days remaining</CardDescription>
              </div>
              <button className="flex items-center gap-1 text-xs font-semibold text-purple-400 hover:text-purple-300">
                <span>View board</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </CardHeader>
            <CardContent className="space-y-3 pt-2">
              <div className="flex h-3 w-full overflow-hidden rounded-full bg-white/[0.05]">
                <div style={{ width: "65%" }} className="bg-purple-500" />
                <div style={{ width: "20%" }} className="bg-cyan-400" />
                <div style={{ width: "15%" }} className="bg-amber-400" />
              </div>
              <div className="flex items-center justify-between pt-1 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5 text-white">
                  <span className="h-2 w-2 rounded-full bg-purple-500" /> 28 Completed
                </span>
                <span className="flex items-center gap-1.5 text-white">
                  <span className="h-2 w-2 rounded-full bg-cyan-400" /> 9 In Progress
                </span>
                <span className="flex items-center gap-1.5 text-white">
                  <span className="h-2 w-2 rounded-full bg-amber-400" /> 5 To Do
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Team Activity Card */}
          <Card className="flex-1 rounded-2xl border-border bg-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">Team Activity</CardTitle>
              <CardDescription className="text-xs">Recent events across product</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3.5">
              {[
                {
                  name: "Sarah Chen",
                  action: "merged PR #342 into main",
                  time: "12m ago",
                  color: "from-pink-500 to-rose-500",
                  initials: "SC",
                },
                {
                  name: "Alex Kumar",
                  action: "deployed v2.4.1 to staging",
                  time: "45m ago",
                  color: "from-purple-500 to-indigo-500",
                  initials: "AK",
                },
                {
                  name: "Emma Wilson",
                  action: "updated design tokens in UI kit",
                  time: "2h ago",
                  color: "from-cyan-400 to-blue-500",
                  initials: "EW",
                },
              ].map((act, i) => (
                <div key={i} className="flex items-center gap-3 text-xs">
                  <div
                    className={`flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-tr ${act.color} text-[10px] font-bold text-white shadow-sm`}
                  >
                    {act.initials}
                  </div>
                  <div className="flex-1 truncate">
                    <span className="font-semibold text-white">{act.name}</span>{" "}
                    <span className="text-muted-foreground">{act.action}</span>
                  </div>
                  <span className="whitespace-nowrap text-[11px] text-muted-foreground">
                    {act.time}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* 3. Bottom Row: Deployments Table */}
      <Card className="rounded-2xl border-border bg-card">
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <div>
            <CardTitle className="text-base font-semibold">Recent Deployments</CardTitle>
            <CardDescription className="text-xs">Production & preview releases</CardDescription>
          </div>
          <span className="rounded-full border border-border bg-white/[0.03] px-3 py-1 text-xs font-medium text-muted-foreground">
            Auto-deploy on git push
          </span>
        </CardHeader>
        <CardContent>
          <div className="divide-y divide-border">
            {[
              {
                commit: "feat(auth): add passkey webauthn support",
                env: "Production",
                branch: "main",
                hash: "9f82a1c",
                time: "25m ago",
                status: "success",
              },
              {
                commit: "fix(charts): prevent tooltip overflow on mobile",
                env: "Staging",
                branch: "fix/chart-mobile",
                hash: "e412b90",
                time: "1h ago",
                status: "success",
              },
              {
                commit: "perf(db): add composite index for order query",
                env: "Production",
                branch: "main",
                hash: "a092ff1",
                time: "4h ago",
                status: "success",
              },
            ].map((dep, i) => (
              <div key={i} className="flex items-center justify-between py-3.5 text-xs">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  <div>
                    <div className="font-medium text-white">{dep.commit}</div>
                    <div className="mt-0.5 flex items-center gap-2 text-[11px] text-muted-foreground">
                      <span className="font-mono text-purple-300">{dep.hash}</span>
                      <span>•</span>
                      <span>{dep.branch}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      dep.env === "Production"
                        ? "border border-purple-500/20 bg-purple-500/15 text-purple-300"
                        : "border border-cyan-500/20 bg-cyan-500/15 text-cyan-300"
                    }`}
                  >
                    {dep.env}
                  </span>
                  <span className="whitespace-nowrap text-[11px] text-muted-foreground">
                    {dep.time}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
