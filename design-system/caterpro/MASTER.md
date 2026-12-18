# CaterPro Design System (MASTER)

Source of truth for all UI work in this repo. Generated with the `ui-ux-pro-max` skill
(`--design-system`, variance 5, motion 4, density 6), then adapted for a **warm editorial
food-and-events** identity. All contrast ratios below were calculated (WCAG 2.x).

**Rule of precedence:** if a page needs something different, check
`design-system/caterpro/pages/<page>.md` first. Otherwise follow this file.

---

## 1. Why this differs from the raw skill output

The skill suggested "Vibrant & Block-based" (playful, youth-oriented, duotone). That does not
fit a catering marketplace that must feel trustworthy and appetizing. Kept from the skill:
the red + gold food palette, Playfair + Karla pairing, 3-step funnel for "How it works",
and the stagger-list motion. Changed: cream background instead of pink, espresso instead of
slate, a stronger border token for inputs, and calmer, editorial layout instead of block-based.

## 2. Brand idea

"A well-laid table." Cream paper, espresso ink, paprika-red actions, saffron highlights,
herb-green for success. Photography leads; UI stays quiet so food and events carry the page.

## 3. Color tokens

Use semantic tokens only. No raw hex in components.

| Token | Hex | Use | Contrast |
|---|---|---|---|
| `--color-background` | `#FFF8F0` | Page background (cream) | text on it 16.2:1 |
| `--color-card` | `#FFFFFF` | Cards, inputs, tables | |
| `--color-foreground` | `#2B1710` | Body and headings (espresso) | 16.2:1 on cream |
| `--color-muted-foreground` | `#6B5B53` | Secondary text | 6.1:1 on cream |
| `--color-primary` | `#B91C1C` | Primary buttons, links, key accents (paprika) | white on it 6.5:1 |
| `--color-on-primary` | `#FFFFFF` | Text on primary | |
| `--color-accent` | `#8F6A0E` | Saffron: badges, price highlights, icons | white on it 5.0:1 |
| `--color-accent-soft` | `#E9C46A` | Decorative fills, only on dark surfaces | 10.2:1 on espresso |
| `--color-surface-dark` | `#2B1710` | Dashboard sidebar, footer, hero overlays | |
| `--color-on-dark` | `#FFF8F0` | Text on dark surfaces | 16.2:1 |
| `--color-on-dark-muted` | `#C9B8AC` | Secondary text on dark | 8.9:1 |
| `--color-border` | `#EADBCB` | Decorative dividers only (1.3:1, not for controls) | |
| `--color-border-strong` | `#8C7466` | Input and control borders | 4.2:1 on cream |
| `--color-success` | `#2F6B3F` | Paid, Completed | white on it 6.4:1 |
| `--color-warning` | `#7A5C00` on `#FFF3CD` | Awaiting Payment, Pending | 5.6:1 |
| `--color-info` | `#1D4ED8` | In Progress, Preparation | white on it 6.7:1 |
| `--color-destructive` | `#B91C1C` | Cancel, Reject, Delete | same as primary, always paired with an icon and text |
| `--color-ring` | `#B91C1C` | Focus ring (2px ring + 2px offset) | |

Status badges must show **icon + text**, never color alone. Mapping:
Pending (warning), Confirmed (info), Preparation (info), In Progress (info),
Completed (success), Awaiting Payment (warning, distinct icon), Paid (success),
Failed (destructive), Refunded (neutral), Cancelled/Rejected (neutral/destructive).

Tailwind (v4 CSS-first, adjust if the repo uses a v3 config):

```css
@theme {
  --color-background: #FFF8F0;
  --color-card: #FFFFFF;
  --color-foreground: #2B1710;
  --color-muted-foreground: #6B5B53;
  --color-primary: #B91C1C;
  --color-on-primary: #FFFFFF;
  --color-accent: #8F6A0E;
  --color-accent-soft: #E9C46A;
  --color-surface-dark: #2B1710;
  --color-on-dark: #FFF8F0;
  --color-on-dark-muted: #C9B8AC;
  --color-border: #EADBCB;
  --color-border-strong: #8C7466;
  --color-success: #2F6B3F;
  --color-warning: #7A5C00;
  --color-info: #1D4ED8;
  --color-ring: #B91C1C;
  --font-display: "Playfair Display", Georgia, serif;
  --font-sans: "Karla", system-ui, sans-serif;
  --radius-card: 14px;
  --radius-control: 10px;
}
```

Dark mode is optional. If added, remap tokens, and test contrast in both themes. The public
site and dashboards ship light first.

## 4. Typography

- Display and H1/H2: **Playfair Display** (500-700). Use normal case for long headings;
  reserve small caps (`Playfair Display SC`) for short labels such as menu category headers.
- Body and UI: **Karla** (400-600), 16px base, line-height 1.5, max line length about 70ch.
- Load with `next/font/google` in the root `layout.tsx`, not `@import`.
- Scale: Hero 44-64px, H2 32-40px, H3 22-26px, body 16px, small 14px (never below 12px).
- Prices use tabular numbers (`font-variant-numeric: tabular-nums`) and the format
  `BDT 500 / person`. Totals read `BDT 50,000`.

## 5. Layout, spacing, shape

- 4/8px rhythm. Section spacing 64px mobile, 96px desktop. Container max 1200px, gutters 16/24/32px.
- Radius: cards 14px, controls 10px, pills 999px. One shadow scale: `sm` for resting cards,
  `md` for hover and popovers. No glows, no heavy gradients.
- Breakpoints to verify: 375, 768, 1024, 1440.
- Never horizontal-scroll the page. Wide tables scroll inside their own container, with
  a card-list alternative below 640px for the booking and transaction tables.

## 6. Components (consistency rules from the assignment)

- **Buttons:** one set everywhere. Primary (paprika fill), Secondary (espresso outline),
  Ghost, Destructive. Min height 44px, visible focus ring, loading state disables and shows spinner.
- **Package cards:** equal width and height. Image on a fixed `aspect-[4/3]` with `object-cover`
  (use `next/image` with `fill`). Order: category pill, name (2-line clamp), description
  (2-line clamp), price/person, minimum guests, View Details. Use CSS grid with `grid-rows` or
  `flex-col` and `mt-auto` so buttons align across a row.
- **Menu item cards:** same fixed image ratio, with a neutral illustrated placeholder when the
  optional image is missing. Group by food category (Appetizer, Main Course, Dessert, Beverage).
- **Forms:** visible labels (never placeholder-only), error text under the field, helper text,
  focus moves to the first invalid field or a linked error summary on submit. Allow paste in
  password fields.
- **Dialogs:** confirm delete package, cancel booking, reject request, deactivate manager.
  Focus trap, Escape to close, destructive action is not the default focus.
- **Tables:** sticky header on desktop, 44px rows, status badges, row actions in a menu.
- **Empty, loading, error:** skeletons that match final layout (no layout shift). Empty states have an
  illustration, one sentence, and one action. Error states offer Retry and Go home.
- **Toasts:** success and error, `aria-live="polite"`, auto-dismiss 5s, pausable on hover.
- **Icons:** one family (Lucide), 1.5px stroke, sizes 16/20/24. No emoji as icons.
  Use the new X logo in the footer, not the Twitter bird.

## 7. Page direction

**Navbar:** cream, sticky, logo mark + "CaterPro" wordmark in Playfair. Links: Home,
Catering Services, About Us, Contact. Signed-in: avatar menu (Dashboard, Logout). Mobile: slide-down
sheet with 44px targets. Sticky bar must not cover focused elements (`scroll-padding-top`).

**Home:**
1. Hero: editorial split layout. Big Playfair headline, short description, primary CTA
   "Explore Catering Services", secondary "Become a Catering Partner". Right side: a real food/event
   photo, with the optional 3D detail from section 8.
2. Featured packages (from API): skeleton, empty, error states. Link to `/packages`.
3. Popular categories (from the categories API, not hard-coded): image cards, equal size.
4. How CaterPro works: 4 steps (Explore, Submit requirements, Confirm, Enjoy). Numbered, connected by a line.
5. Why choose CaterPro: 5 benefits in a calm grid, icons not illustrations.
6. Testimonials: render only when real reviews exist.
7. Partner CTA band on espresso background with saffron accent.

**Dashboards (all roles):** espresso sidebar (collapses to a bottom sheet/drawer on mobile),
cream content area, white cards, header with search, notifications, profile. Same layout shell
for Customer, Manager, Admin; only navigation and content differ. Full-width content, no dead gutters.

## 8. Motion plan (Motion + GSAP + R3F, restrained)

Principles: motion explains state or draws attention once. Durations 150-250ms for UI feedback,
300-450ms for entrances, never on tables or forms. Animate `transform` and `opacity` only.
Always respect `prefers-reduced-motion` (render the final state, skip loops).

### 8.1 Motion (`motion` package, import from `motion/react`)
Use for everyday UI. Client components only (`"use client"`).
- Card hover lift (`y: -4`, shadow change) and image zoom (scale 1.03).
- Section fade-up on view (`whileInView`, `viewport={{ once: true, margin: "-80px" }}`, `y: 16`).
- Mobile menu, dropdowns, dialogs, toasts (`AnimatePresence`).
- Active tab or sidebar indicator with `layoutId`.
- Wrap the app in `<MotionConfig reducedMotion="user">`.

### 8.2 GSAP (`gsap` + `@gsap/react`): one deliberate sequence only
"How CaterPro works": as the section enters view, the connecting line draws and the four steps
stagger in (ScrollTrigger, no pinning, no scrub on mobile). Skill snippet to adapt:

```js
gsap.from('.step', { opacity: 0, y: 16, duration: 0.4, stagger: 0.08, ease: 'power2.out',
  scrollTrigger: { trigger: '.steps', start: 'top 80%', once: true } });
```
Rules: register `ScrollTrigger` once, use `useGSAP` with a scope for cleanup, wrap in
`gsap.matchMedia()` with `(prefers-reduced-motion: no-preference)`. Do not combine GSAP and
Motion on the same element. Do not use `back.out` on tables or dense lists.

### 8.3 Three.js / React Three Fiber: one small hero detail, optional
Idea: a slow-turning cloche (serving dome) or plate built procedurally with `LatheGeometry`,
warm key light, soft contact shadow. No external model files, so the bundle stays small.
- Install: `three`, `@react-three/fiber` (v9 for React 19, v8 for React 18), optionally `@react-three/drei`.
- Load with `next/dynamic(() => import('./HeroScene'), { ssr: false })` so it never blocks first paint.
- Render only when all hold: viewport at least 1024px, fine pointer, no `prefers-reduced-motion`,
  no `navigator.connection.saveData`, WebGL available. Otherwise show the static hero photo.
- `dpr={[1, 1.5]}`, `frameloop="demand"` and pause when the hero is off-screen (IntersectionObserver).
- The canvas is `aria-hidden`, decorative, and never holds the CTA or any essential text.
- Remove it if it hurts Lighthouse performance on the home page; the page must look finished without it.

### 8.4 MotionSites
Inspiration for pacing and composition only. Do not copy a template, copy, or assets.

## 9. Dashboard charts (Recharts, backend aggregation data)

- Monthly revenue: bar or line. Booking-status distribution: horizontal bars or donut with
  direct labels. Popular packages: horizontal bar. Completed awaiting payment: table with total.
- Series colors from tokens (primary, accent, info, success) and always with labels, tooltips
  and a visually hidden data table fallback (`<table class="sr-only">`) for screen readers.
- Charts consume server aggregation results; no client-side recomputation of totals.

## 10. Accessibility and quality checklist

- [ ] Text contrast 4.5:1, control borders and icons 3:1
- [ ] Visible focus ring everywhere, sticky navbar never hides focused elements
- [ ] Skip link, one `h1` per page, sequential headings
- [ ] Touch targets at least 44x44px, 8px spacing
- [ ] Forms: labels, inline errors, loading states on submit and payment
- [ ] Status never conveyed by color alone
- [ ] `prefers-reduced-motion` honored (Motion, GSAP, R3F)
- [ ] Images: `next/image`, descriptive alt, fixed ratios, no layout shift
- [ ] Verified at 375, 768, 1024, 1440; tables usable on mobile
- [ ] No hard-coded sample packages or testimonials shown as live data

## 11. Anti-patterns for CaterPro

Stock-template look, purple/neon gradients, low-quality or mismatched food photos, emoji icons,
decorative animation loops, parallax on content, 3D that blocks load, mixing button styles,
unequal card heights, price or total editable on the client.
