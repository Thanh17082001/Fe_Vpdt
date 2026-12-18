import "server-only";

import { AuditService } from "@/features/audit/services/audit-service";
import type { AuditEntry, AuditPage } from "@/features/audit/types";
import { ApiError, apiFetch } from "@/lib/api/api-client";
import { dataSchema, paginatedSchema, type ListQuery, type Paginated } from "@/types/api";
import {
  permissionGroupSchema,
  roleDetailSchema,
  roleSchema,
  type PermissionGroup,
  type Role,
  type RoleCloneData,
  type RoleDetail,
  type RoleFormData,
  type RoleUpdateData,
} from "../types";

const NOT_FOUND = 404;

export const RoleService = {
  async getAll(query: ListQuery): Promise<Paginated<Role>> {
    return paginatedSchema(roleSchema).parse(await apiFetch("/roles", { query }));
  },

  async getById(id: string): Promise<RoleDetail | null> {
    try {
      return dataSchema(roleDetailSchema).parse(await apiFetch(`/roles/${encodeURIComponent(id)}`))
        .data;
    } catch (error) {
      if (error instanceof ApiError && error.status === NOT_FOUND) return null;
      throw error;
    }
  },

  async getCatalog(): Promise<PermissionGroup[]> {
    return dataSchema(permissionGroupSchema.array()).parse(await apiFetch("/permissions")).data;
  },

  async create(data: RoleFormData): Promise<RoleDetail> {
    const body = {
      code: data.code,
      name: data.name,
      description: data.description || undefined,
      companyId: data.companyId || undefined,
      permissionKeys: data.permissionKeys,
    };
    return dataSchema(roleDetailSchema).parse(await apiFetch("/roles", { method: "POST", body }))
      .data;
  },

  async update(id: string, patch: RoleUpdateData): Promise<void> {
    await apiFetch(`/roles/${encodeURIComponent(id)}`, { method: "PATCH", body: patch });
  },

  async setPermissions(id: string, permissionKeys: string[]): Promise<void> {
    await apiFetch(`/roles/${encodeURIComponent(id)}/permissions`, {
      method: "PUT",
      body: { permissionKeys },
    });
  },

  async clone(id: string, data: RoleCloneData): Promise<RoleDetail> {
    const body = { code: data.code, name: data.name, companyId: data.companyId || undefined };
    return dataSchema(roleDetailSchema).parse(
      await apiFetch(`/roles/${encodeURIComponent(id)}/clone`, { method: "POST", body }),
    ).data;
  },

  async delete(id: string): Promise<void> {
    await apiFetch(`/roles/${encodeURIComponent(id)}`, { method: "DELETE" });
  },

  /** Info and permission changes of the role, newest first. */
  getHistory(id: string, page: AuditPage): Promise<Paginated<AuditEntry>> {
    return AuditService.list({ entity: "Role", entityId: id, ...page });
  },
};
