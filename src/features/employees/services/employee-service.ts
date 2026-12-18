import "server-only";

import { apiFetch } from "@/lib/api/api-client";
import { paginatedSchema } from "@/types/api";
import { employeeOptionSchema, type EmployeeOption } from "../types";

const PICKER_LIMIT = 20;

export const EmployeeService = {
  /** Employees without a login yet, for the "create account" picker. */
  async searchWithoutAccount(search: string): Promise<EmployeeOption[]> {
    const res = await apiFetch("/employees", {
      query: { search, hasAccount: false, limit: PICKER_LIMIT, sort: "employeeCode:asc" },
    });
    return paginatedSchema(employeeOptionSchema).parse(res).data;
  },
};
