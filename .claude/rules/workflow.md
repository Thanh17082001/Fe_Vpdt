# Workflow

How work is done in this repo, from session start to hand-off.

## 1. Session start

1. Read `.sessions/SESSION_STATE.md`.
2. Tell the user in 3–5 lines what was done last time and where things stand.
3. Then take the request.

## 2. Plan before code (features and modules)

For any new module, screen or cross-cutting change:

1. Map the request to feature IDs in `docs/01-architecture/features.md` (e.g. `HR-01`, `CTR-03`). If a feature is not in the spec, propose adding it there first.
2. State the screen **pattern** (P1–P7, see the spec) and which shared capabilities (`CAP-*`) it uses.
3. Propose UI/UX options with a reason for each. References: Vercel/Geist (density, contrast), Linear/Raycast (keyboard, ⌘K, micro-interactions), Stripe/Supabase (data-dense tables, filters), shadcn/Radix (accessible primitives). Never copy one template blindly.
4. List open questions that change the build. **Stop and wait for the user's confirmation** before writing code.

Small fixes, refactors the user asked for, and config work do not need this gate.

## 3. Execute

- Follow `.claude/rules/architecture.md` and `.claude/rules/crud-module.md`.
- Build shared capabilities once in their home (see `.claude/rules/shared-capabilities.md`); never fork a copy inside a module.

## 4. Before hand-off

All must hold. Report any that could not be checked; do not claim them.

- [ ] `npm run check` passes (format, lint with 0 warnings, strict type-check, tests, build).
- [ ] Browser console is clean on every touched route: no hydration warnings, no runtime errors.
- [ ] Light and dark mode both checked, plus at least two color presets.
- [ ] Layout holds at 375px, 768px and 1440px.
- [ ] Screenshot taken as evidence when a browser tool is available.
- [ ] `docs/01-architecture/features.md` updated if scope changed.
- [ ] `.sessions/` updated (below).

## 5. Session files

`.sessions/` holds exactly two files. Never add more. Write them in English.

- `SESSION_STATE.md`: overwritten in place, under 150 lines. Current system picture, finished modules (by feature ID), dev port, a backlog of 3–5 items.
- `SESSION_LOGS.md`: rolling log of the last 5 sessions. Drop the oldest when adding a sixth.

## 6. Git

- Branch from `main`: `feat/<module>-<short-desc>`, `fix/...`, `chore/...`, `docs/...`.
- Conventional Commits with the module as scope: `feat(hr): add employee status transitions [HR-01]`.
- One logical change per commit. Never commit `.env*` (except `.env.example`), `.codegraph/`, build output.
- This repo's `origin` pushes as the GitHub user `Thanh17082001` (pinned in `.git/config`). Do not change the global git or `gh` account: other projects on this machine use `AMICS-DEV`.

## 7. Language

- Code, comments, commit messages, rules and session files: English.
- UI copy: Vietnamese, with correct diacritics.
- Feature spec (`docs/01-architecture/features.md`): Vietnamese, with English IDs, slugs and routes.
- Replies to the user in chat: Vietnamese.
