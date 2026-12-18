import { Bot } from "lucide-react";
import { initialsOf } from "@/lib/utils";
import { SYSTEM_ACTOR, type AuditEntry } from "../types";

/** Small avatar and name of whoever caused the event, plus the IP when the API logged one. */
export function AuditActor({ entry }: { entry: Pick<AuditEntry, "actor" | "ip"> }) {
  const name = entry.actor?.employee?.fullName ?? entry.actor?.email ?? SYSTEM_ACTOR;
  return (
    <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-muted-foreground">
      <span
        className="inline-flex size-5 items-center justify-center rounded-full bg-muted text-[9px] font-semibold text-foreground"
        aria-hidden
      >
        {entry.actor ? initialsOf(name) : <Bot className="size-3" />}
      </span>
      <span className="font-medium text-foreground/80">{name}</span>
      {entry.ip && (
        <>
          <span aria-hidden>·</span>
          <span>
            IP <span className="font-mono">{entry.ip}</span>
          </span>
        </>
      )}
    </div>
  );
}
