import { isOrderedRange, type AuditLogQuery } from "../types";
import {
  actionFitsEntity,
  auditFilterFieldsSchema,
  DEFAULT_SYSTEM_AUDIT_LIMIT,
  SYSTEM_AUDIT_PAGE_SIZES,
  type AuditFilter,
  type SystemAuditQuery,
} from "../types/system";
import { toAuditInstants } from "./day-range";

type SearchParams = Record<string, string | string[] | undefined>;

const FIELDS = auditFilterFieldsSchema.shape;

/**
 * Reads the log's filters from the URL. A value the screen could not have produced (unknown
 * type, action of another type, reversed days) is dropped rather than sent, so a hand-edited
 * link shows a wider list instead of an error page.
 */
export function toSystemAuditQuery(params: SearchParams): SystemAuditQuery {
  const pick = (key: string) => {
    const value = params[key];
    return typeof value === "string" && value.trim() ? value.trim() : undefined;
  };
  const entity = FIELDS.entity.safeParse(pick("entity")).data;
  const action = FIELDS.action.safeParse(pick("action")).data;
  const days = {
    from: FIELDS.from.safeParse(pick("from")).data,
    to: FIELDS.to.safeParse(pick("to")).data,
  };
  const page = Number(pick("page"));
  const limit = Number(pick("limit"));

  return {
    page: Number.isInteger(page) && page > 0 ? page : 1,
    limit: SYSTEM_AUDIT_PAGE_SIZES.includes(limit) ? limit : DEFAULT_SYSTEM_AUDIT_LIMIT,
    entity,
    action: action && (!entity || actionFitsEntity(action, entity)) ? action : undefined,
    actorId: FIELDS.actorId.safeParse(pick("actorId")).data,
    companyId: FIELDS.companyId.safeParse(pick("companyId")).data,
    search: FIELDS.search.safeParse(pick("search")).data,
    ...(isOrderedRange(days) ? days : {}),
  };
}

/** The API query for the log's filters: whole Vietnam days become exact instants. */
export function toAuditFilterQuery({ from, to, ...filter }: AuditFilter) {
  return { ...filter, ...toAuditInstants({ from, to }) };
}

export function toAuditLogQuery({ page, limit, ...filter }: SystemAuditQuery): AuditLogQuery {
  return { page, limit, ...toAuditFilterQuery(filter) };
}

/** The filters alone, e.g. to export exactly what the list shows (the export takes no paging). */
export function auditFilterOf({ page, limit, ...filter }: SystemAuditQuery): AuditFilter {
  return filter;
}

/** True when any filter narrows the list, so the empty state can say "no match" vs "nothing". */
export function hasAuditFilter(query: SystemAuditQuery): boolean {
  return Object.values(auditFilterOf(query)).some((value) => value !== undefined);
}
