---
paths:
  - "src/**/*.tsx"
  - "src/styles/**"
  - "tailwind.config.ts"
---

# UI, styling and hydration safety

## Design tokens

- Fonts: Inter (`font-sans`) for UI; JetBrains Mono (`font-mono`) for IDs, codes, money, counts and dates.
- Colors: semantic tokens only (`bg-background`, `text-foreground`, `bg-card`, `text-muted-foreground`, `border-border`, `bg-primary`, `text-destructive`…). No raw hex or Tailwind palette colors for surfaces and text. Palette colors are fine for status badges when they have a dark-mode variant (`bg-amber-500/10 text-amber-700 dark:text-amber-400`).
- `--primary`, `--accent`, `--ring` are OKLCH and driven by `--preset-c` / `--preset-h`. Six presets: emerald, blue, violet, rose, orange, slate. Every screen must look right in all six.
- Opacity modifiers on those tokens (`bg-primary/10`) work through `color-mix` in `tailwind.config.ts`. Keep that wrapper when adding OKLCH tokens.
- Scrollbar: 5px, rounded translucent thumb (already global).

## Tailwind version

This project runs **Tailwind 3.4**. Do not use v4-only syntax: `bg-linear-*`, `bg-radial-*`, `@theme`, `size-*` on old utilities, `shadow-2xs`. `shadow-xs` and `blur-xs` exist only because they are defined in `tailwind.config.ts`.

Merge classes with `cn()` from `@/lib/utils`. Variants with `cva`. Prettier sorts class order; do not hand-sort.

## Components

- Primitives go in `src/components/ui`, built on Radix (dialog, dropdown, popover, select, tabs, tooltip, checkbox) + `cva`, shadcn-style. A feature component never re-implements a primitive with raw markup.
- Icons: `lucide-react` only, `size-4` in dense UI, `aria-hidden` unless the icon is the only content (then add `aria-label`).
- Every interactive element is keyboard reachable with a visible `focus-visible` ring. Dialogs trap focus and close on Escape.
- Touch targets ≥ 36px on mobile.
- Status shown by color is also shown by text or icon (color-blind safe).

## Light and dark

- `next-themes` with the `.dark` class. Test every screen in both.
- No text below 4.5:1 contrast. Borders must stay visible in dark mode (`border-border`, not `border-white/5`).

## Hydration safety

- Never call `toLocaleString`, `toLocaleDateString` or `Intl.*` directly in JSX. Use `formatNumber`, `formatCurrency` / `formatVND`, `formatDate` from `@/lib/utils`. ESLint blocks `toLocaleString`.
- No `Date.now()`, `Math.random()` or `new Date()` during render of server-rendered output. Compute on the server and pass down, or render after mount.
- Client-only UI (Recharts, anything reading `window`, `localStorage`, `matchMedia`) renders behind `useIsMounted()` from `@/hooks/use-is-mounted`, with a same-size skeleton before mount.
- Keep the inline script in `src/app/layout.tsx` and `CleanExtensionAttributes`: they strip browser-extension attributes before hydration.
- `suppressHydrationWarning` only on `<html>` and `<body>`, nowhere else.

## Responsive

- Mobile first. Check 375 / 768 / 1440.
- Sidebar collapses to a sheet below `lg`. Tables scroll horizontally; forms drop to one column.
