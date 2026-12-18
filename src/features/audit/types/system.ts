import { z } from "zod";
import {
  AUDIT_ENTITIES,
  auditDayRangeSchema,
  isOrderedRange,
  RANGE_ORDER_MESSAGE,
  type AuditAction,
  type AuditEntity,
} from "./index";

export const AUDIT_ENTITY_LABEL: Record<AuditEntity, string> = {
  User: "Tài khoản",
  Role: "Vai trò",
  Company: "Công ty",
  Branch: "Chi nhánh",
  Department: "Phòng ban",
};

/** Record types that appear in rows but cannot be filtered on (e.g. the export's own row). */
const OTHER_ENTITY_LABEL: Record<string, string> = { AuditLog: "Nhật ký" };

export const isAuditEntity = (value: string): value is AuditEntity =>
  AUDIT_ENTITIES.some((entity) => entity === value);

export function auditEntityLabel(entity: string): string {
  return isAuditEntity(entity)
    ? AUDIT_ENTITY_LABEL[entity]
    : (OTHER_ENTITY_LABEL[entity] ?? entity);
}

/**
 * Action prefixes written on each record type. The API matches `action` by prefix, and the dot
 * matters: `role.` does not catch `role-assignment.*`, which is written on accounts.
 */
const ENTITY_ACTION_PREFIXES: Record<AuditEntity, readonly string[]> = {
  User: ["auth.", "user.", "user-session.", "role-assignment."],
  Role: ["role."],
  Company: ["company."],
  Branch: ["branch."],
  Department: ["department."],
};

/** True when the action filter can match rows of the record type. */
export function actionFitsEntity(action: string, entity: AuditEntity): boolean {
  return ENTITY_ACTION_PREFIXES[entity].some((prefix) => action.startsWith(prefix));
}

export type AuditActionOption = { value: string; label: string };

/** Filters for a whole family of actions, offered while no record type is picked. */
const ACTION_FAMILIES: AuditActionOption[] = [
  { value: "auth.", label: "Đăng nhập & bảo mật" },
  { value: "user.", label: "Thao tác tài khoản" },
  { value: "user-session.", label: "Thu hồi phiên đăng nhập" },
  { value: "role-assignment.", label: "Giao / thu hồi vai trò" },
  { value: "role.", label: "Thay đổi vai trò" },
  { value: "company.", label: "Thay đổi công ty" },
  { value: "branch.", label: "Thay đổi chi nhánh" },
  { value: "department.", label: "Thay đổi phòng ban" },
  { value: "audit.", label: "Xuất nhật ký" },
];

/** A filter value that is also the start of other actions returns them too, so say which. */
function prefixAwareLabel({ action, label }: AuditAction, catalog: AuditAction[]): string {
  const alsoMatched = catalog
    .filter((other) => other.action !== action && other.action.startsWith(action))
    .map((other) => other.label);
  return alsoMatched.length > 0 ? `${label} (gồm cả ${alsoMatched.join(", ")})` : label;
}

/** Whole-family filters still useful once a record type is picked. */
const ENTITY_FAMILIES: Partial<Record<AuditEntity, AuditActionOption[]>> = {
  User: [{ value: "auth.", label: "Mọi sự kiện đăng nhập" }],
};

/**
 * Action filters: the families while no record type is picked, else that type's actions from
 * the API's catalog (so a new action shows up without a front-end change).
 */
export function auditActionOptions(
  entity: AuditEntity | undefined,
  catalog: AuditAction[],
): AuditActionOption[] {
  if (!entity) return ACTION_FAMILIES;
  const actions = catalog
    .filter((item) => actionFitsEntity(item.action, entity))
    .map((item) => ({ value: item.action, label: prefixAwareLabel(item, catalog) }));
  return [...(ENTITY_FAMILIES[entity] ?? []), ...actions];
}

/** Page sizes of the tenant-wide log (the API caps `limit` at 100). */
export const SYSTEM_AUDIT_PAGE_SIZES: readonly number[] = [20, 50, 100];
export const DEFAULT_SYSTEM_AUDIT_LIMIT = 20;
export const AUDIT_SEARCH_MAX = 100;

/** Same shape as the API's action codes (`role.permissions.update`), or a family (`auth.`). */
const ACTION_PATTERN = /^[a-z][a-z-]*(\.[a-z-]+)*\.?$/;

/** Each filter on its own, so the page can drop just the values a URL got wrong. */
export const auditFilterFieldsSchema = z
  .object({
    entity: z.enum(AUDIT_ENTITIES).optional(),
    action: z.string().max(64).regex(ACTION_PATTERN).optional(),
    actorId: z.uuid().optional(),
    companyId: z.uuid().optional(),
    search: z.string().trim().min(1).max(AUDIT_SEARCH_MAX).optional(),
  })
  .extend(auditDayRangeSchema.shape);

/** The log's filters; checked on the page (from the URL) and again in the export action. */
export const auditFilterSchema = auditFilterFieldsSchema
  .refine(isOrderedRange, { message: RANGE_ORDER_MESSAGE, path: ["to"] })
  .refine(
    (filter) => !filter.entity || !filter.action || actionFitsEntity(filter.action, filter.entity),
    {
      message: "Hành động không thuộc loại đối tượng đã chọn",
      path: ["action"],
    },
  );
export type AuditFilter = z.infer<typeof auditFilterSchema>;

/** The log's filters and page, as read from the URL. */
export type SystemAuditQuery = AuditFilter & { page: number; limit: number };
