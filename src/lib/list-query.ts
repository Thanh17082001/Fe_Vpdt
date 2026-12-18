import type { ListQuery } from "@/types/api";

type SearchParams = Record<string, string | string[] | undefined>;

const DEFAULT_LIMIT = 15;
const ALLOWED_LIMITS = new Set([10, 15, 50, 100]);
const SORT_PATTERN = /^[A-Za-z]+:(asc|desc)$/;

/**
 * Turns a list page's URL search params into the API list query. Unknown values are dropped
 * rather than forwarded, so a hand-edited URL cannot produce a 400 page.
 */
export function toListQuery(params: SearchParams, filterKeys: readonly string[] = []): ListQuery {
  const pick = (key: string) => {
    const value = params[key];
    return typeof value === "string" && value.trim() ? value.trim() : undefined;
  };
  const page = Number(pick("page"));
  const limit = Number(pick("limit"));
  const sort = pick("sort");
  return {
    page: Number.isInteger(page) && page > 0 ? page : 1,
    limit: ALLOWED_LIMITS.has(limit) ? limit : DEFAULT_LIMIT,
    search: pick("search"),
    sort: sort && SORT_PATTERN.test(sort) ? sort : undefined,
    ...Object.fromEntries(filterKeys.map((key) => [key, pick(key)])),
  };
}
