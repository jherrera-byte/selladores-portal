# Selladores Cobian — Design tokens & patterns

This is the source of truth for visual decisions in the portal. The runtime
tokens live in `app/globals.css` (CSS variables) and `tailwind.config.ts`
(Tailwind color/shadow extensions). This doc explains what each token means
and where to use it so the look stays coherent.

## Brand

The brand color is the **deep forest green** of the Cobian wordmark, paired
with a silver/gray mark above. Everything in the portal is built around this
green — never re-introduce navy.

| Token            | HSL              | Hex      | Use                                            |
|------------------|------------------|----------|------------------------------------------------|
| `--brand`        | `150 46% 22%`    | `#1F5C3F`| Primary buttons, links, focus rings, logo green |
| `--brand-dark`   | `150 50% 14%`    | `#123724`| Split-panel gradients, hero overlays            |
| `--brand-soft`   | `150 38% 94%`    | `#EAF3EE`| Hover tints, chip backgrounds, inspection icons |

Tailwind classes: `bg-brand`, `text-brand`, `bg-brand-soft`, `bg-brand-dark`,
`text-brand-foreground`.

## Semantic colors

Use semantic tokens for status/state, never raw `red-500` / `green-500`. Pair
with an icon or label — never color-only — so color-blind users can read state.

| Token       | Hex      | Use                                                  |
|-------------|----------|------------------------------------------------------|
| `--success` | `#22A36A`| `Vigente` warranty, ticket `cerrado`, success toasts |
| `--warning` | `#F59E0B`| `Por vencer` warranty (with pulse), ticket `programado`, admin stripe |
| `--danger`  | `#DC2626`| `Vencida`, urgent priority, destructive actions      |
| `--info`    | `#1D7AF2`| Ticket `abierto`, system notes                       |

Ticket status badge variants live in `components/ticket-badges.tsx`:

- `abierto` → `info`     (blue)
- `programado` → `warning` (amber)
- `en_progreso` → `purple`
- `cerrado` → `success`  (emerald)

## Manufacturer brand colors

These are real trademark colors. Don't recolor without checking the brand's
guidance. Helper: `getManufacturerStyle()` in `lib/brand-colors.ts`. Pair the
color with the manufacturer name text in every use.

| Manufacturer | Background | Text       |
|--------------|-----------|------------|
| Sika         | `#FFC709` | `#1A1300`  |
| Soprema      | `#E30613` | `#FFFFFF`  |
| IKO          | `#7A1F2B` | `#FFFFFF`  |
| Other / unknown | `#E2E8F0` | `#0F172A` |

## Typography

- Family: **Inter** (loaded via `next/font/google` in `app/layout.tsx`).
- Fallback: system UI stack.
- Features enabled: `rlig`, `calt`, `ss01`, `cv11` (clean lowercase `a`/`g`).

Scale (Tailwind classes — keep this short list, don't invent new sizes):

| Class       | Use                                          |
|-------------|----------------------------------------------|
| `text-3xl`  | Page H1 (`tracking-tight`, `font-semibold`)  |
| `text-xl`   | Section H2 (`tracking-tight`, `font-semibold`)|
| `text-base` | Card titles, primary body                    |
| `text-sm`   | Body, table cells, inputs                    |
| `text-xs`   | Meta info, labels, captions                  |
| `text-[10px]` + `tracking-wider` + `uppercase` | Eyebrow labels above stats |

H1/H2 use `tracking-tight` (`-0.011em`-ish); body never tightens.

## Spacing

- Page-level `space-y-8` to `space-y-10` between major sections.
- Card content `p-5` or `p-6` (cards on detail pages use `p-6`).
- Stat cards: `p-6`, icon top-right, value `text-4xl`.
- Section header → content gap: `space-y-3` (with eyebrow) or `space-y-4`.
- Form fields: `space-y-2` per field, `space-y-4` between fields.

## Radius

`--radius: 0.6rem` (`rounded-lg`). All elevated surfaces use `lg`. Pills/badges
use `rounded-full` (default) or `rounded-md` (manufacturer badges, which need
to feel more like labels than chips).

## Shadows

| Class         | Use                                                       |
|---------------|-----------------------------------------------------------|
| `shadow-soft` | Floating chips / overlay badges on photo hero             |
| `shadow-card` | Default card resting state (replaces `shadow-sm`)         |
| `shadow-lift` | Card hover via `.card-lift` (also lifts -0.5 translate-y) |

Never use Tailwind's default `shadow-md` / `shadow-lg` directly — they're too
heavy for the restrained aesthetic.

## Components & patterns

| Pattern                      | Component                                | File                                          |
|------------------------------|------------------------------------------|-----------------------------------------------|
| Logo (responsive, tonal)     | `<BrandMark tone size />`                | `components/brand-mark.tsx`                   |
| Auth split-pane              | `<AuthSplitShell tagline />`             | `components/auth-split-shell.tsx`             |
| Stat card                    | `<StatCard icon label value unit />`     | `components/stat-card.tsx`                    |
| Property card (grid item)    | `<PropertyCard property href />`         | `components/property-card.tsx`                |
| Warranty status badge        | `<WarrantyBadge expiryDate />`           | `components/warranty-badge.tsx`               |
| Warranty timeline            | `<WarrantyTimeline ... />`               | `components/warranty-timeline.tsx`            |
| Manufacturer chip            | `<ManufacturerBadge manufacturer />`     | `components/manufacturer-badge.tsx`           |
| Ticket status/priority pill  | `<TicketStatusBadge />` / `<TicketPriorityBadge />` | `components/ticket-badges.tsx`     |
| Chat-style comment thread    | `<TicketCommentThread comments variant />` | `components/ticket-comment-thread.tsx`      |

## Logo usage

- The logo is served from `/public/brand/cobian-logo.png` (342×147, ~2.33:1).
- **The current source PNG has an opaque white background**, not transparency.
  As a result, the `.logo-invert` utility / `tone="light"` prop produces a
  solid white block and is unusable until we receive a transparent variant.
- On light surfaces (header, mobile auth fallback): render natively
  (`tone="dark"`, no filter). The white BG blends with the white header.
- On dark / brand-green surfaces (auth split panel hero): wrap the logo in a
  white rounded plate — a deliberate "lockup" pattern (Stripe / Mercury). This
  is implemented in `components/auth-split-shell.tsx`.
- In tight circular containers (comment-thread staff avatar), don't use the
  logo image — use the **"SC" monogram** on a `bg-brand` disc. The wordmark
  doesn't fit cleanly in a 36px round.
- When a transparent PNG / SVG arrives, drop it at the same path and the
  `tone="light"` codepath will Just Work.
- Always include `alt="Selladores Cobian"`.
- Header size: `md` (~36px). Auth lockup: `lg` (~56px) inside white plate.

## Accessibility checklist

- All interactive elements get a visible focus ring (`:focus-visible` in
  `globals.css` applies a 2px ring offset).
- Color contrast: foreground 4.5:1, large text 3:1, badge bg+text always passes
  WCAG AA.
- Never color-only — pair with icon or text. Warranty pulse + amber, manufacturer
  text + color, etc.
- All form fields have an associated `<Label htmlFor>`.
- All photo `<img>` have an alt; decorative gradients use `aria-hidden`.
- Breadcrumbs use `<nav aria-label="Breadcrumb">`.

## Animations

Restraint is the rule:

- `.card-lift` — `-0.5` translate-y + lift shadow on hover (200ms).
- `.animate-brand-pulse` — 2.4s ease-in-out fade between 0.65 and 1 opacity,
  used only on the "Por vencer" warranty badge and the today-marker on the
  warranty timeline.
- Tailwind `transition-colors` on link/nav hover.
- No Lottie, no Framer Motion, no parallax, no scroll-triggered reveals.

## Out-of-scope styling decisions

- **No dark mode.** B2B daytime portal; we don't ship the toggle or the dark
  CSS variables.
- **No marketing landing.** Everything behind the auth wall.
- **No display serif.** Linear/Stripe aesthetic — pure Inter throughout.
- **No raw hex colors in components.** Always go through tokens (Tailwind class
  or the `emailTokens` export for email templates).
