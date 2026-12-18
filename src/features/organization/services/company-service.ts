import "server-only";

import { ApiError, apiFetch } from "@/lib/api/api-client";
import { dataSchema, paginatedSchema, type ListQuery, type Paginated } from "@/types/api";
import {
  companyRecordSchema,
  type CompanyCreateData,
  type CompanyRecord,
  type CompanyUpdateData,
} from "../types/company";

const NOT_FOUND = 404;
const companyPath = (id: string) => `/companies/${encodeURIComponent(id)}`;

/** Optional fields go out as `null` when empty: the API then clears the stored value. */
function toBody(data: Omit<CompanyUpdateData, "status">) {
  return {
    name: data.name,
    shortName: data.shortName || null,
    taxCode: data.taxCode || null,
    address: data.address || null,
    phone: data.phone || null,
    email: data.email || null,
    representative: data.representative || null,
  };
}

export const CompanyService = {
  async getAll(query: ListQuery): Promise<Paginated<CompanyRecord>> {
    return paginatedSchema(companyRecordSchema).parse(await apiFetch("/companies", { query }));
  },

  async getById(id: string): Promise<CompanyRecord | null> {
    try {
      return dataSchema(companyRecordSchema).parse(await apiFetch(companyPath(id))).data;
    } catch (error) {
      if (error instanceof ApiError && error.status === NOT_FOUND) return null;
      throw error;
    }
  },

  async create(data: CompanyCreateData): Promise<void> {
    await apiFetch("/companies", { method: "POST", body: { code: data.code, ...toBody(data) } });
  },

  async update(id: string, revision: number, data: CompanyUpdateData): Promise<void> {
    await apiFetch(companyPath(id), {
      method: "PATCH",
      body: { ...toBody(data), status: data.status, revision },
    });
  },

  async delete(id: string): Promise<void> {
    await apiFetch(companyPath(id), { method: "DELETE" });
  },
};
