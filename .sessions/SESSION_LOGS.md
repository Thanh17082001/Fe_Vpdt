# Session logs

Rolling log of the last 5 sessions. Drop the oldest when adding a sixth.

---

### [Session 02] 21/11/2026: Example CRUD scaffold

- Built the `examples` module: types, service, server actions, table, form, detail pages.

---

### [Session 03] 23/11/2026: CRUD modal, KPI metrics, hydration fixes

- Quick-edit modal, KPI cards with a mini bar chart, `formatNumber`/`formatCurrency` to stop hydration mismatches.

---

### [Session 04] 25/11/2026: AGENT.md and session files

- Wrote the Vietnamese `AGENT.md` (3-stage workflow, UI references, table checklist) and the two-file `.sessions/` policy.

---

### [Session 05] 17/12/2026: Senior-grade config and tooling

- Security: Next 15.1.7 → 15.5.31, Zod 3 → 4, postcss override; audit 0.
- Tooling: ESLint 9, Prettier + tailwind plugin, Vitest + Testing Library, GitHub Actions CI, `npm run check`.
- Fixed silent CSS bugs: OKLCH opacity modifiers (`color-mix`), unregistered `tailwindcss-animate`, Tailwind v4-only classes.
- Code: removed `any`, hardcoded URLs → `ROUTES`, shared `ActionResult<T>`, `useIsMounted`, `next/image`.
- Git: initialized, first commit pushed to `Thanh17082001/Fe_Vpdt` (`main`).

---

### [Session 06] 17/12/2026: Feature spec and English rule set

- Analyzed the owner's 128-row feature table → `docs/01-architecture/features.md` (Vietnamese): module/feature IDs, routes, patterns P1–P7, shared capabilities, duplicates and misplaced rows, 9 open questions, 7-phase roadmap.
- Rewrote `CLAUDE.md` in English; added 10 rule files in `.claude/rules/`; `AGENT.md` reduced to a pointer.
