---
paths:
  - "src/features/**"
  - "src/lib/**"
  - "tests/**"
---

# Vietnamese HR and e-office domain conventions

The users are Vietnamese office staff, HR officers and managers. These conventions apply to every module.

## Locale and formatting

All formatters are deterministic (same output on server and client) and live in `@/lib/utils`. Add a formatter there if one is missing; never format inline.

| Value        | Display                                              | Helper                                                                         |
| ------------ | ---------------------------------------------------- | ------------------------------------------------------------------------------ |
| Money        | `12.500.000 ₫`: dot thousands separator, no decimals | `formatVND` (to add in phase 0; `formatCurrency` is the template's USD helper) |
| Plain number | `1.234`                                              | `formatNumber` must switch to the Vietnamese separator in phase 0              |
| Date         | `17/12/2026`                                         | `formatDate`                                                                   |
| Date-time    | `17/12/2026 14:05` (24h)                             | `formatDateTime`                                                               |
| Month period | `12/2026`                                            | `formatPeriod`                                                                 |
| Percentage   | `10,5%`                                              | `formatPercent`                                                                |

- Time zone: `Asia/Ho_Chi_Minh`. Store ISO strings (`YYYY-MM-DD` for dates); format only for display.
- Weeks start on Monday. Calendars and timesheets show T2–CN.
- Sorting people by name sorts by given name (last word of `fullName`), then family name, using Vietnamese collation.
- Avatar initials: first letter of the last word, plus the first letter of the first word if space allows ("Nguyễn Văn An" → "AN").

## Identifiers and validation

Shared Zod helpers go in `src/lib/validation.ts` so every module uses the same rules.

| Field                                | Rule                                                                                         |
| ------------------------------------ | -------------------------------------------------------------------------------------------- |
| CCCD (citizen ID)                    | exactly 12 digits. Legacy CMND (9 digits) is accepted only on imported historical records    |
| Mobile phone                         | 10 digits starting with `0`, or `+84` followed by 9 digits. Store normalized as `0xxxxxxxxx` |
| Personal tax code (MST)              | 10 digits, or 12 digits (CCCD used as tax code)                                              |
| Social insurance number (mã số BHXH) | 10 digits                                                                                    |
| Bank account                         | 6–20 digits                                                                                  |
| Email                                | `z.email()`; company accounts may be restricted to the company domain by setting             |
| Employee code                        | company format from settings (e.g. `NV-0001`); never hardcode the pattern                    |

## Addresses

Vietnam moved to a **two-level** local administration (province/city → commune/ward) from 1 July 2025. Address forms use province + commune + street, with no district field. Records created before that date may carry a legacy district value: keep it read-only for display. The administrative unit lists are catalog data (SYS-03), not constants in code.

## Legal parameters are data, not code

Never hardcode values set by law or decree. They change and each change has an effective date. Model them as settings with an `effectiveFrom` date and pick the one valid for the period being computed:

- social, health and unemployment insurance rates (employee and employer shares) and the contribution cap
- regional minimum wage and base salary (lương cơ sở)
- personal and dependent deductions for personal income tax, tax brackets
- standard working days, overtime multipliers (normal day, weekly day off, public holiday, night shift)
- annual leave entitlement and seniority bonus days
- public holidays (lunar dates such as Tết and Giỗ Tổ change every year)

Mock data may contain current values, labeled as sample settings.

## Records and audit

- HR records, contracts, decisions, payroll periods and signed documents are legal records: soft delete (archive) only, with who/when.
- Approved or signed records are immutable. Changes go through a new record (contract appendix, a new decision, a payroll adjustment), never by editing the original.
- History tabs in the employee profile are read-only views of data owned by CTR, DEC, INS, AST and PAY.

## Vietnamese terminology (UI copy)

Use these terms consistently:

| Concept                   | UI term                   |
| ------------------------- | ------------------------- |
| Employee                  | Nhân sự / Nhân viên       |
| Department / org unit     | Phòng ban / Đơn vị        |
| Position / job title      | Vị trí / Chức danh        |
| Labor contract            | Hợp đồng lao động (HĐLĐ)  |
| Contract appendix         | Phụ lục hợp đồng          |
| Decision                  | Quyết định                |
| Leave and other requests  | Đơn từ                    |
| Timesheet                 | Bảng công                 |
| Payroll                   | Bảng lương                |
| Approve / reject / return | Duyệt / Từ chối / Trả lại |
| Submit for approval       | Gửi duyệt                 |
| Digital signature         | Ký số                     |
| Draft                     | Nháp                      |
