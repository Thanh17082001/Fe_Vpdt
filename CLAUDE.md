# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

FLUX Enterprise Admin Dashboard: a Next.js 15 App Router template (React 19, Tailwind 3, Radix, TanStack Table, Recharts, Zod, Sonner, three.js). `AGENT.md` is the full project spec, in Vietnamese. This file summarizes it. If the two disagree, `AGENT.md` wins.

## Commands

```bash
npm run dev          # next dev on port 3008
npm run check        # format:check + lint + type-check + test + build: the pre-delivery gate (CI runs the same)
npm run lint         # eslint 9 flat config, --max-warnings=0
npm run lint:fix
npm run format       # prettier + tailwind class sorting
npm run type-check   # tsc --noEmit (strict + noUncheckedIndexedAccess)
npm run test         # vitest (jsdom, Testing Library); tests live in tests/unit/** or src/**/*.test.ts(x)
npx vitest run tests/unit/lib/utils.test.ts   # a single test file
```

- No E2E setup yet (Playwright not installed).
- Env: copy `.env.example` to `.env.local`. Use `clientEnv` (NEXT_PUBLIC_*) or `serverEnv` (server only) from `@/lib/env`; never read `process.env` directly.
- Server Actions return `ActionResult<T>` from `@/types/action`. Field errors come from `z.flattenError(error).fieldErrors` (zod 4).
- Gate client-only UI (charts, window reads) with `useIsMounted()` from `@/hooks/use-is-mounted`.
- Tailwind 3: `primary`, `accent` and `ring` are OKLCH tokens wrapped with `color-mix`, so `/opacity` modifiers work. Do not use v4-only syntax such as `bg-linear-*`. `shadow-xs` and `blur-xs` are defined in `tailwind.config.ts`.

## Required workflow (from AGENT.md)

1. **Session start:** read `.sessions/SESSION_STATE.md` and briefly tell the user what was done last time and where things stand.
2. **Plan first:** analyze the request, propose UI/UX options with reasons (references: Vercel/Geist, Linear/Raycast, Stripe/Supabase, shadcn/Radix), then **stop and wait for user confirmation before writing code**.
3. **Execute** using the feature-first layering below.
4. **Before handing off:** run `npm run build`, check the browser console is clean (no hydration errors), check light and dark mode, and take a screenshot as evidence. Then update `.sessions/`.

`.sessions/` has exactly two files. Never add more.

- `SESSION_STATE.md`: overwritten in place and kept under 150 lines. It holds the current system picture, finished modules, the running port and a backlog of 3-5 items.
- `SESSION_LOGS.md`: a rolling log of the last 5 sessions at most. Drop the oldest entry when adding a sixth.

## Architecture

**Routing (`src/app/`)** has two route groups, each with its own layout:

- `(auth)` holds login and register.
- `(dashboard)` holds the sidebar/header shell plus the module pages.

Route files stay thin. They load initial data on the server and render a component from `features/`.

Every CRUD module follows the pattern in `app/(dashboard)/examples/`:

- `list/page.tsx` renders the Table.
- `new/page.tsx` renders `Form mode="create"`.
- `[id]/page.tsx` renders the Detail view.
- `[id]/edit/page.tsx` renders `Form mode="edit"`.

**Features (`src/features/<module>/`)**: `src/features/examples` is the gold-standard module. Copy it when adding a new domain such as products, orders or users. Each module has four layers:

- `types/`: Zod schemas for the entity and form, with TS types from `z.infer`.
- `services/`: the data access layer, with no React. It must expose `getAll`, `getById`, `create`, `update`, `delete` and `bulkDelete`, and use `fetch` with `next: { revalidate: 60 }`. The examples service currently mocks data: JSONPlaceholder plus a module-level in-memory cache.
- `actions/`: server actions. The file starts with `"use server"`, re-validates input with `safeParse()`, calls `revalidatePath()` after each mutation, and returns `{ success, message?, errors?: Record<string, string[]>, data? }`.
- `components/`:
  - table
  - form, offered both as a modal dialog on the table and as separate `/new` and `/[id]/edit` pages
  - detail
  - kpi-metrics

  Forms need an `isPending` spinner, red inline errors under each field, and Sonner toasts.

- `utils/`: module helpers, such as the Excel/CSV/PDF export in `export-utils.ts`.

**Shared code:**

- `src/components/`: layout (header, sidebar, theme customizer), ui, data-display, feedback.
- `src/providers/`: theme mode (`next-themes`, `.dark` class) and theme color (the `data-color-preset` attribute on `<html>`).
- `src/lib/`: `env.ts`, `utils.ts` and `constants/routes.ts`.

Import from `src` with the `@/` alias.

## Rules that are easy to break

- **No hardcoded URLs.** Use `ROUTES` from `@/lib/constants/routes`, e.g. `ROUTES.DASHBOARD.EXAMPLES.EDIT(id)`, and add new routes there.
- **Env vars** must be declared in the Zod schema in `src/lib/env.ts`.
- **Hydration safety:**
  - Never call `toLocaleString()` in JSX. Use `formatNumber` / `formatCurrency` from `@/lib/utils` instead.
  - Render Recharts charts only after an `isMounted` check.
  - The inline script in the root layout and `CleanExtensionAttributes` strip browser-extension attributes (`bis_skin_checked`, `bis_register`) before hydration. Keep both.
- **Data tables** need all 8 of these features:
  1. `h-10` sentence-case headers with sort buttons
  2. segmented status filter tabs with count badges
  3. search with a clear button, plus a category filter
  4. row and select-all checkboxes with a bulk delete
  5. a toggle-columns popover
  6. a `···` row menu: view, quick edit in a modal, edit page, delete with confirm
  7. export to Excel, CSV (UTF-8 BOM) and PDF (A4 landscape)
  8. pagination with 5/10/15 rows per page, "Showing X to Y of Z", page numbers and prev/next
- **Design tokens:**
  - Fonts: Inter for UI. JetBrains Mono (`.font-mono`) for IDs, money, counts and dates.
  - Colors: OKLCH CSS variables driven by `--preset-c` and `--preset-h`. The six presets are emerald, blue, violet, rose, orange and slate.
  - Scrollbar: 5px with a rounded, translucent thumb.
  - Every UI must look right in both light and dark mode.
