import { z } from "zod";
import { ROUTES } from "@/lib/constants/routes";
import type { AuditEntry } from "../types";

/**
 * What a create or delete row says about its record (updates carry only the changed fields).
 * Every field may be `null` in a snapshot (e.g. a company without an email).
 */
const namedRecordSchema = z.object({
  name: z.string().nullish(),
  code: z.string().nullish(),
  email: z.string().nullish(),
  employee: z.object({ fullName: z.string() }).nullish(),
});

export type AuditSubject = { name?: string; code?: string; href?: string };

type SubjectEntry = Pick<
  AuditEntry,
  "action" | "entity" | "entityId" | "entityLabel" | "before" | "after" | "actor"
>;

const DELETE_SUFFIX = ".delete";

/** Detail page of the record, when the screen exists and the record was not deleted. */
function subjectHref({ entity, entityId, action }: SubjectEntry): string | undefined {
  if (action.endsWith(DELETE_SUFFIX)) return undefined;
  if (entity === "User") return ROUTES.ADMIN.USERS.DETAILS(entityId);
  if (entity === "Role") return ROUTES.ADMIN.ROLES.DETAILS(entityId);
  return undefined;
}

/**
 * The record an event touched. The API's `entityLabel` (name when the row was written, code
 * included) comes first; rows without one fall back to the created or deleted snapshot, or for an
 * account's own events (sign-in, password change) to the actor's name.
 */
export function auditSubject(entry: SubjectEntry): AuditSubject {
  const href = subjectHref(entry);
  if (entry.entityLabel) return { name: entry.entityLabel, href };
  const parsed = namedRecordSchema.safeParse(entry.after ?? entry.before);
  const record = parsed.success ? parsed.data : {};
  const isOwnAccount = entry.entity === "User" && entry.actor?.id === entry.entityId;
  const ownName = isOwnAccount
    ? (entry.actor?.employee?.fullName ?? entry.actor?.email)
    : undefined;
  return {
    name: record.name ?? record.employee?.fullName ?? record.email ?? ownName,
    code: record.code ?? undefined,
    href,
  };
}
