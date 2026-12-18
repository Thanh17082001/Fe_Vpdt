import { z } from "zod";

/** Status shared by companies, branches and departments. */
export const RECORD_STATUSES = ["ACTIVE", "INACTIVE"] as const;
export type RecordStatus = (typeof RECORD_STATUSES)[number];
export const RECORD_STATUS_LABEL: Record<RecordStatus, string> = {
  ACTIVE: "Đang hoạt động",
  INACTIVE: "Ngừng hoạt động",
};
export const RECORD_STATUS_TONE = { ACTIVE: "success", INACTIVE: "neutral" } as const;

/** Slim unit references for pickers and labels (users, roles). The admin screens use the full records. */
export const companySchema = z.object({ id: z.string(), code: z.string(), name: z.string() });
export type Company = z.infer<typeof companySchema>;

export const branchSchema = companySchema.extend({ company: companySchema });
export type Branch = z.infer<typeof branchSchema>;

export const departmentSchema = companySchema.extend({
  parentId: z.string().nullable(),
  company: companySchema,
});
export type Department = z.infer<typeof departmentSchema>;
