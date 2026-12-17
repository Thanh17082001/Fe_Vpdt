# CLAUDE.md

Guidance for Claude Code (and any other coding agent) working in this repository.

## Product

**FLUX E-Office**: a Vietnamese HRM and electronic office suite (HR records, labor contracts, insurance, decisions, attendance, leave requests, payroll, tasks, workflows, projects, calendar, assets, documents, digital signing, intranet, chat, reports, dashboards).

- Feature spec, module IDs, routes, patterns, roadmap and open questions: `docs/01-architecture/features.md`. It is the source of truth for **what** to build.
- This file and `.claude/rules/` are the source of truth for **how** to build it.
- The repo is front end only. Services return mock data until a backend exists.

## Stack

Next.js 15.5 App Router · React 19 · TypeScript (strict, `noUncheckedIndexedAccess`) · Tailwind CSS 3.4 · Radix + cva · TanStack Table · Zod 4 · Sonner · Recharts · lucide-react · three.js (auth scene) · Vitest + Testing Library · ESLint 9 + Prettier.

## Commands

```bash
npm run dev            # http://localhost:3008
npm run check          # format:check + lint + type-check + test + build: the pre-delivery gate (CI runs the same)
npm run lint           # eslint, --max-warnings=0
npm run lint:fix
npm run format         # prettier + tailwind class sorting
npm run type-check
npm run test           # vitest run
npx vitest run tests/unit/lib/utils.test.ts   # one file
```

Env: copy `.env.example` to `.env.local`. Every variable is declared and validated in `src/lib/env.ts`.

## Rules

Read the rule files before working in the area they cover. Files with `paths` frontmatter load automatically when matching files are touched.

| File                                   | Covers                                                                                      |
| -------------------------------------- | ------------------------------------------------------------------------------------------- |
| `.claude/rules/workflow.md`            | Session start, plan-before-code gate, hand-off checklist, `.sessions/`, git, language       |
| `.claude/rules/architecture.md`        | Folder layers, dependency direction, module slugs, server vs client, constants              |
| `.claude/rules/crud-module.md`         | Building a module from `src/features/examples`, patterns P1–P7, page files, status machines |
| `.claude/rules/data-layer.md`          | Zod types, services, server actions, pagination, mock phase                                 |
| `.claude/rules/forms.md`               | Modal + page forms, pending state, inline errors, toasts, layout                            |
| `.claude/rules/data-table.md`          | The 8 required table features, URL state, empty/loading states                              |
| `.claude/rules/ui-styling.md`          | Design tokens, Tailwind 3 limits, primitives, a11y, dark mode, hydration safety             |
| `.claude/rules/shared-capabilities.md` | Approval, print, sign, attachments, notifications, import/export, comments, timeline, RBAC  |
| `.claude/rules/vietnam-hr-domain.md`   | VND/date formats, ID validation, addresses, legal parameters, records, terminology          |
| `.claude/rules/testing.md`             | What to test per module and how                                                             |

## Non-negotiables

The rules that break most often. Details are in the rule files.

1. **Plan first.** New modules and screens: map to feature IDs, propose UI options, wait for the user's confirmation before coding.
2. **Clone the gold standard.** New modules copy `src/features/examples` (types → services → actions → components), with the deliberate differences listed in `crud-module.md`.
3. **No hardcoded URLs.** Use `ROUTES` from `@/lib/constants/routes` everywhere, including `revalidatePath`.
4. **No `any`, no `process.env`, no `toLocaleString` in JSX.** Use `serverEnv`/`clientEnv` and the shared formatters.
5. **Build each shared capability once** (`CAP-*`); never copy approval, print, sign or attachment logic into a module.
6. **Legal parameters are data.** Insurance rates, tax deductions, minimum wage, holidays: settings with an effective date, never constants.
7. **Both themes, all presets, three widths.** Every screen is checked in light and dark, across color presets, at 375/768/1440.
8. **`npm run check` is green** before hand-off, and `.sessions/` is updated.

## Current state

- Done: design system (6 OKLCH presets, light/dark), `examples` CRUD reference module, `auth` (login/register UI with mock actions), project tooling and CI.
- Not built yet (roadmap phase 0): shared UI primitives in `components/ui`, shared DataTable, navigation config, permissions, `formatVND`/`formatDate`, shared capabilities. Check before assuming a helper or component exists.
- The sidebar still shows the template's commerce menu, and `features/analytics` / `features/orders` are template leftovers.
- Latest status and backlog: `.sessions/SESSION_STATE.md`.
