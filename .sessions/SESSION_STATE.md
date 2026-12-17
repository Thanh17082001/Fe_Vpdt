# Session state

> **Updated:** 17/12/2026 (GMT+7)
> **Dev server:** `npm run dev` → http://localhost:3008 (source: `D:\DU-AN\nextjs-enterprise-template`)
> **Repo:** https://github.com/Thanh17082001/Fe_Vpdt (branch `main`; pushes as `Thanh17082001`, pinned in `.git/config`)
> **Stack:** Next 15.5.31, React 19, Tailwind 3.4, Zod 4, ESLint 9, Vitest. `npm audit`: 0.
> **Health:** `npm run check` green. Browser console not re-verified by hand since the config refactor.

## Product

FLUX E-Office: Vietnamese HRM + e-office suite. Spec with module/feature IDs, routes, patterns and roadmap:
`docs/01-architecture/features.md`. Agent rules: `CLAUDE.md` + `.claude/rules/` (English).

## Done

- **Design system**: 6 OKLCH presets, light/dark, Inter + JetBrains Mono, 5px scrollbar, hydration-safe formatters.
- **`examples` reference CRUD module**: 8-feature table, modal + page forms, detail, KPI chart, Excel/CSV/PDF export.
- **`auth` UI**: split-screen login/register with mock server actions and Zod validation.
- **Tooling**: ESLint flat config, Prettier, Vitest (6 tests), GitHub Actions CI, strict tsconfig, validated env, security headers.
- **Docs**: feature spec (24 modules, ~130 feature IDs, 10 shared capabilities, 9 open questions) and 10 rule files.

## Product modules built

None yet. All feature IDs in the spec are open.

## Open questions for the owner

See spec §5 (Q1–Q9). Most urgent: Q8 (is there a backend API?) and Q9 (single company or multi-company?).

## Backlog

1. **Phase 0, foundation**: `components/ui` primitives (Radix + cva), shared DataTable on TanStack, navigation config from `ROUTES` + permissions, `formatVND`/`formatDate`/validators, remove template commerce menu and leftovers.
2. **Phase 1, SYS**: org units tree (SYS-01), positions (SYS-02), catalogs (SYS-03), roles and accounts (SYS-06/07).
3. **Phase 1, HR**: employees P1 module (HR-01) with profile tabs (HR-03..09).
4. Answer spec questions Q8 and Q9 before phase 1 data modeling.
