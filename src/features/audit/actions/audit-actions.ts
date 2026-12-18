"use server";

import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import type { ComboboxOption } from "@/components/ui/combobox";
import { UserService } from "@/features/users/services/user-service";
import { invalidInput } from "@/lib/action-result";
import { ApiError, toUserMessage } from "@/lib/api/api-client";
import { canExportAudit, canSeeAudit, hasPermission } from "@/lib/auth/permissions";
import { getSession, PERMISSION_DENIED_MESSAGE } from "@/lib/auth/session";
import { PERMISSIONS } from "@/lib/constants/permissions";
import type { ActionResult } from "@/types/action";
import { AuditService } from "../services/audit-service";
import { auditFilterSchema } from "../types/system";
import { toActorOption } from "../utils/actor-option";
import { toAuditFilterQuery } from "../utils/system-query";

const searchSchema = z.string().trim().max(100);
const ACTOR_SEARCH_LIMIT = 20;

/** Accounts matching a name or email, for the log's "performed by" filter. */
export async function searchAuditActorsAction(
  term: unknown,
): Promise<ActionResult<ComboboxOption[]>> {
  const session = await getSession();
  // Picking an actor needs the account list too, not just the log.
  if (!canSeeAudit(session) || !hasPermission(session, PERMISSIONS.User.View))
    return { success: false, message: PERMISSION_DENIED_MESSAGE };
  const parsed = searchSchema.safeParse(term);
  if (!parsed.success) return invalidInput();
  try {
    const users = await UserService.getAll({
      page: 1,
      limit: ACTOR_SEARCH_LIMIT,
      search: parsed.data || undefined,
    });
    return { success: true, data: users.data.map(toActorOption) };
  } catch (error) {
    unstable_rethrow(error);
    return { success: false, message: toUserMessage(error, "Không tải được danh sách tài khoản.") };
  }
}

/** The API refuses exports over 10 000 rows with this status. */
const TOO_MANY_ROWS = 422;
const NARROW_HINT = "Hãy chọn khoảng ngày ngắn hơn hoặc thêm bộ lọc.";

/** CSV of the rows matching the filters shown on screen, for the browser to save. */
export async function exportAuditLogsAction(
  filter: unknown,
): Promise<ActionResult<{ filename: string; content: string }>> {
  if (!canExportAudit(await getSession()))
    return { success: false, message: PERMISSION_DENIED_MESSAGE };
  const parsed = auditFilterSchema.safeParse(filter);
  if (!parsed.success) return invalidInput(parsed.error);
  try {
    return { success: true, data: await AuditService.exportCsv(toAuditFilterQuery(parsed.data)) };
  } catch (error) {
    unstable_rethrow(error);
    const message = toUserMessage(error, "Không xuất được nhật ký.");
    const tooMany = error instanceof ApiError && error.status === TOO_MANY_ROWS;
    return { success: false, message: tooMany ? `${message} ${NARROW_HINT}` : message };
  }
}
