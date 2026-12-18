import { Badge } from "@/components/ui/badge";
import { DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { initialsOf } from "@/lib/utils";
import type { Session } from "@/types/session";

/** Avatar, name, email and job badges at the top of the account dialog. */
export function AccountHeader({ session }: { session: Session }) {
  const employee = session.employee;
  const displayName = employee?.fullName ?? session.email;

  return (
    <div className="flex items-center gap-4 border-b border-border bg-muted/40 px-6 py-5 pr-12">
      <div
        aria-hidden
        className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary text-lg font-bold text-primary-foreground shadow-sm"
      >
        {initialsOf(displayName)}
      </div>
      <div className="min-w-0 space-y-1">
        <DialogTitle className="truncate text-base">{displayName}</DialogTitle>
        <DialogDescription className="truncate">{session.email}</DialogDescription>
        {employee && (
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {employee.position && <Badge tone="primary">{employee.position.name}</Badge>}
            <Badge>{employee.department.name}</Badge>
          </div>
        )}
      </div>
    </div>
  );
}
