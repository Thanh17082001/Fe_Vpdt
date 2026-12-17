---
paths:
  - "src/features/**"
  - "src/app/**"
  - "src/lib/constants/**"
---

# Building a CRUD module

`src/features/examples` is the reference implementation. Every new module starts as a copy of it, then is adapted to the screen pattern from `docs/01-architecture/features.md` §1.2.

## Pattern → what to build

| Pattern                       | Pages (`src/app/(dashboard)/<route>/`)                                   | Components                                                                                                       |
| ----------------------------- | ------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| **P1** Full CRUD              | `page.tsx` (list), `new/page.tsx`, `[id]/page.tsx`, `[id]/edit/page.tsx` | table, form, detail, modal-dialog, kpi-metrics                                                                   |
| **P2** Catalog                | `page.tsx` only                                                          | table (lighter: no KPI, no detail link), modal-dialog form                                                       |
| **P3** Sub-resource           | none: renders as a tab inside the parent's `[id]/page.tsx`               | sub-table + modal-dialog; read-only when the data is owned by another module                                     |
| **P4** Document with workflow | P1 pages                                                                 | P1 components + status badge, approval timeline (`CAP-APPROVAL`), print (`CAP-PRINT`), sign (`CAP-SIGN`) actions |
| **P5** Custom view            | case by case                                                             | no table; still uses the same types/services/actions layers                                                      |
| **P6** Settings               | `page.tsx` only                                                          | a single form, `get` + `update` service methods only                                                             |
| **P7** Report                 | `page.tsx` only                                                          | filter bar + summary table/chart + export                                                                        |

## File checklist (entity `employee`, module `employees`)

```
src/features/employees/
├── types/index.ts                       # employeeSchema, employeeFormSchema, Employee, EmployeeFormData, EMPLOYEE_STATUSES
├── services/employee-service.ts         # export const EmployeeService = { getAll, getById, create, update, delete, bulkDelete }
├── actions/employee-actions.ts          # createEmployeeAction, updateEmployeeAction, deleteEmployeeAction, bulkDeleteEmployeeAction
├── components/
│   ├── employee-table.tsx
│   ├── employee-form.tsx                # mode: "create" | "edit"
│   ├── employee-modal-dialog.tsx
│   ├── employee-detail.tsx
│   └── employee-kpi-metrics.tsx
└── utils/export-utils.ts                # column definitions for Excel/CSV/PDF
```

Plus, outside the module:

1. Routes in `src/lib/constants/routes.ts`, nested under the product area:
   ```ts
   HR: {
     EMPLOYEES: {
       INDEX: "/hr/employees",
       NEW: "/hr/employees/new",
       DETAILS: (id: string | number) => `/hr/employees/${id}`,
       EDIT: (id: string | number) => `/hr/employees/${id}/edit`,
     },
   },
   ```
2. A sidebar entry in the navigation config, with its permission key.
3. Permission keys `employees.view|create|update|delete|export` in the permissions constant.
4. Tests: schema tests at minimum (`tests/unit/features/<module>/`).
5. The feature IDs marked done in `.sessions/SESSION_STATE.md`.

## Deliberate differences from `examples`

`examples` predates some decisions. New modules follow these, not the example:

- **List route is the module root** (`/hr/employees`), not `/<module>/list`.
- **IDs are strings** (`z.string()`), since real backends return UUIDs or codes. Parse route params as strings; do not `parseInt`.
- **No `window.confirm`**: use the shared confirm dialog from `components/feedback`.
- **UI copy is Vietnamese**; the example's English labels are placeholders.
- **Money is VND** (`formatVND`), dates are `dd/MM/yyyy` (`formatDate`). See `.claude/rules/vietnam-hr-domain.md`.
- **Table built on the shared DataTable** in `components/ui` once it exists (roadmap phase 0); until then copy `example-table.tsx` and keep all 8 table features.
- **Delete is soft** (archive) for HR records, contracts, decisions and assets: they are legal records. Hard delete only for catalogs (P2) with no references.

## Page files

Pages stay thin: read params, call the service, handle not-found, render one feature component, export metadata.

```tsx
// src/app/(dashboard)/hr/employees/[id]/edit/page.tsx
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { EmployeeService } from "@/features/employees/services/employee-service";
import { EmployeeForm } from "@/features/employees/components/employee-form";

type PageProps = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  return { title: `Sửa nhân sự ${id}` };
}

export default async function EditEmployeePage({ params }: PageProps) {
  const { id } = await params;
  const employee = await EmployeeService.getById(id);
  if (!employee) notFound();
  return <EmployeeForm mode="edit" initialData={employee} />;
}
```

- `params` and `searchParams` are Promises in Next 15: always `await` them.
- Titles use the root template (`%s · <app name>`); pass only the page part.
- Every route group that loads data has `loading.tsx` (skeleton matching the layout) and `error.tsx`.

## Status-driven entities (P4)

- Declare statuses once in `types/index.ts` as a `const` tuple plus a label map and a badge-tone map:
  ```ts
  export const CONTRACT_STATUSES = [
    "draft",
    "pending_signature",
    "active",
    "expired",
    "terminated",
  ] as const;
  export type ContractStatus = (typeof CONTRACT_STATUSES)[number];
  export const CONTRACT_STATUS_LABEL: Record<ContractStatus, string> = { draft: "Nháp" /* … */ };
  ```
- Allowed transitions live in one map (`CONTRACT_TRANSITIONS: Record<ContractStatus, ContractStatus[]>`) used by both the UI (which buttons show) and the server action (which requests are valid).
- Edit and delete are allowed only in editable states (usually `draft`, `pending`). The UI hides the actions; the server action rejects them too.
- Downstream effects (e.g. an approved decision writing to employee history) happen in the service/back end, never in a component.
