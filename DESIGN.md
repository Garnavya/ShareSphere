# Design System — ShareSphere

## Visual Direction

**Personality:** Trustworthy, hyper-local campus & neighborhood resource-sharing utility. Clean paper-slate surfaces with restrained trust navy, sustainable teal, and warm amber status cues.

## Color Tokens (`client/src/index.css`)

| Token | Value | Purpose |
|---|---|---|
| `--color-bg` | `#f6f8fa` | App canvas background |
| `--color-surface` | `#ffffff` | Cards, navigation bar, modals |
| `--color-surface-muted` | `#edf2f6` | Secondary containers, skeletons, dividers |
| `--color-border` | `#d4dde7` | Full card and control borders |
| `--color-border-strong` | `#9fb0c2` | Hover border emphasis |
| `--color-fg` | `#0f172a` | Primary headings and body text |
| `--color-fg-muted` | `#475569` | Secondary labels and metadata |
| `--color-fg-subtle` | `#64748b` | Supporting captions |
| `--color-primary` | `#0f4c81` | Primary CTAs, active nav, trust links |
| `--color-primary-hover` | `#0a3861` | Primary button hover |
| `--color-primary-soft` | `#e6f0f8` | Active nav pill, info/OTP highlights |
| `--color-secondary` | `#0f766e` | Free-to-borrow & completion accents |
| `--color-accent` | `#b45309` | Pending / Delivery Partner / Notification counts |
| `--color-danger` | `#dc2626` | Errors, destructive actions, moderation |

## Typography (`client/index.html`, `client/tailwind.config.js`)

- **Primary Sans:** `Manrope` (weights 400, 500, 600, 700 — capped at `font-bold`)
- **Data Monospace:** `JetBrains Mono` (`font-mono-data`, `tabular-nums`) for OTP codes, prices (`₹`), date windows, and dashboard KPIs
- **Wrapping:** `text-wrap: balance` on headings (`h1–h4`), `text-wrap: pretty` on paragraphs

## Motion Tokens (`client/src/index.css`)

- `--ease-out`: `cubic-bezier(0.23, 1, 0.32, 1)`
- `--ease-drawer`: `cubic-bezier(0.32, 0.72, 0, 1)`
- `--duration-fast`: `160ms` (color, opacity, transform)
- Press feedback: `.ui-press:active` scales to `0.98`
- Hover lift: gated via `@media (hover: hover) and (pointer: fine)`
- Reduced motion: `@media (prefers-reduced-motion: reduce)` collapses transitions and removes transform motion while preserving instant readability (including `Home.jsx` tagline reveal).

## Shared Component Primitives (`client/src/components/common/UI.jsx`)

- `Button` (`primary`, `secondary`, `teal`, `danger`, `ghost`; `sm`, `md`, `lg`)
- `Badge` / `StatusBadge` (status pills with text labels, never color-only)
- `FormField` / `Input` / `Select` (auto-bound `htmlFor`/`id`, `aria-invalid`, inline errors)
- `Modal` (`role="dialog"`, `aria-modal="true"`, `Esc` and backdrop close)
- `EmptyState`, `SkeletonCard`
- `AlertProvider` / `useAlert` (`aria-live` toast notifications)
