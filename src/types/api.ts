import { z } from "zod";

/** `{ page, limit, total, total_pages }`: the back end's pagination block. */
export const paginationSchema = z.object({
  page: z.number(),
  limit: z.number(),
  total: z.number(),
  total_pages: z.number(),
});

/** Optimistic-lock version sent back on update; a mismatch is a 409 "stale revision". */
export const revisionSchema = z.number().int().min(1);

/** List response `{ data: T[], pagination }`. */
export function paginatedSchema<T extends z.ZodType>(item: T) {
  return z.object({ data: z.array(item), pagination: paginationSchema });
}

/** Single-record response `{ data: T }`. */
export function dataSchema<T extends z.ZodType>(item: T) {
  return z.object({ data: item });
}

export type Paginated<T> = { data: T[]; pagination: z.infer<typeof paginationSchema> };

/** Query every list endpoint accepts, plus module-specific filters. */
export type ListQuery = {
  page?: number;
  limit?: number;
  search?: string;
  sort?: string;
} & Record<string, string | number | undefined>;
