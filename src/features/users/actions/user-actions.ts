"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import type { AuditEntry } from "@/features/audit/types";
import { invalidInput } from "@/lib/action-result";
import { isConflict, isStaleRevision, toActionFailure, toUserMessage } from "@/lib/api/api-client";
import {
  currentUserCan,
  currentUserCanSeeAudit,
  PERMISSION_DENIED_MESSAGE,
} from "@/lib/auth/session";
import { PERMISSIONS, type PermissionKey } from "@/lib/constants/permissions";
import { ROUTES } from "@/lib/constants/routes";
import { EmployeeService } from "@/features/employees/services/employee-service";
import type { EmployeeOption } from "@/features/employees/types";
import type { ActionResult } from "@/types/action";
import { revisionSchema, type Paginated } from "@/types/api";
import { UserService } from "../services/user-service";
import {
  assignRoleSchema,
  createUserSchema,
  historyQuerySchema,
  updateUserSchema,
  type User,
} from "../types";

const idSchema = z.string().min(1);
const searchSchema = z.string().trim().max(100);

/**
 * Permission check first, then the task; API errors become the Vietnamese message. Next's own
 * control-flow errors (redirect on an ended session) are re-thrown, not reported as failures.
 */
async function guarded<T>(
  permission: PermissionKey,
  fallback: string,
  task: () => Promise<ActionResult<T>>,
): Promise<ActionResult<T>> {
  if (!(await currentUserCan(permission)))
    return { success: false, message: PERMISSION_DENIED_MESSAGE };
  try {
    return await task();
  } catch (error) {
    unstable_rethrow(error);
    // A 409 means the data changed under the user (e.g. two admins racing to remove the last
    // ADMIN): refresh every account page so the next try starts from the current state.
    if (isConflict(error)) revalidatePath(ROUTES.ADMIN.USERS.INDEX, "layout");
    return { success: false, message: toUserMessage(error, fallback) };
  }
}

function revalidateUser(id?: string) {
  revalidatePath(ROUTES.ADMIN.USERS.INDEX);
  if (id) revalidatePath(ROUTES.ADMIN.USERS.DETAILS(id));
}

export async function searchAccountlessEmployeesAction(
  term: unknown,
): Promise<ActionResult<EmployeeOption[]>> {
  return guarded(PERMISSIONS.User.Create, "Không tải được danh sách nhân sự.", async () => {
    const parsed = searchSchema.safeParse(term);
    if (!parsed.success) return invalidInput();
    return { success: true, data: await EmployeeService.searchWithoutAccount(parsed.data) };
  });
}

export async function createUserAction(
  input: unknown,
): Promise<ActionResult<{ id: string; temporaryPassword: string }>> {
  return guarded(PERMISSIONS.User.Create, "Không tạo được tài khoản.", async () => {
    const parsed = createUserSchema.safeParse(input);
    if (!parsed.success) return invalidInput(parsed.error);
    const created = await UserService.create(parsed.data);
    revalidateUser();
    return { success: true, message: "Đã tạo tài khoản", data: created };
  });
}

/**
 * Saves email and phone. When someone else saved the account first, returns the latest record
 * as `data` so the dialog can reload it and the user can redo the change.
 */
export async function updateUserAction(
  id: unknown,
  revision: unknown,
  input: unknown,
): Promise<ActionResult<{ latest: User | null }>> {
  if (!(await currentUserCan(PERMISSIONS.User.Update))) {
    return { success: false, message: PERMISSION_DENIED_MESSAGE };
  }
  const parsedId = idSchema.safeParse(id);
  const parsedRevision = revisionSchema.safeParse(revision);
  if (!parsedId.success || !parsedRevision.success) return invalidInput();
  const parsed = updateUserSchema.safeParse(input);
  if (!parsed.success) return invalidInput(parsed.error);
  try {
    await UserService.update(parsedId.data, parsedRevision.data, parsed.data);
    revalidateUser(parsedId.data);
    return { success: true, message: "Đã cập nhật tài khoản" };
  } catch (error) {
    unstable_rethrow(error);
    const failure = toActionFailure(error, "Không cập nhật được tài khoản.");
    if (!isStaleRevision(error)) return failure;
    const latest = await UserService.getById(parsedId.data).catch(() => null);
    return { ...failure, data: { latest } };
  }
}

export async function lockUserAction(id: string): Promise<ActionResult> {
  return guarded(PERMISSIONS.User.Lock, "Không khoá được tài khoản.", async () => {
    const parsedId = idSchema.safeParse(id);
    if (!parsedId.success) return invalidInput();
    await UserService.lock(parsedId.data);
    revalidateUser(parsedId.data);
    return { success: true, message: "Đã khoá tài khoản" };
  });
}

export async function unlockUserAction(id: string): Promise<ActionResult> {
  return guarded(PERMISSIONS.User.Lock, "Không mở khoá được tài khoản.", async () => {
    const parsedId = idSchema.safeParse(id);
    if (!parsedId.success) return invalidInput();
    await UserService.unlock(parsedId.data);
    revalidateUser(parsedId.data);
    return { success: true, message: "Đã mở khoá tài khoản" };
  });
}

export async function resetPasswordAction(
  id: string,
): Promise<ActionResult<{ temporaryPassword: string }>> {
  return guarded(PERMISSIONS.User.ResetPassword, "Không đặt lại được mật khẩu.", async () => {
    const parsedId = idSchema.safeParse(id);
    if (!parsedId.success) return invalidInput();
    const temporaryPassword = await UserService.resetPassword(parsedId.data);
    revalidateUser(parsedId.data);
    return { success: true, message: "Đã đặt lại mật khẩu", data: { temporaryPassword } };
  });
}

export async function assignRoleAction(id: string, input: unknown): Promise<ActionResult> {
  return guarded(PERMISSIONS.User.AssignRole, "Không giao được vai trò.", async () => {
    const parsedId = idSchema.safeParse(id);
    const parsed = assignRoleSchema.safeParse(input);
    if (!parsedId.success) return invalidInput();
    if (!parsed.success) return invalidInput(parsed.error);
    await UserService.assignRole(parsedId.data, parsed.data);
    revalidateUser(parsedId.data);
    return { success: true, message: "Đã giao vai trò" };
  });
}

export async function revokeAssignmentAction(
  id: string,
  assignmentId: string,
): Promise<ActionResult> {
  return guarded(PERMISSIONS.User.AssignRole, "Không thu hồi được vai trò.", async () => {
    const parsedId = idSchema.safeParse(id);
    const parsedAssignment = idSchema.safeParse(assignmentId);
    if (!parsedId.success || !parsedAssignment.success) return invalidInput();
    await UserService.revokeAssignment(parsedId.data, parsedAssignment.data);
    revalidateUser(parsedId.data);
    return { success: true, message: "Đã thu hồi vai trò" };
  });
}

export async function revokeSessionAction(id: string, sessionId: string): Promise<ActionResult> {
  return guarded(
    PERMISSIONS.UserSession.Revoke,
    "Không thu hồi được phiên đăng nhập.",
    async () => {
      const parsedId = idSchema.safeParse(id);
      const parsedSession = idSchema.safeParse(sessionId);
      if (!parsedId.success || !parsedSession.success) return invalidInput();
      await UserService.revokeSession(parsedId.data, parsedSession.data);
      revalidateUser(parsedId.data);
      return { success: true, message: "Đã thu hồi phiên đăng nhập" };
    },
  );
}

/** One page of the account timeline, for the filter and pagination on the history tab. */
export async function loadUserHistoryAction(
  id: unknown,
  query: unknown,
): Promise<ActionResult<Paginated<AuditEntry>>> {
  if (!(await currentUserCanSeeAudit())) {
    return { success: false, message: PERMISSION_DENIED_MESSAGE };
  }
  return guarded(PERMISSIONS.Audit.View, "Không tải được nhật ký tài khoản.", async () => {
    const parsedId = idSchema.safeParse(id);
    const parsedQuery = historyQuerySchema.safeParse(query);
    if (!parsedId.success || !parsedQuery.success) return invalidInput();
    return { success: true, data: await UserService.getHistory(parsedId.data, parsedQuery.data) };
  });
}
