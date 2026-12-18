import type { LucideIcon } from "lucide-react";
import { cn, formatDateTime, formatTime } from "@/lib/utils";
import { type AuditEntry } from "../types";
import { groupAuditByDay } from "../utils/group-by-day";
import { AuditActor } from "./audit-actor";

export type AuditTone = "primary" | "success" | "warning" | "danger" | "neutral";

/** How one module shows its own events: icon, title and optional detail under it. */
export type AuditEntryView = {
  title: string;
  icon: LucideIcon;
  tone: AuditTone;
  detail?: React.ReactNode;
};

const TONE_CLASS: Record<AuditTone, string> = {
  primary: "bg-primary/15 text-primary",
  success: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
  warning: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
  danger: "bg-rose-500/15 text-rose-700 dark:text-rose-400",
  neutral: "bg-muted text-muted-foreground",
};

type AuditTimelineProps = {
  entries: AuditEntry[];
  describe: (entry: AuditEntry) => AuditEntryView;
};

/** Events newest first, grouped by day: what happened, who did it, when. */
export function AuditTimeline({ entries, describe }: AuditTimelineProps) {
  const days = groupAuditByDay(entries, new Date());
  return (
    <div className="space-y-5">
      {days.map((day) => (
        <section key={day.key} aria-label={day.label}>
          {/* "Hôm nay" depends on the clock, which may tick past midnight between server and client. */}
          <h3
            className="mb-3 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground"
            suppressHydrationWarning
          >
            {day.label}
          </h3>
          <ol className="relative space-y-4 before:absolute before:bottom-4 before:left-4 before:top-4 before:w-px before:bg-border">
            {day.entries.map((entry) => (
              <AuditTimelineItem key={entry.id} entry={entry} view={describe(entry)} />
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}

function AuditTimelineItem({ entry, view }: { entry: AuditEntry; view: AuditEntryView }) {
  const Icon = view.icon;
  return (
    <li className="relative flex gap-3">
      <span
        className={cn(
          "relative flex size-8 shrink-0 items-center justify-center rounded-full ring-4 ring-card",
          TONE_CLASS[view.tone],
        )}
      >
        <Icon className="size-4" aria-hidden />
      </span>
      <div className="min-w-0 flex-1 space-y-1.5 pt-1">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
          <p className="text-sm font-medium">{view.title}</p>
          <time
            dateTime={entry.createdAt}
            title={formatDateTime(entry.createdAt)}
            className="font-mono text-[11px] text-muted-foreground"
          >
            {formatTime(entry.createdAt)}
          </time>
        </div>
        {view.detail}
        <AuditActor entry={entry} />
      </div>
    </li>
  );
}
