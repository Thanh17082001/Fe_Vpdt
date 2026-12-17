import { ROUTES } from "@/lib/constants/routes";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Eye, DollarSign, Mail, FileEdit } from "lucide-react";
import { type ExampleItem } from "../types";
import { formatNumber, formatCurrency } from "@/lib/utils";

export function ExampleDetail({ item }: { item: ExampleItem }) {
  if (!item) {
    notFound();
  }

  const getStatusBadge = (status: ExampleItem["status"]) => {
    switch (status) {
      case "published":
        return (
          <span className="inline-flex items-center rounded-md border border-transparent bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold capitalize tracking-wide text-emerald-600 dark:text-emerald-400">
            <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Published
          </span>
        );
      case "draft":
        return (
          <span className="inline-flex items-center rounded-md border border-transparent bg-amber-500/15 px-2.5 py-0.5 text-xs font-semibold capitalize tracking-wide text-amber-600 dark:text-amber-400">
            <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-amber-500" />
            Draft
          </span>
        );
      case "archived":
        return (
          <span className="inline-flex items-center rounded-md border border-border bg-muted/60 px-2.5 py-0.5 text-xs font-medium capitalize tracking-wide text-muted-foreground">
            <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-muted-foreground" />
            Archived
          </span>
        );
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      {/* Top action bar */}
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <Link
            href={ROUTES.DASHBOARD.EXAMPLES.INDEX}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-input bg-background text-muted-foreground transition-all hover:bg-muted hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-medium text-muted-foreground">
                #{item.id}
              </span>
              {getStatusBadge(item.status)}
              <span className="inline-flex items-center rounded-md border border-border bg-background px-2 py-0.5 text-[11px] font-medium text-foreground">
                {item.category}
              </span>
            </div>
            <h1 className="mt-1 text-xl font-bold capitalize tracking-tight text-foreground">
              {item.title}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href={ROUTES.DASHBOARD.EXAMPLES.EDIT(item.id)}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary px-4 text-xs font-semibold text-primary-foreground shadow-sm shadow-primary/20 transition-all hover:opacity-90"
          >
            <FileEdit className="h-3.5 w-3.5" />
            <span>Edit Post</span>
          </Link>
        </div>
      </div>

      {/* Main Grid: Details & Side Metadata */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {/* Left: Content body & description */}
        <div className="space-y-6 md:col-span-2">
          <div className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-xs">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-foreground text-muted-foreground">
              Content Overview
            </h2>
            <div className="whitespace-pre-line rounded-xl border border-border/50 bg-muted/20 p-4 text-sm leading-relaxed text-foreground">
              {item.body}
            </div>

            {/* Metrics Row */}
            <div className="grid grid-cols-2 gap-4 border-t border-border pt-4 sm:grid-cols-3">
              <div className="space-y-1">
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Eye className="h-3.5 w-3.5" /> Total Views
                </span>
                <p className="font-mono text-lg font-bold text-foreground" suppressHydrationWarning>
                  {formatNumber(item.views)}
                </p>
              </div>

              <div className="space-y-1">
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <DollarSign className="h-3.5 w-3.5" /> Revenue
                </span>
                <p className="font-mono text-lg font-bold text-foreground" suppressHydrationWarning>
                  {formatCurrency(item.amount)}
                </p>
              </div>

              <div className="space-y-1">
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Calendar className="h-3.5 w-3.5" /> Published Date
                </span>
                <p className="pt-1 text-xs font-medium text-foreground">{item.createdAt}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Author & Meta Card */}
        <div className="space-y-6">
          <div className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-xs">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Author Metadata
            </h2>

            <div className="flex items-center gap-3">
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-bold ${item.author.avatarBg}`}
              >
                {item.author.avatarText}
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-semibold text-foreground">{item.author.name}</span>
                <span className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                  <Mail className="h-3 w-3" />
                  {item.author.email}
                </span>
              </div>
            </div>

            <div className="space-y-2 border-t border-border pt-3 text-xs">
              <div className="flex justify-between py-1">
                <span className="text-muted-foreground">User ID:</span>
                <span className="font-mono font-medium text-foreground">#{item.userId}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-muted-foreground">Category:</span>
                <span className="font-medium text-foreground">{item.category}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
