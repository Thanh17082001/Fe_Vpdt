import { z } from "zod";
import { RECORD_STATUSES } from "./index";

/** A company as the admin screen shows it (`GET /companies`). */
export const companyRecordSchema = z.object({
  id: z.string(),
  code: z.string(),
  name: z.string(),
  shortName: z.string().nullable(),
  taxCode: z.string().nullable(),
  address: z.string().nullable(),
  phone: z.string().nullable(),
  email: z.string().nullable(),
  representative: z.string().nullable(),
  status: z.enum(RECORD_STATUSES),
  revision: z.number(),
  createdAt: z.string(),
  updatedAt: z.string(),
  _count: z.object({ branches: z.number(), departments: z.number(), employees: z.number() }),
});
export type CompanyRecord = z.infer<typeof companyRecordSchema>;

const MAX_TEXT = 255;
const UNIT_CODE_PATTERN = /^[A-Z0-9_-]{2,20}$/;
const TAX_CODE_PATTERN = /^\d{10}(-\d{3})?$/;
const PHONE_PATTERN = /^0\d{9,10}$/;

const tooLong = `Tối đa ${MAX_TEXT} ký tự`;

/** Same rule as the API: trimmed, upper-cased, 2–20 of A-Z 0-9 - _. Shared by every unit type. */
export const unitCodeSchema = z
  .string()
  .trim()
  .transform((value) => value.toUpperCase())
  .pipe(
    z
      .string()
      .regex(UNIT_CODE_PATTERN, "Mã gồm 2–20 ký tự: chữ in hoa, chữ số, gạch ngang hoặc gạch dưới"),
  );

/** Optional text: an empty value is sent as `null`, which clears it. */
const optionalText = (rule?: { pattern: RegExp; message: string }) =>
  z
    .string()
    .trim()
    .max(MAX_TEXT, tooLong)
    .refine((value) => !rule || value === "" || rule.pattern.test(value), rule?.message)
    .optional();

const companyFieldsSchema = z.object({
  name: z.string().trim().min(2, "Tên công ty tối thiểu 2 ký tự").max(MAX_TEXT, tooLong),
  shortName: optionalText(),
  taxCode: optionalText({
    pattern: TAX_CODE_PATTERN,
    message: "Mã số thuế gồm 10 chữ số, hoặc dạng 0123456789-001",
  }),
  address: optionalText(),
  phone: optionalText({
    pattern: PHONE_PATTERN,
    message: "Số điện thoại gồm 10–11 chữ số, bắt đầu bằng 0",
  }),
  email: z
    .string()
    .trim()
    .pipe(z.union([z.literal(""), z.email("Email không đúng định dạng").max(MAX_TEXT, tooLong)]))
    .optional(),
  representative: optionalText(),
});

export const companyCreateSchema = companyFieldsSchema.extend({ code: unitCodeSchema });
export type CompanyCreateData = z.infer<typeof companyCreateSchema>;

/** The code is fixed after creation (the API rejects it on update). */
export const companyUpdateSchema = companyFieldsSchema.extend({ status: z.enum(RECORD_STATUSES) });
export type CompanyUpdateData = z.infer<typeof companyUpdateSchema>;

export const COMPANY_FILTER_KEYS = ["status"] as const;
