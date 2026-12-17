import { Zap, Users, Rocket, Activity, TrendingUp } from "lucide-react";

interface StatItem {
  label: string;
  value: string;
  change: string;
  icon: React.ComponentType<{ className?: string }>;
}

const defaultStats: StatItem[] = [
  { label: "MRR", value: "$48.2K", change: "+12.4%", icon: Zap },
  { label: "Active Users", value: "12,847", change: "+8.2%", icon: Users },
  { label: "Deployments", value: "342", change: "+24.1%", icon: Rocket },
  { label: "Uptime", value: "99.98%", change: "+0.02%", icon: Activity },
];

export function HeroBanner({
  userName = "Aigars",
  stats = defaultStats,
}: {
  userName?: string;
  stats?: StatItem[];
}) {
  return (
    <div className="hero-banner-gradient relative overflow-hidden rounded-2xl p-6 text-white shadow-xl transition-all duration-300 sm:p-8">
      {/* Subtle Dot Texture Overlay chuẩn FLUX */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(#fff_1px,transparent_1px)] opacity-10 [background-size:16px_16px]" />

      <div className="relative z-10">
        {/* Header Greeting */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Good morning, {userName}
          </h1>
          <p className="mt-1 text-sm text-white/80">
            Here&apos;s what&apos;s happening with your product today.
          </p>
        </div>

        {/* 4 Glassmorphism Stat Cards */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          {stats.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="rounded-xl bg-white/10 p-3.5 backdrop-blur-sm transition-all hover:bg-white/15 sm:p-4"
              >
                <div className="flex items-center gap-2 text-xs font-medium text-white/70">
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </div>
                <p className="mt-2 text-xl font-bold text-white sm:text-2xl">{item.value}</p>
                <div className="mt-1 flex items-center gap-1 text-xs text-white/90">
                  <TrendingUp className="h-3.5 w-3.5 text-white/90" />
                  <span className="font-medium">{item.change}</span>
                  <span className="text-white/60">vs last month</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
