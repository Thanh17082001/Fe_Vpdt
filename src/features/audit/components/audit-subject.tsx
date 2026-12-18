import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import type { AuditEntry } from "../types";
import { auditEntityLabel } from "../types/system";
import { auditSubject } from "../utils/subject";

type AuditSubjectLineProps = {
  entry: AuditEntry;
  /** Company the row is filed under, when the viewer can read company names. */
  companyName?: string;
};

/** "Tài khoản · Nguyễn Văn An · Công ty A": which record the event touched, linked when possible. */
export function AuditSubjectLine({ entry, companyName }: AuditSubjectLineProps) {
  const subject = auditSubject(entry);
  const label = auditEntityLabel(entry.entity);
  const name = subject.name ?? (subject.href ? "Xem chi tiết" : undefined);
  // A company's own rows are filed under itself: repeating its name adds nothing.
  const company = entry.entity === "Company" ? undefined : companyName;

  return (
    <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-muted-foreground">
      <Badge className="rounded-md">{label}</Badge>
      {name &&
        (subject.href ? (
          <Link
            href={subject.href}
            className="rounded font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {name}
          </Link>
        ) : (
          <span className="font-medium text-foreground">{name}</span>
        ))}
      {subject.code && <span className="font-mono text-[11px]">{subject.code}</span>}
      {company && (
        <>
          {(name || subject.code) && <span aria-hidden>·</span>}
          <span>{company}</span>
        </>
      )}
    </p>
  );
}
