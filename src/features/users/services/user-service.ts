import "server-only";

import { AuditService } from "@/features/audit/services/audit-service";
import type { AuditEntry } from "@/features/audit/types";
import { toAuditInstants } from "@/features/audit/utils/day-range";
import { ApiError, apiFetch } from "@/lib/api/api-client";
import { dataSchema, paginatedSchema, type ListQuery, type Paginated } from "@/types/api";
import {
  HISTORY_FILTER_ACTION,
  roleAssignmentSchema,
  SCOPE_ANCHOR,
  temporaryPasswordSchema,
  userGrantsSchema,
  userSchema,
  userSessionSchema,
  type AssignRoleData,
  type CreateUserData,
  type HistoryQuery,
  type RoleAssignment,
  type UpdateUserData,
  type User,
  type UserGrants,
  type UserSession,
} from "../types";

const NOT_FOUND = 404;

const userPath = (id: string, sub = "") => `/users/${encodeURIComponent(id)}${sub}`;

export const UserService = {
  async getAll(query: ListQuery): Promise<Paginated<User>> {
    return paginatedSchema(userSchema).parse(await apiFetch("/users", { query }));
  },

  async getById(id: string): Promise<User | null> {
    try {
      return dataSchema(userSchema).parse(await apiFetch(userPath(id))).data;
    } catch (error) {
      if (error instanceof ApiError && error.status === NOT_FOUND) return null;
      throw error;
    }
  },

  /** Creates the account; the temporary password is returned once and never stored by us. */
  async create(data: CreateUserData): Promise<{ id: string; temporaryPassword: string }> {
    const res = dataSchema(userSchema)
      .extend(temporaryPasswordSchema.shape)
      .parse(await apiFetch("/users", { method: "POST", body: data }));
    return { id: res.data.id, temporaryPassword: res.temporaryPassword };
  },

  /** `revision` from the last read; a mismatch is a 409 (someone else saved first). */
  async update(id: string, revision: number, data: UpdateUserData): Promise<void> {
    await apiFetch(userPath(id), { method: "PATCH", body: { revision, ...data } });
  },

  async lock(id: string): Promise<void> {
    await apiFetch(userPath(id, "/lock"), { method: "POST" });
  },

  async unlock(id: string): Promise<void> {
    await apiFetch(userPath(id, "/unlock"), { method: "POST" });
  },

  async resetPassword(id: string): Promise<string> {
    const res = await apiFetch(userPath(id, "/reset-password"), { method: "POST" });
    return dataSchema(temporaryPasswordSchema).parse(res).data.temporaryPassword;
  },

  async getAssignments(id: string): Promise<RoleAssignment[]> {
    const res = await apiFetch(userPath(id, "/role-assignments"), {
      query: { includeRevoked: true },
    });
    return dataSchema(roleAssignmentSchema.array()).parse(res).data;
  },

  async assignRole(id: string, data: AssignRoleData): Promise<void> {
    const anchorKey = SCOPE_ANCHOR[data.scopeType];
    const body = {
      roleId: data.roleId,
      scopeType: data.scopeType,
      ...(anchorKey && { [anchorKey]: data.anchorId }),
      validFrom: data.validFrom,
      validTo: data.validTo,
      note: data.note,
    };
    await apiFetch(userPath(id, "/role-assignments"), { method: "POST", body });
  },

  async revokeAssignment(id: string, assignmentId: string): Promise<void> {
    await apiFetch(userPath(id, `/role-assignments/${encodeURIComponent(assignmentId)}`), {
      method: "DELETE",
    });
  },

  async getSessions(id: string): Promise<UserSession[]> {
    return dataSchema(userSessionSchema.array()).parse(await apiFetch(userPath(id, "/sessions")))
      .data;
  },

  async revokeSession(id: string, sessionId: string): Promise<void> {
    await apiFetch(userPath(id, `/sessions/${encodeURIComponent(sessionId)}`), {
      method: "DELETE",
    });
  },

  async getGrants(id: string): Promise<UserGrants> {
    return dataSchema(userGrantsSchema).parse(await apiFetch(userPath(id, "/grants"))).data;
  },

  /** Account events, newest first (role assignments and sign-ins are logged on the user too). */
  getHistory(
    id: string,
    { filter, page, limit, ...days }: HistoryQuery,
  ): Promise<Paginated<AuditEntry>> {
    return AuditService.list({
      entity: "User",
      entityId: id,
      action: HISTORY_FILTER_ACTION[filter],
      page,
      limit,
      ...toAuditInstants(days),
    });
  },
};
