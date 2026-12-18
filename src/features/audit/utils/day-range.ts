import type { AuditDayRange } from "../types";

/** Vietnam has no daylight saving, so a fixed offset turns a calendar day into exact instants. */
const VN_OFFSET = "+07:00";

/** Whole Vietnam days as the API's inclusive `from` / `to` instants. */
export function toAuditInstants({ from, to }: AuditDayRange): { from?: string; to?: string } {
  return {
    from: from ? `${from}T00:00:00.000${VN_OFFSET}` : undefined,
    to: to ? `${to}T23:59:59.999${VN_OFFSET}` : undefined,
  };
}
