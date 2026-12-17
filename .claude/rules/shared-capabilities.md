---
paths:
  - "src/features/**"
  - "src/components/**"
  - "src/lib/**"
---

# Shared capabilities (CAP-*)

Many spec rows repeat the same capability across modules (print by template in 6 modules, digital signing in 5, approval in 4). Each capability is built **once** in its home and consumed through a small API. A module never builds its own copy.

Before using one, check whether it exists yet. If it does not, build it in its home first (or stub it there with the final props), then use it.

| ID             | Capability                  | UI home                                      | Logic home                                  | Consumer API (target)                                                                                |
| -------------- | --------------------------- | -------------------------------------------- | ------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `CAP-RBAC`     | Permissions                 | `components/shared/can.tsx`                  | `lib/constants/permissions.ts`, `lib/auth/` | `<Can permission="employees.update">`, `hasPermission(user, key)` in actions                         |
| `CAP-APPROVAL` | Multi-step approval         | `components/shared/approval/`                | `features/workflows/services`               | `<ApprovalTimeline steps />`, `<ApprovalActions entity id />`, `submitForApprovalAction(entity, id)` |
| `CAP-PRINT`    | Print / export by template  | `components/shared/print/`                   | `features/admin` (print templates, SYS-05)  | `<PrintMenu entity id templates />`; merge fields `{{employee.fullName}}`                            |
| `CAP-SIGN`     | Digital signature           | `components/shared/sign/`                    | `features/e-sign/services`                  | `<SignButton documentId />`, `createSignRequestAction(...)`; status in the SIG inbox                 |
| `CAP-ATTACH`   | Attachments                 | `components/shared/attachments/`             | `features/documents/services`               | `<AttachmentList owner={{ module, id }} />`; every file is also listed in DOC-01                     |
| `CAP-NOTIFY`   | Notifications and reminders | `components/layout/header/notifications.tsx` | `features/…/services` per source            | `notify({ to, title, link })` on the server; bell + dropdown in the header                           |
| `CAP-IMPEX`    | Excel/CSV import and export | `components/shared/import-dialog.tsx`        | module `utils/export-utils.ts` for columns  | Import = upload → preview with per-row errors → confirm. Export = filtered rows                      |
| `CAP-COMMENT`  | Discussion thread           | `components/shared/comments/`                | `features/…/services` per source            | `<CommentThread owner={{ module, id }} />` with mentions and attachments                             |
| `CAP-TIMELINE` | Change history              | `components/data-display/timeline.tsx`       | service returns `TimelineEvent[]`           | `<Timeline events />`, newest first                                                                  |
| `CAP-REPORT`   | Report framework            | `features/reports/components`                | `features/reports/services`                 | Modules register default reports; RPT lists and runs them                                            |

## Rules

- Consumers pass an **owner reference** `{ module, id }`, never module-specific props, so the capability stays generic.
- A capability's types live in `src/types/` (e.g. `ApprovalStep`, `TimelineEvent`, `OwnerRef`) so modules can depend on them without importing feature code.
- Approval writes to downstream data only when the final step is approved (e.g. an approved DEC updates HR-04/HR-06). Pending and rejected states write nothing.
- The approval engine is configured in WFL. Do not add a second approval configuration screen elsewhere (AUTO-01 is an open question in the spec, Q3).
