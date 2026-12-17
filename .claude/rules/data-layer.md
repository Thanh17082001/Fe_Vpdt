---
paths:
  - "src/features/**/types/**"
  - "src/features/**/services/**"
  - "src/features/**/actions/**"
  - "src/lib/**"
  - "src/types/**"
---

# Types, services and server actions

## types/

- Zod 4 is the single source of truth. Types come from `z.infer`; never hand-write an interface that duplicates a schema.
- Two schemas per entity: the **entity** (what the service returns) and the **form** (what the user submits). Derive with `.pick()` / `.omit()` / `.extend()` where possible.
- Zod 4 syntax: `z.email()`, `z.url()`, `z.enum([...], { error: "..." })`, `z.flattenError(err).fieldErrors`. Do not use `errorMap`, `required_error` or `.flatten()`.
- Form fields arrive from `FormData` as strings: use `z.coerce.number()` / `z.coerce.date()` for numeric and date inputs, and `z.stringbool()` for checkboxes.
- Validation messages are Vietnamese and say what to do: `"Số CCCD phải gồm 12 chữ số"`, not `"Invalid"`.
- Status lists, label maps and option lists are exported `as const` from the same file.

## services/

- Plain TypeScript objects named `<Entity>Service`. No React, no `next/navigation`, no toasts. ESLint enforces the React ban.
- Required methods for P1/P4: `getAll(query?)`, `getById(id)`, `create(data)`, `update(id, data)`, `delete(id)`, `bulkDelete(ids)`. P2 the same minus `getById` if unused. P6: `get()`, `update(data)`.
- Return `null` for not-found; throw only for unexpected failures.
- Base URL from `serverEnv.API_BASE_URL`; never hardcode hosts.
- Reads use `fetch` with `next: { revalidate: 60, tags: ["<module>"] }`. Mutations use `cache: "no-store"`.
- **Pagination**: when a list can exceed ~500 rows (employees, timesheets, attendance logs, documents, audit history), `getAll` takes `{ page, pageSize, search, filters, sort }` and returns `Paginated<T>` (`{ items, total, page, pageSize }`). The table then drives the URL search params instead of filtering in memory.
- **Mock phase**: while there is no backend, a service keeps a module-level in-memory store seeded with realistic Vietnamese data (names, departments, VND amounts). Keep the public method signatures identical to what the real API version will have, so swapping is a change inside the service only.

## actions/

- File starts with `"use server"`. One exported async function per mutation, named `<verb><Entity>Action`.
- Signature for form actions: `(prevState: ActionResult<T> | null, formData: FormData)`, with an `id` first for updates. Non-form actions take typed arguments.
- Every action, in this order:
  1. Check permission (`<module>.<action>`); return `{ success: false, message }` if denied.
  2. Re-validate input with `safeParse`. On failure return `errors: z.flattenError(result.error).fieldErrors`.
  3. Call the service inside `try/catch`. Never leak raw error messages to the client; log with `console.error` and return a Vietnamese message.
  4. `revalidatePath(ROUTES...)` for every page that shows the data (list, detail, parent detail for sub-resources), or `revalidateTag("<module>")`.
  5. Return `ActionResult<T>` from `@/types/action`: `{ success, message?, errors?, data? }`.
- Actions never redirect after a modal mutation (the table updates in place). Full-page forms navigate on the client after `success`.
