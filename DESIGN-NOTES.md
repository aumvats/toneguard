# Design Notes — ToneGuard

## Design System Applied
- Color tokens: ✅ all match spec (primary #0D9488, bg #FAFAF9, surface #FFFFFF, border #E7E5E4, text-primary #1C1917, text-secondary #78716C, accent #0F766E, success #10B981, error #EF4444, warning #F59E0B)
- Typography: ✅ Plus Jakarta Sans for headings, Inter for body. h1 fixed to 2rem/700, h2 to 1.5rem/600, h3 to 1.125rem/600, body set to 15px with 1.6 line-height per spec.
- Spacing: ✅ 4px base unit respected throughout. Consistent padding scale (p-4, p-5, p-6 = 16/20/24px).
- Border radii: ✅ sm 4px, md 8px, lg 12px, full 9999px all via Tailwind v4 theme tokens.
- Animations: ✅ fast 120ms, normal 200ms, slow 350ms all ease-out. Added stagger delays, fade-in-up for page load reveals, shimmer skeleton animation.

## Changes Made
1. **globals.css** — Set body font-size to 15px (0.9375rem) with 1.6 line-height per spec. Added `fade-in-up` animation for staggered page reveals. Added `skeleton-shimmer` animation to replace basic pulse. Added stagger delay classes (stagger-1 through stagger-6 at 80ms intervals). Added smooth scrollbar styling for desktop.
2. **Button.tsx** — Added `focus-visible:ring-2` with primary/50 color and offset for accessibility. Added `active:scale-[0.97]` for button press feedback. Changed `transition-colors` to `transition-all` to support scale. Added `shadow-sm` to primary variant with `hover:shadow-md`.
3. **Header.tsx** — Added responsive mobile hamburger menu (hidden on sm+, visible below). Mobile dropdown animates in with `fade-in`. Active nav links get `bg-primary/5` highlight on mobile. Menu auto-closes on route change.
4. **page.tsx (Landing)** — Fixed h1 from `text-3xl/4xl` to `text-[2rem]` per spec. Fixed h2s from `font-bold` to `font-semibold` (weight 600 per spec). Fixed h3 from `text-base` to `text-[1.125rem]`. Added staggered entrance animations to hero, features, testimonials. Feature cards get hover shadow-md + border color shift. Increased section vertical padding on desktop.
5. **analyze/page.tsx** — Fixed h1 to `text-[2rem]`. Improved toolbar: wrapped in bordered surface card, grouped export buttons, improved checkbox styling. Added more vertical spacing.
6. **pricing/page.tsx** — Fixed h1 to `text-[2rem]`, h2 to `text-[1.5rem] font-semibold`. Pro card now has `ring-1 ring-primary/20`, `shadow-md`, and a "Most Popular" badge pill floating above. Cards stagger in on load. Non-highlighted cards get hover shadow. FAQ: removed default disclosure marker, improved padding, added hover border color transition.
7. **dashboard/page.tsx** — Fixed h1 to `text-[2rem]`. Report cards now have `hover:border-primary/20 hover:shadow-sm` with group-hover chevron arrow. Date text highlights primary on hover. Empty state icon opacity reduced for subtlety. Skeleton loaders use shimmer animation.
8. **reports/[id]/page.tsx** — Fixed h1 to `text-[2rem]`. Improved skeleton loader with shimmer. Added focus-visible to retry button.
9. **settings/page.tsx** — Fixed h1 to `text-[2rem]`. Section headers now use uppercase tracking-wider style. Progress bar thinned to h-1.5 with explicit easing. Skeleton loaders use shimmer.
10. **HeatmapGrid.tsx** — Sort headers now show active state in primary color with SVG chevron arrow (rotates on direction). Table header uses backdrop-blur. Streaming indicator upgraded to ping animation dot.
11. **HeatmapRow.tsx** — Added zebra striping via `even:bg-bg/30`. Hover changed to `hover:bg-primary/[0.03]` for subtlety. Expanded row uses `bg-primary/5`. Score cells use `tabular-nums` and `rounded-sm`. Loading skeleton uses shimmer. Increased row padding to py-2.5.
12. **SummaryBar.tsx** — Increased internal padding. Labels use `font-medium`, values use `font-semibold` for hierarchy.
13. **InputPanel.tsx** — Tabs redesigned: removed border-b-2 approach, replaced with absolute-positioned primary pill indicator. Textarea gets `bg-bg/30` default, transitions to `bg-surface` on focus with border color shift.
14. **CsvUpload.tsx** — Drop zone padding increased. Drag-over state includes subtle `scale-[1.01]`. Hover state adds `bg-primary/[0.02]`.
15. **MessageDetail.tsx** — Bar chart bars use `rounded-sm` instead of full. Attribute names now capitalize properly via `replace(/_/g, ' ').toLowerCase()`. Close button has hover background and focus ring. Increased spacing between elements.
16. **Modal.tsx** — Added `shadow-xl` and `border border-border/50` to modal panel. Increased heading/content separation. Close button has hover background and focus ring.
17. **ProgressBar.tsx** — Bar thinned to `h-1.5` for refinement. Numbers use `tabular-nums`.
18. **AuthModal.tsx** — Form inputs match textarea pattern: `bg-bg/30` default, focus transitions to surface. Placeholder opacity reduced. Toggle links get `font-medium` and focus rings.
19. **Footer.tsx** — Links hover to primary color. "Powered by" text slightly more transparent.

## Responsive Status
| Page | Desktop | Mobile (390px) |
|------|---------|----------------|
| `/` | ✅ | ✅ Hamburger menu, stacked features/testimonials |
| `/analyze` | ✅ | ✅ Toolbar wraps, table scrolls horizontally |
| `/dashboard` | ✅ | ✅ Cards stack, badges wrap |
| `/reports/:id` | ✅ | ✅ Header wraps, table scrolls |
| `/pricing` | ✅ | ✅ Cards stack vertically, Pro badge visible |
| `/settings` | ✅ | ✅ Max-w-2xl keeps content narrow |

## Microinteractions Added
- Staggered page entrance: Hero elements, feature cards, testimonials, and pricing cards animate in sequentially (80ms stagger intervals, 350ms fade-in-up)
- Button feedback: All buttons have `active:scale-[0.97]` press state and `focus-visible` ring
- Card hovers: Feature cards, pricing cards, and dashboard report rows respond with shadow lift and border color shift on hover
- Heatmap row hover: Subtle `bg-primary/[0.03]` tint on hover, expanded row highlighted with `bg-primary/5`
- Sort column indicator: Active sort header shows primary color with animated chevron that rotates on direction change
- Streaming pulse: Analysis streaming indicator uses `ping` animation (pulsing dot)
- Skeleton shimmer: All loading states use gradient shimmer animation instead of basic pulse
- Tab indicator: Input panel tabs use a floating primary-colored pill bar that indicates the active tab
- Input focus: Text inputs and textareas transition from `bg-bg/30` to `bg-surface` with primary border tint on focus
- Drop zone: CSV upload zone scales slightly on drag-over for tactile feedback
- Modal entrance: Modals animate in with `fade-in` and have elevated shadow

## Build Status
- After design pass: ✅ PASS
