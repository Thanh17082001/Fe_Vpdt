# Architecture

## Layers

```
src/
├── app/                      # Routing only. Thin server components.
│   ├── (auth)/               # login, register, forgot-password
│   └── (dashboard)/          # app shell (sidebar + header) and every module
├── features/<module>/        # Business modules. One folder per module slug.
├── components/
│   ├── ui/                   # Design-system primitives (Button, Input, Dialog, …). No business logic.
│   ├── data-display/         # Generic display blocks (KPI card, hero, empty state, timeline)
│   ├── feedback/             # Toasts, confirm dialog, error/loading states
│   ├── layout/               # Header, sidebar, theme customizer
│   └── shared/               # Shared capabilities UI (attachments, comments, approval timeline, …)
├── hooks/                    # Generic React hooks (useIsMounted, useDebounce, …)
├── lib/                      # Framework-agnostic helpers: env, utils, constants (routes, navigation, permissions)
├── providers/                # Context providers (theme mode, theme color, …)
├── types/                    # Cross-module types (ActionResult, Paginated<T>, …)
└── styles/                   # globals.css, tokens
```

## Dependency direction

Imports may only point **down** this list. Lint and review must reject the reverse.

1. `app/` → `features/`, `components/`, `lib/`
2. `features/<a>/components` → own module, `components/`, `hooks/`, `lib/`, `types/`
3. `features/<a>/actions` → own `services/` and `types/`, `lib/`, `types/`
4. `features/<a>/services` → own `types/`, `lib/`, `types/`. **No React, no `next/navigation`.**
5. `components/`, `hooks/`, `lib/`, `types/` → never import from `features/`.

Cross-module rules:

- A module may import another module's **`types/`** and **`services/`** (read data it depends on, e.g. `contracts` reads `employees`).
- A module must **not** import another module's `components/` or `actions/`. If two modules need the same UI, move it to `components/shared/`.
- Dependencies follow the module map in `docs/01-architecture/features.md` §2 (HR is the source; downstream modules read from it). No cycles.

## Module folder

Clone `src/features/examples` (the gold standard). Full layout and naming: `.claude/rules/crud-module.md`.

```
features/<module>/
├── types/index.ts            # Zod schemas + z.infer types + constants (status lists, labels)
├── services/<entity>-service.ts
├── actions/<entity>-actions.ts
├── components/<entity>-*.tsx
├── utils/                    # Module-only helpers (export columns, mappers)
└── hooks/                    # Module-only client hooks (optional)
```

A module with several entities (e.g. `contracts` has contracts, contract types, appendices) keeps one folder, with one service/actions/types file per entity: `contract-service.ts`, `contract-type-service.ts`.

## Module slugs

Use the slugs and routes from the spec. Group HR sub-modules under `/hr/*` in routes, but keep flat feature folders:

| Spec       | Feature folder           | Route base                 |
| ---------- | ------------------------ | -------------------------- |
| SYS        | `admin`                  | `/admin`                   |
| HR         | `employees`              | `/hr/employees`            |
| CTR        | `contracts`              | `/hr/contracts`            |
| INS        | `insurance`              | `/hr/insurance`            |
| DEC        | `decisions`              | `/hr/decisions`            |
| ATT        | `attendance`             | `/attendance`              |
| REQ        | `requests`               | `/requests`                |
| PAY        | `payroll`                | `/payroll`                 |
| TSK        | `tasks`                  | `/tasks`                   |
| WFL        | `workflows`              | `/workflows`               |
| PRJ        | `projects`               | `/projects`                |
| CAL        | `calendar`               | `/calendar`                |
| AST        | `assets`                 | `/assets`                  |
| DOC        | `documents`              | `/documents`               |
| SIG        | `e-sign`                 | `/e-sign`                  |
| NEWS       | `intranet`               | `/intranet`                |
| CHAT       | `chat`                   | `/chat`                    |
| RPT / DSH  | `reports` / `dashboards` | `/reports` / `/dashboards` |
| SUP / AUTO | `support` / `automation` | `/support` / `/automation` |

Template leftovers (`analytics`, `orders`, commerce menu items in the sidebar) are not part of the product. Remove them when the real navigation is built.

## Server vs client

- Default to Server Components. Add `"use client"` only to the smallest component that needs state, effects, browser APIs or event handlers.
- Pages fetch initial data on the server through the module service and pass it as props.
- Never import a service into a client component. Client code mutates through server actions only.
- `src/lib/env.ts`: `clientEnv` anywhere, `serverEnv` only in services, actions and route handlers. Never read `process.env` directly.

## Constants

- Routes: `ROUTES` in `src/lib/constants/routes.ts`. No string URLs anywhere else, including `revalidatePath`, `router.push`, `<Link href>` and sidebar items.
- Navigation: sidebar groups live in one config file (`src/lib/constants/navigation.ts`) built from `ROUTES` and permission keys. Not inline in the sidebar component.
- Permissions: keys `<module>.<action>` (e.g. `employees.update`) in `src/lib/constants/permissions.ts`.
