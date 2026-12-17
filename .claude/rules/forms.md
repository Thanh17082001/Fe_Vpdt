---
paths:
  - "src/features/**/components/**"
  - "src/components/**"
---

# Forms

Reference: `src/features/examples/components/example-form.tsx` and `example-modal-dialog.tsx`.

## Two entry points, one form body

- Every P1/P4 entity offers **both** a quick modal (from the table) and full pages (`/new`, `/[id]/edit`).
- Extract the fields into one `<Entity>FormFields` component shared by the modal and the page, so validation and layout never drift.
- `mode: "create" | "edit"` decides the action, the title and the submit label ("Tạo mới" / "Lưu thay đổi").

## Behavior

- Submit through the server action. Wrap the call in `useTransition` (or use `useActionState`) and expose `isPending`.
- While pending: disable the submit button, show a spinner inside it, keep the label width stable, block double submits.
- Client-side `safeParse` with the same form schema before calling the action, for instant feedback. The server still re-validates.
- Field errors: red text (`text-destructive text-xs`) directly under the field, plus `aria-invalid` and `aria-describedby` on the input. Focus the first invalid field on submit.
- Result: `toast.success(res.message)` / `toast.error(res.message)` via Sonner. On success, a modal closes and updates the table row; a page navigates with `router.push(ROUTES...)`.
- Warn before leaving a dirty full-page form.

## Layout

- Two columns on `md+`, one column below. Group related fields under small section headings (e.g. "Thông tin cá nhân", "Thông tin công việc").
- Required fields marked with a red `*`. Placeholder shows a real example (`VD: 001203004567`), never repeats the label.
- Mono font (`font-mono`) for codes, IDs, money and dates in inputs.
- Long forms (employee profile, contract) use tabs or a stepper with per-step validation; never one 40-field scroll.
- Select with more than ~10 options (employees, departments, positions) is a searchable combobox, not a native `<select>`.

## Inputs with domain formats

Use the shared formatters/validators from `.claude/rules/vietnam-hr-domain.md`: CCCD, phone, tax code, social insurance number, VND amount (thousand separators while typing, numeric value submitted), dates as `dd/MM/yyyy`.
