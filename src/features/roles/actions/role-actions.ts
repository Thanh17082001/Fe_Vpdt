"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { invalidInput } from "@/lib/action-result";
import { isConflict, toUserMessage } from "@/lib/api/api-client";
import { auditPageSchema, type AuditEntry } from "@/features/audit/types";
import {
  currentUserCan,
  currentUserCanSeeAudit,
  PERMISSION_DENIED_MESSAGE,
} from "@/lib/auth/session";
import { PERMISSIONS } from "@/lib/constants/permissions";
import { ROUTES } from "@/lib/constants/routes";
import type { ActionResult } from "@/types/action";
import type { Paginated } from "@/types/api";
import { RoleService } from "../services/role-service";
import { roleCloneSchema, roleFormSchema, roleUpdateSchema } from "../types";
import { isEmptyPatch } from "../utils/role-patch";

const idSchema = z.string().min(1);

function revalidateRoles(id?: string) {
  revalidatePath(ROUTES.ADMIN.ROLES.INDEX);
  if (id) revalidatePath(ROUTES.ADMIN.ROLES.DETAILS(id));
}

export async function createRoleAction(input: unknown): Promise<ActionResult<{ id: string }>> {
  if (!(await currentUserCan(PERMISSIONS.Role.Create))) {
    return { success: false, message: PERMISSION_DENIED_MESSAGE };
  }
  const parsed = roleFormSchema.safeParse(input);
  if (!parsed.success) return invalidInput(parsed.error);
  try {
    const role = await RoleService.create(parsed.data);
    revalidateRoles();
    return { success: true, message: "Đã tạo vai trò", data: { id: role.id } };
  } catch (error) {
    return { success: false, message: toUserMessage(error, "Không tạo được vai trò.") };
  }
}

/**
 * Saves the edited info fields and, when they changed, the permissions. An empty `patch` skips
 * the PATCH; `permissionKeys: null` means the permission set is untouched (or locked).
 */
export async function updateRoleAction(
  id: string,
  patch: unknown,
  permissionKeys: string[] | null,
): Promise<ActionResult> {
  if (!(await currentUserCan(PERMISSIONS.Role.Update))) {
    return { success: false, message: PERMISSION_DENIED_MESSAGE };
  }
  const parsedId = idSchema.safeParse(id);
  const parsed = roleUpdateSchema.safeParse(patch);
  const parsedKeys = z.array(z.string()).nullable().safeParse(permissionKeys);
  if (!parsedId.success || !parsedKeys.success) return invalidInput();
  if (!parsed.success) return invalidInput(parsed.error);
  try {
    if (!isEmptyPatch(parsed.data)) await RoleService.update(parsedId.data, parsed.data);
    if (parsedKeys.data) await RoleService.setPermissions(parsedId.data, parsedKeys.data);
    revalidateRoles(parsedId.data);
    return { success: true, message: "Đã lưu vai trò" };
  } catch (error) {
    return { success: false, message: toUserMessage(error, "Không lưu được vai trò.") };
  }
}

export async function cloneRoleAction(
  id: string,
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  if (!(await currentUserCan(PERMISSIONS.Role.Create))) {
    return { success: false, message: PERMISSION_DENIED_MESSAGE };
  }
  const parsedId = idSchema.safeParse(id);
  const parsed = roleCloneSchema.safeParse(input);
  if (!parsedId.success) return invalidInput();
  if (!parsed.success) return invalidInput(parsed.error);
  try {
    const role = await RoleService.clone(parsedId.data, parsed.data);
    revalidateRoles();
    return { success: true, message: "Đã nhân bản vai trò", data: { id: role.id } };
  } catch (error) {
    return { success: false, message: toUserMessage(error, "Không nhân bản được vai trò.") };
  }
}

/** One page of the role timeline, for page navigation on the history tab. */
export async function loadRoleHistoryAction(
  id: unknown,
  page: unknown,
): Promise<ActionResult<Paginated<AuditEntry>>> {
  if (!(await currentUserCan(PERMISSIONS.Role.View)) || !(await currentUserCanSeeAudit())) {
    return { success: false, message: PERMISSION_DENIED_MESSAGE };
  }
  const parsedId = idSchema.safeParse(id);
  const parsedPage = auditPageSchema.safeParse(page);
  if (!parsedId.success || !parsedPage.success) return invalidInput();
  try {
    return { success: true, data: await RoleService.getHistory(parsedId.data, parsedPage.data) };
  } catch (error) {
    return { success: false, message: toUserMessage(error, "Không tải được lịch sử vai trò.") };
  }
}

export async function deleteRoleAction(id: string): Promise<ActionResult> {
  if (!(await currentUserCan(PERMISSIONS.Role.Delete))) {
    return { success: false, message: PERMISSION_DENIED_MESSAGE };
  }
  const parsedId = idSchema.safeParse(id);
  if (!parsedId.success) return invalidInput();
  try {
    await RoleService.delete(parsedId.data);
    revalidateRoles(parsedId.data);
    return { success: true, message: "Đã xoá vai trò" };
  } catch (error) {
    // 409: someone was given the role meanwhile; refresh so the holder count is current.
    if (isConflict(error)) revalidateRoles(parsedId.data);
    return { success: false, message: toUserMessage(error, "Không xoá được vai trò.") };
  }
}
