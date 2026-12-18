import { z } from "zod";

export const ROLE_STATUSES = ["ACTIVE", "INACTIVE"] as const;
export type RoleStatus = (typeof ROLE_STATUSES)[number];
export const ROLE_STATUS_LABEL: Record<RoleStatus, string> = {
  ACTIVE: "Đang dùng",
  INACTIVE: "Ngừng dùng",
};

/** The full-access role: its permissions and status are locked by the back end. */
export const LOCKED_ROLE_CODE = "ADMIN";

/** Roles without a company are shared by every company of the tenant. */
export const SHARED_ROLE_LABEL = "Dùng chung";
/** Select value for "shared" (Radix Select cannot use an empty value); sent as no `companyId`. */
export const SHARED_ROLE_VALUE = "__shared__";

const companyRefSchema = z.object({ id: z.string(), code: z.string(), name: z.string() });

export const roleSchema = z.object({
  id: z.string(),
  code: z.string(),
  name: z.string(),
  description: z.string().nullable(),
  isSystem: z.boolean(),
  status: z.enum(ROLE_STATUSES),
  companyId: z.string().nullable(),
  company: companyRefSchema.nullable(),
  permissionCount: z.number(),
  holderCount: z.number(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type Role = z.infer<typeof roleSchema>;

export const roleDetailSchema = roleSchema.extend({ permissionKeys: z.array(z.string()) });
export type RoleDetail = z.infer<typeof roleDetailSchema>;

export const permissionSchema = z.object({
  key: z.string(),
  module: z.string(),
  moduleLabel: z.string(),
  description: z.string(),
  isSensitive: z.boolean(),
});
export type Permission = z.infer<typeof permissionSchema>;

export const permissionGroupSchema = z.object({
  module: z.string(),
  moduleLabel: z.string(),
  permissions: z.array(permissionSchema),
});
export type PermissionGroup = z.infer<typeof permissionGroupSchema>;

const ROLE_CODE_PATTERN = /^[A-Z][A-Z0-9_]{1,39}$/;
const roleCodeSchema = z
  .string()
  .trim()
  .transform((value) => value.toUpperCase())
  .pipe(
    z
      .string()
      .regex(ROLE_CODE_PATTERN, "Mã 2–40 ký tự: chữ in hoa, số, gạch dưới; bắt đầu bằng chữ"),
  );
const roleNameSchema = z
  .string()
  .trim()
  .min(2, "Tên vai trò tối thiểu 2 ký tự")
  .max(100, "Tên tối đa 100 ký tự");
const optionalCompanySchema = z
  .string()
  .optional()
  .transform((value) => (value === SHARED_ROLE_VALUE ? undefined : value));

const roleDescriptionSchema = z.string().trim().max(500, "Mô tả tối đa 500 ký tự");

export const roleFormSchema = z.object({
  code: roleCodeSchema,
  name: roleNameSchema,
  description: roleDescriptionSchema.optional(),
  companyId: optionalCompanySchema,
  status: z.enum(ROLE_STATUSES),
  permissionKeys: z.array(z.string()),
});
export type RoleFormData = z.infer<typeof roleFormSchema>;

/**
 * PATCH body: only the edited fields. `description: null` clears it, a missing key keeps it;
 * `name` can never be cleared.
 */
export const roleUpdateSchema = z.object({
  name: roleNameSchema.optional(),
  description: roleDescriptionSchema.nullable().optional(),
  status: z.enum(ROLE_STATUSES).optional(),
});
export type RoleUpdateData = z.infer<typeof roleUpdateSchema>;

export const SYSTEM_ROLE_STATUS_HINT = "Vai trò mặc định luôn ở trạng thái đang dùng.";

export const roleCloneSchema = z.object({
  code: roleCodeSchema,
  name: roleNameSchema,
  companyId: optionalCompanySchema,
});
export type RoleCloneData = z.infer<typeof roleCloneSchema>;

export const ROLE_PERMISSIONS_UPDATE_ACTION = "role.permissions.update";
export const ROLE_UPDATE_ACTION = "role.update";

/** Audit actions written on `entity=Role`. */
export const ROLE_AUDIT_ACTION_LABEL: Record<string, string> = {
  "role.create": "Tạo vai trò",
  [ROLE_UPDATE_ACTION]: "Sửa thông tin vai trò",
  [ROLE_PERMISSIONS_UPDATE_ACTION]: "Cập nhật quyền",
  "role.delete": "Xoá vai trò",
};

/** `after` of a permission change: only the keys added and removed. */
export const rolePermissionsChangeSchema = z.object({
  added: z.array(z.string()),
  removed: z.array(z.string()),
});

/** `before` / `after` of an info change: only the fields that changed are present. */
export const roleFieldsChangeSchema = z.object({
  name: z.string().optional(),
  description: z.string().nullable().optional(),
  status: z.enum(ROLE_STATUSES).optional(),
});
export type RoleFieldsChange = z.infer<typeof roleFieldsChangeSchema>;

export const ROLE_FIELD_LABEL: Record<keyof RoleFieldsChange, string> = {
  name: "Tên",
  description: "Mô tả",
  status: "Trạng thái",
};

export const ROLE_FILTER_KEYS = ["status", "companyId"] as const;
