# ManyFlix — Noir Cinema 2.0 UI Redesign

Date: 2026-12-27
Direction chosen by user: **Noir Cinema 2.0** (ECC `frontend-design-direction` + `design-system` workflow)

## Intent & Why
Second visual pass on the cinematic redesign. First pass established a coherent dark system (8.6/10 deep UI audit), but left concrete flaws: Top 10 rank badge suppressed whenever a rating exists, navbar crowding at 1024–1280px, legacy `#808080`/`#333` styling in the episode row, no one-tap Play on mobile cards, misleading "72% Match" labels, and low-contrast small labels. This pass elevates the look to a film-festival noir identity while fixing those exact issues.

## Goals
- Distinct **Noir Cinema 2.0** identity: obsidian base, **crimson for playback actions**, **warm amber (`#E8B763`) for editorial accents/ratings/index numerals**, multi-dimensional palette.
- Editorial asymmetric hero, poster-first rows, crisp hairlines, stable responsive dimensions.
- Fix every P0/P1 finding from the deep UI audit.
- Preserve all working APIs, auth/preferences, localStorage keys, routing, SEO/sitemaps, and `vidly.pro` player embed.

## Non-goals / Anti-goals
- No wholesale rewrite of pages, no new runtime dependencies, no dummy content or fake progress.
- No purple gradients, decorative blobs, or glassmorphism without purpose (ECC AI-slop rules).

## Approaches Considered
1. **Noir Cinema 2.0 (chosen)** — evolve existing system with dual accent + editorial framing + audit fixes. Low risk, keeps identity and code paths intact.
2. Bold Crimson Maximal — higher drama, more glow/motion; risks visual fatigue and lower legibility.
3. Minimal Film Archive — near-monochrome Swiss grid; loses warm streaming energy.

## Design Rules
- **Color:** `#08090C` base, `#101319` surface, `#171B23` card, `#202630` raised; `--cine-red: #F2304B` (Play/active), `--cine-amber: #E8B763` (rank, star, index, hairline highlights), `--cine-ink: #F5F5F7`, `--cine-muted: #A8ADB8`.
- **Typography:** Manrope display (`-0.035em`), Inter body; editorial index numerals with tabular figures.
- **Hero:** vertical amber "FEATURED / 01" rail, honest TMDB rating label (no fake "Match" or hardcoded "HD"), amber active dot indicator.
- **Cards:** Top 10 rank always visible; keyboard-focusable Play; compact touch Play chip; stable 2:3 / 16:9 dimensions.
- **Navbar:** desktop links at `xl` (1280px+), compact search until `xl`, bottom nav + slide-down menu below `xl`; `pb-bottom-nav` breakpoint synced.
- **Motion:** single cinema easing curve, `useReducedMotion()` honored in JS animations as well as CSS.
- **Accessibility:** WCAG AA small-text contrast (`white/60`+), visible focus rings, proper ARIA labels.

## Files in Scope
`src/index.css`, `tailwind.config.ts`, `src/components/HeroSection.tsx`, `OptimizedMediaCard.tsx`, `MediaCarousel.tsx`, `Top10Carousel.tsx`, `ContinueWatchingCarousel.tsx`, `Navbar.tsx`, `MediaModal.tsx`, `Discover.tsx`, `SearchBar.tsx`, `Footer.tsx`, `Index.tsx`, `public/robots.txt`.

## Verification
- `npx tsc -b` → 0 errors; `npm run lint` → no new errors vs baseline.
- Vercel production deploy: `manyflix-redesign.vercel.app` — HTTP 200, TMDB key + player URL embedded, deep routes (`/discover`, `/movie/550`, `/anime`) = 200.
- `README.md` updated with final live URL; GitHub `redesign/cinematic-ui` branch pushed.
