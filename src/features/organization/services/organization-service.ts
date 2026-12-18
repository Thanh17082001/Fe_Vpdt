import "server-only";

import type { z } from "zod";
import { apiFetch } from "@/lib/api/api-client";
import { paginatedSchema } from "@/types/api";
import { branchSchema, companySchema, departmentSchema } from "../types";

/** The org chart is small (tens of units), so pickers load it in one page. */
const ALL = { limit: 100, sort: "code:asc" } as const;

async function listAll<T extends z.ZodType>(path: string, item: T): Promise<z.infer<T>[]> {
  const res = await apiFetch<unknown>(path, { query: ALL });
  return paginatedSchema(item).parse(res).data;
}

export const OrganizationService = {
  getCompanies: () => listAll("/companies", companySchema),
  getBranches: () => listAll("/branches", branchSchema),
  getDepartments: () => listAll("/departments", departmentSchema),
};
