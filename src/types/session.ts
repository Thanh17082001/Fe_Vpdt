import { z } from "zod";

export const SCOPE_TYPES = [
  "TENANT",
  "COMPANY",
  "BRANCH",
  "DEPARTMENT",
  "DEPARTMENT_TREE",
  "SELF",
] as const;
export type ScopeType = (typeof SCOPE_TYPES)[number];

export const SCOPE_TYPE_LABEL: Record<ScopeType, string> = {
  TENANT: "Toàn tập đoàn",
  COMPANY: "Công ty",
  BRANCH: "Chi nhánh",
  DEPARTMENT: "Phòng ban",
  DEPARTMENT_TREE: "Phòng ban và phòng con",
  SELF: "Bản thân",
};

/** Data range of one permission, merged over all of a user's active role assignments. */
export const resolvedScopeSchema = z.object({
  all: z.boolean(),
  self: z.boolean(),
  companyIds: z.array(z.string()),
  branchIds: z.array(z.string()),
  departmentIds: z.array(z.string()),
});
export type ResolvedScope = z.infer<typeof resolvedScopeSchema>;

export const refSchema = z.object({ id: z.string(), name: z.string() });
export const codeRefSchema = refSchema.extend({ code: z.string() });

export const sessionSchema = z.object({
  id: z.string(),
  email: z.string(),
  status: z.string(),
  mustChangePassword: z.boolean(),
  tenant: codeRefSchema,
  employee: z
    .object({
      id: z.string(),
      employeeCode: z.string(),
      fullName: z.string(),
      avatarUrl: z.string().nullable(),
      company: codeRefSchema,
      department: codeRefSchema,
      position: codeRefSchema.nullable(),
    })
    .nullable(),
  permissions: z.array(z.string()),
  grants: z.record(z.string(), resolvedScopeSchema),
});
export type Session = z.infer<typeof sessionSchema>;
