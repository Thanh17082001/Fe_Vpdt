---
paths:
  - "tests/**"
  - "src/**/*.test.ts"
  - "src/**/*.test.tsx"
  - "vitest.config.mts"
---

# Testing

Stack: Vitest (jsdom) + Testing Library + `@testing-library/jest-dom`. Config in `vitest.config.mts`, setup in `tests/setup.ts`. No E2E runner is installed yet.

## Where

- Unit tests mirror `src/`: `tests/unit/lib/utils.test.ts`, `tests/unit/features/<module>/<entity>-schema.test.ts`.
- Colocated `src/**/*.test.ts(x)` is also picked up; prefer `tests/unit/` for consistency.

## What every module must test

1. **Form schema**: one valid case, and one failing case per rule with the exact Vietnamese message.
2. **Status transitions** (P4): every allowed transition passes, a forbidden one fails.
3. **Domain helpers**: formatters and validators (CCCD, phone, tax code, VND) with edge cases.
4. **Calculations**: payroll formulas, attendance summaries, insurance amounts, with fixed inputs and the legal parameters passed in (never read from current date).
5. **Components with logic** (filters, bulk selection, form error display): render with Testing Library, query by role and label, assert what the user sees.

## Style

- Query by role/label/text (`getByRole("button", { name: "Lưu thay đổi" })`), not by class or test id.
- No snapshot tests of whole pages.
- Freeze time with `vi.setSystemTime` for anything date-based (contract expiry, reminders).
- Server actions: test the validation branch and the result shape by mocking the service module with `vi.mock`.
