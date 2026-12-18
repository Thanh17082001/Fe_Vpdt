import { LOCKED_ROLE_CODE, type Role, type RoleFormData, type RoleUpdateData } from "../types";

type PatchableRole = Pick<Role, "code" | "name" | "description" | "status" | "isSystem">;
type EditedInfo = Pick<RoleFormData, "name" | "description" | "status">;

/** Built-in roles (ADMIN included) keep their status: the API rejects any change. */
export function isRoleStatusLocked(role: Pick<Role, "code" | "isSystem">): boolean {
  return role.isSystem || role.code === LOCKED_ROLE_CODE;
}

/**
 * Only the fields that differ from the saved role, as the API asks. An emptied description is
 * sent as `null` so it is cleared rather than kept.
 */
export function buildRolePatch(role: PatchableRole, edited: EditedInfo): RoleUpdateData {
  const patch: RoleUpdateData = {};
  if (edited.name !== role.name) patch.name = edited.name;
  const description = edited.description || null;
  if (description !== (role.description || null)) patch.description = description;
  if (!isRoleStatusLocked(role) && edited.status !== role.status) patch.status = edited.status;
  return patch;
}

export function isEmptyPatch(patch: RoleUpdateData): boolean {
  return Object.keys(patch).length === 0;
}

/** Deactivating takes the role's permissions away from its holders at once. */
export function deactivatesHolders(
  role: Pick<Role, "holderCount">,
  patch: RoleUpdateData,
): boolean {
  return patch.status === "INACTIVE" && role.holderCount > 0;
}
