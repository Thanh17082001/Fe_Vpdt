import { z } from "zod";
import {
  auditDayRangeSchema,
  auditPageSchema,
  FIRST_AUDIT_PAGE,
  isOrderedRange,
  RANGE_ORDER_MESSAGE,
} from "@/features/audit/types";
import {
  codeRefSchema,
  refSchema,
  resolvedScopeSchema,
  SCOPE_TYPES,
  type ScopeType,
} from "@/types/session";

export const USER_STATUSES = ["ACTIVE", "LOCKED", "DISABLED"] as const;
export type UserStatus = (typeof USER_STATUSES)[number];
export const USER_STATUS_LABEL: Record<UserStatus, string> = {
  ACTIVE: "Đang hoạt động",
  LOCKED: "Đã khoá",
  DISABLED: "Ngừng sử dụng",
};
export const USER_STATUS_TONE: Record<UserStatus, "success" | "danger" | "neutral"> = {
  ACTIVE: "success",
  LOCKED: "danger",
  DISABLED: "neutral",
};

export type AccountAction = "lock" | "unlock" | "reset";

export const ASSIGNMENT_SOURCES = ["MANUAL", "POSITION", "DELEGATION"] as const;
export const ASSIGNMENT_SOURCE_LABEL: Record<(typeof ASSIGNMENT_SOURCES)[number], string> = {
  MANUAL: "Giao thủ công",
  POSITION: "Theo chức vụ",
  DELEGATION: "Uỷ quyền",
};

/** Audit actions written on `entity=User` (account events and role assignments). */
export const USER_AUDIT_ACTION_LABEL: Record<string, string> = {
  "user.create": "Tạo tài khoản",
  "user.update": "Sửa thông tin tài khoản",
  "user.lock": "Khoá tài khoản",
  "user.unlock": "Mở khoá tài khoản",
  "user.reset-password": "Đặt lại mật khẩu",
  "user-session.revoke": "Thu hồi phiên đăng nhập",
  "role-assignment.create": "Giao vai trò",
  "role-assignment.revoke": "Thu hồi vai trò",
  "auth.login": "Đăng nhập",
  "auth.login-failed": "Đăng nhập thất bại",
  "auth.logout": "Đăng xuất",
  "auth.change-password": "Đổi mật khẩu",
  "auth.refresh-reuse": "Phát hiện phiên bị dùng lại",
};

export const LOGIN_FAILED_ACTION = "auth.login-failed";
export const USER_UPDATE_ACTION = "user.update";
export const ROLE_ASSIGNMENT_ACTION_PREFIX = "role-assignment.";

/** Account fields shown in a `user.update` row, in this order. */
export const USER_AUDIT_FIELD_LABEL: Record<string, string> = {
  email: "Email",
  phone: "Số điện thoại",
  status: "Trạng thái",
};

/** `after` of an assignment (`before` of a revoke): the assignment with its role. */
export const assignmentAuditSchema = z.object({ role: z.object({ name: z.string() }) });

/** Account history filter; `auth` keeps sign-in events only (the API matches `action` by prefix). */
export const HISTORY_FILTERS = ["all", "auth"] as const;
export type HistoryFilter = (typeof HISTORY_FILTERS)[number];

export const HISTORY_FILTER_LABEL: Record<HistoryFilter, string> = {
  all: "Tất cả",
  auth: "Chỉ đăng nhập",
};

export const HISTORY_FILTER_ACTION: Record<HistoryFilter, string | undefined> = {
  all: undefined,
  auth: "auth.",
};

export function isHistoryFilter(value: string): value is HistoryFilter {
  return HISTORY_FILTERS.some((filter) => filter === value);
}

export const historyQuerySchema = auditPageSchema
  .extend({ filter: z.enum(HISTORY_FILTERS) })
  .extend(auditDayRangeSchema.shape)
  .refine(isOrderedRange, { message: RANGE_ORDER_MESSAGE, path: ["to"] });
export type HistoryQuery = z.infer<typeof historyQuerySchema>;
export const FIRST_HISTORY_PAGE: HistoryQuery = { filter: "all", ...FIRST_AUDIT_PAGE };

/** Events an administrator should notice: highlighted on the account timeline. */
export const WARNING_AUDIT_ACTIONS: readonly string[] = [LOGIN_FAILED_ACTION, "auth.refresh-reuse"];

export const LOGIN_FAILURE_REASONS = [
  "WRONG_PASSWORD",
  "DISABLED",
  "LOCKED",
  "TEMPORARILY_LOCKED",
] as const;
export type LoginFailureReason = (typeof LOGIN_FAILURE_REASONS)[number];

export const LOGIN_FAILURE_REASON_LABEL: Record<LoginFailureReason, string> = {
  WRONG_PASSWORD: "Sai mật khẩu",
  DISABLED: "Tài khoản đã bị vô hiệu hoá",
  LOCKED: "Tài khoản đang bị khoá",
  TEMPORARILY_LOCKED: "Đang bị khoá tạm do nhập sai nhiều lần",
};

/** `after` of `auth.login-failed`; `attempts`/`isLocked` only come with WRONG_PASSWORD. */
export const loginFailedAfterSchema = z.object({
  reason: z.enum(LOGIN_FAILURE_REASONS),
  attempts: z.number().optional(),
  isLocked: z.boolean().optional(),
});

const scopeAnchors = {
  scopeType: z.enum(SCOPE_TYPES),
  company: refSchema.nullable(),
  branch: refSchema.nullable(),
  department: refSchema.nullable(),
};

/** Active assignment as embedded in user list/detail rows. */
export const userAssignmentSchema = z.object({
  id: z.string(),
  ...scopeAnchors,
  validFrom: z.string().nullable(),
  validTo: z.string().nullable(),
  source: z.enum(ASSIGNMENT_SOURCES),
  role: codeRefSchema,
});
export type UserAssignment = z.infer<typeof userAssignmentSchema>;

/** Full assignment from `GET /users/:id/role-assignments`, revoked ones included. */
export const roleAssignmentSchema = userAssignmentSchema.extend({
  note: z.string().nullable(),
  createdAt: z.string(),
  revokedAt: z.string().nullable(),
  assignedBy: z.object({ id: z.string(), email: z.string() }).nullable(),
});
export type RoleAssignment = z.infer<typeof roleAssignmentSchema>;

export const userSchema = z.object({
  id: z.string(),
  email: z.string(),
  phone: z.string().nullable(),
  status: z.enum(USER_STATUSES),
  mustChangePassword: z.boolean(),
  /** Set and in the future: temporarily locked after too many wrong passwords (status stays ACTIVE). */
  lockedUntil: z.string().nullable(),
  revision: z.number(),
  lastLoginAt: z.string().nullable(),
  passwordChangedAt: z.string().nullable(),
  createdAt: z.string(),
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
  roleAssignments: z.array(userAssignmentSchema),
});
export type User = z.infer<typeof userSchema>;

export const userSessionSchema = z.object({
  id: z.string(),
  ip: z.string().nullable(),
  userAgent: z.string().nullable(),
  createdAt: z.string(),
  expiresAt: z.string(),
  isCurrent: z.boolean(),
});
export type UserSession = z.infer<typeof userSessionSchema>;

export const userGrantsSchema = z.record(z.string(), resolvedScopeSchema);
export type UserGrants = z.infer<typeof userGrantsSchema>;

export const temporaryPasswordSchema = z.object({ temporaryPassword: z.string() });

/** Empty form inputs are "not given", so the API applies its default (e.g. the employee's email). */
const optionalText = (schema: z.ZodType<string, string>) =>
  z
    .string()
    .trim()
    .optional()
    .transform((value) => value || undefined)
    .pipe(schema.optional());

const emailSchema = z.email("Email không đúng định dạng").max(254, "Email tối đa 254 ký tự");
const phoneSchema = z.string().regex(/^0\d{9}$/, "Số điện thoại gồm 10 chữ số, bắt đầu bằng 0");

export const createUserSchema = z.object({
  employeeId: z.string().min(1, "Vui lòng chọn nhân sự"),
  email: optionalText(emailSchema),
  phone: optionalText(phoneSchema),
});
export type CreateUserData = z.infer<typeof createUserSchema>;

/**
 * PATCH body. Both fields are always sent: the API ignores unchanged values. Email can never be
 * cleared; an empty phone becomes `null`, which the API reads as "remove the number".
 */
export const updateUserSchema = z.object({
  email: z.string().trim().min(1, "Vui lòng nhập email").pipe(emailSchema),
  phone: z
    .string()
    .trim()
    .transform((value) => value || null)
    .pipe(phoneSchema.nullable()),
});
export type UpdateUserData = z.infer<typeof updateUserSchema>;

/** Which org unit an assignment of each scope type is anchored to. */
export const SCOPE_ANCHOR: Record<ScopeType, "companyId" | "branchId" | "departmentId" | null> = {
  TENANT: null,
  COMPANY: "companyId",
  BRANCH: "branchId",
  DEPARTMENT: "departmentId",
  DEPARTMENT_TREE: "departmentId",
  SELF: null,
};

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;
const optionalDate = optionalText(z.string().regex(DATE_ONLY, "Ngày không hợp lệ"));

export const assignRoleSchema = z
  .object({
    roleId: z.string().min(1, "Vui lòng chọn vai trò"),
    scopeType: z.enum(SCOPE_TYPES, "Vui lòng chọn phạm vi"),
    anchorId: optionalText(z.string()),
    validFrom: optionalDate,
    validTo: optionalDate,
    note: optionalText(z.string().max(500, "Ghi chú tối đa 500 ký tự")),
  })
  .refine((data) => !SCOPE_ANCHOR[data.scopeType] || data.anchorId, {
    path: ["anchorId"],
    message: "Vui lòng chọn đơn vị áp dụng",
  })
  .refine((data) => !data.validFrom || !data.validTo || data.validFrom < data.validTo, {
    path: ["validTo"],
    message: "Ngày hết hiệu lực phải sau ngày bắt đầu",
  });
export type AssignRoleData = z.infer<typeof assignRoleSchema>;

export const USER_FILTER_KEYS = [
  "status",
  "companyId",
  "departmentId",
  "roleId",
  "mustChangePassword",
] as const;
