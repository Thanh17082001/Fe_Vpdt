"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { invalidInput } from "@/lib/action-result";
import { isStaleRevision, toActionFailure } from "@/lib/api/api-client";
import { currentUserCan, PERMISSION_DENIED_MESSAGE } from "@/lib/auth/session";
import { PERMISSIONS } from "@/lib/constants/permissions";
import { ROUTES } from "@/lib/constants/routes";
import type { ActionResult } from "@/types/action";
import { revisionSchema } from "@/types/api";
import { CompanyService } from "../services/company-service";
import { companyCreateSchema, companyUpdateSchema, type CompanyRecord } from "../types/company";

const idSchema = z.string().min(1);

/** 409 messages that belong to one field, so the form shows them under it. */
const CONFLICT_FIELDS = { "Mã công ty": "code", "Mã số thuế": "taxCode" };

const denied = { success: false, message: PERMISSION_DENIED_MESSAGE } as const;

export async function createCompanyAction(input: unknown): Promise<ActionResult> {
  if (!(await currentUserCan(PERMISSIONS.Organization.Create))) return denied;
  const parsed = companyCreateSchema.safeParse(input);
  if (!parsed.success) return invalidInput(parsed.error);
  try {
    await CompanyService.create(parsed.data);
    revalidatePath(ROUTES.ADMIN.ORG_UNITS.COMPANIES);
    return { success: true, message: "Đã thêm công ty" };
  } catch (error) {
    return toActionFailure(error, "Không thêm được công ty.", CONFLICT_FIELDS);
  }
}

/**
 * Saves a company. When someone else saved it first, returns the latest record as `data` so the
 * form can reload it and the user can redo the change.
 */
export async function updateCompanyAction(
  id: string,
  revision: number,
  input: unknown,
): Promise<ActionResult<{ latest: CompanyRecord | null }>> {
  if (!(await currentUserCan(PERMISSIONS.Organization.Update))) return denied;
  const parsedId = idSchema.safeParse(id);
  const parsedRevision = revisionSchema.safeParse(revision);
  if (!parsedId.success || !parsedRevision.success) return invalidInput();
  const parsed = companyUpdateSchema.safeParse(input);
  if (!parsed.success) return invalidInput(parsed.error);
  try {
    await CompanyService.update(parsedId.data, parsedRevision.data, parsed.data);
    revalidatePath(ROUTES.ADMIN.ORG_UNITS.COMPANIES);
    return { success: true, message: "Đã lưu công ty" };
  } catch (error) {
    const failure = toActionFailure(error, "Không lưu được công ty.", CONFLICT_FIELDS);
    if (!isStaleRevision(error)) return failure;
    const latest = await CompanyService.getById(parsedId.data).catch(() => null);
    return { ...failure, data: { latest } };
  }
}

export async function deleteCompanyAction(id: string): Promise<ActionResult> {
  if (!(await currentUserCan(PERMISSIONS.Organization.Delete))) return denied;
  const parsedId = idSchema.safeParse(id);
  if (!parsedId.success) return invalidInput();
  try {
    await CompanyService.delete(parsedId.data);
    revalidatePath(ROUTES.ADMIN.ORG_UNITS.COMPANIES);
    return { success: true, message: "Đã xoá công ty" };
  } catch (error) {
    return toActionFailure(error, "Không xoá được công ty.");
  }
}
