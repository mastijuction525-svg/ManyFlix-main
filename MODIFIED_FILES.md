# ManyFlix — Modified Files List (Branch: `redesign/cinematic-ui`)

**Baseline:** `b8a8957`  
**All changes are uncommitted** — pending user request to commit on `redesign/cinematic-ui` (no merge/push without request).

---

## Modified files (tracked)

### Core config & design system
- `index.html` — Inter + Manrope fonts, theme-color `#08090C`, meta/OG tags preserved.
- `tailwind.config.ts` — cinema colors, fonts, shadows, keyframes, animations, backgrounds, safe-area spacings, `nav-offset`/`dvh`/`content-dvh` heights.
- `src/index.css` — design tokens/vars, `.shell/.shell-wide`, `.glass`, `.cinema-panel/.cinema-card`, `.eyebrow/.display-title/.section-heading/.text-gradient`, `.btn-cinema/.btn-primary-cinema/.btn-light-cinema/.btn-glass-cinema`, `.chip/.chip-active/.meta-pill`, `.skeleton`, `.tv-focus-ring`, `.pb-bottom-nav`, restyled legacy `.netflix-*`, reduced motion, scrollbars.
- `scripts/generate-sitemap.mjs` — `/discover` added to `STATIC_PAGES`; gracefully skips when `VITE_TMDB_API_KEY` missing.

### App shell & layout
- `src/App.tsx` — lazy routes including `/discover`; `RouteLoader` spinner restyled (dark bg, crimson spinner, ManyFlix mark).
- `src/components/AppLayout.tsx` — skip link, `main#main-content` `pt-nav-offset`, Footer/Navbar hidden on `/ai-search` & `/wrapped`.
- `src/components/Navbar.tsx` — scroll-aware glass header, animated active pill, NAV_ITEMS (incl. Discover `/discover`), SearchBar + AiSearchPanel, notifications/share Prefs popover, profile cluster, mobile drawer (focus trap/Escape/click-outside), exported `MobileBottomNav`.
- `src/components/Footer.tsx` — tagline, Explore/Popular collections/ManyFlix columns, Spotlight row, legal bar, SEO links.
- `src/components/RouteSeo.tsx` — `/discover` meta added to `ROUTE_META`.

### Design-system components (newly created)
- `src/components/PageHeader.tsx` (NEW) — shared cinematic page header: ambient glow, breadcrumb, eyebrow, display-title, description, actions, compact variant.

### Data layer
- `src/lib/tmdb.ts` — credits types + credits on details, discover helpers/types (`DiscoverFilters`, `DiscoverPageResult`, `DiscoverMediaType`, `DiscoverSort`), `getTop10InIndia`, `discoverMedia`.
- `src/lib/searchUtils.ts` (NEW) — `SearchCategory`, `SEARCH_HISTORY_KEY` (`manyflix_search_history`), `getSearchHistory`, `addSearchHistory`, `removeSearchHistory`, `clearSearchHistory`, `getSearchCategory` (anime = `original_language === 'ja'` + genre 16), `SEARCH_CATEGORY_LABELS`.
- `src/lib/franchise.ts` — minimal TS error fixes (typing of `title`/`name`, `franchiseEntries`).
- `src/lib/seo.ts` — `/discover` in `STATIC_SITEMAP_PATHS`.

### Hooks
- `src/hooks/useTMDBQuery.ts` — real `useTrending(mediaType, timeWindow, enabled)`; added `useTopRatedMoviesTMDB`, `useTop10InIndia`, `useDiscoverMedia` (infinite); `cacheTime` → `gcTime` fix.
- `src/hooks/useContinueWatching.ts` — rewritten: removed `CONTINUE_WATCHING_ENABLED`, TTL 30 days, cross-instance sync via `CustomEvent('manyflix:continue-watching-updated')` + `storage` listener, max 12, remove at ≥95%; state-updater side-effect fixed.
- `src/hooks/useMyList.ts` (NEW) — localStorage `netflix-my-list`, 30-day expiry on load, cross-component sync via `manyflix:my-list-updated`, `addToMyList`/`removeFromMyList`/`isInMyList`/`toggleMyList`.
- `src/hooks/useSimilarContent.ts` — derives genre ids from detail `genres` array when `genre_ids` absent (falls back to genre 28).

### Media components
- `src/components/LazyImage.tsx` — srcSet/sizes/eager added, shimmer skeleton, fade-in, error placeholder.
- `src/components/OptimizedMediaCard.tsx` — rewritten premium card.
- `src/components/MediaCard.tsx` — thin wrapper around OptimizedMediaCard.
- `src/components/MediaCarousel.tsx` — rewritten: optional `eyebrow`, `subtitle`, `viewAllTo`; memoized.
- `src/components/Top10Carousel.tsx` — rewritten: optional `viewAllTo`, existing props preserved.
- `src/components/ContinueWatchingCarousel.tsx` — rewritten: 16:9 glass cards w/ backdrop, gradient overlays, hover play button, remove X, episode label `S{s}:E{e}`, progress %, crimson gradient progress bar, arrows + edge fade + mobile dots, empty state returns null.
- `src/components/MediaModal.tsx` — restyled (resume re-enabled via `getResumeData`, "Resume" label when progress > 1, branding, tokens); `TrailerModal` imported internally.
- `src/components/MediaModalLazy.tsx` — guards `!isOpen || !item` before mounting `MediaModal` (safe hook order).
- `src/components/Player.tsx` — rewritten: embed URL preserved, release-date check, recents + Yandex, Escape close, real progress saving (15s interval + on close/unmount), branded loading/not-released, iframe load hides overlay.
- `src/components/TrailerModal.tsx` — restyled with shadcn Dialog (dark backdrop, crimson spinner, sr-only labels).
- `src/components/EpisodeList.tsx` — restyled cinematic episode list (mobile expand/collapse, desktop hover play, runtime badges, focus rings).
- `src/components/SeasonSelector.tsx` — restyled pill buttons.

### Search
- `src/components/SearchBar.tsx` — rewritten: dropdown on icon/pill + shortcuts (`/`, Cmd/Ctrl+K), recent chips (removable/clearable), trending chips, typed-query suggestions w/ poster + rating + play, keyboard nav (↑↓/Enter/Esc), error + "Search anyway", cross-surface sync via `manyflix:search-sync`.
- `src/components/MobileSearchView.tsx` — rewritten: fullscreen `#08090C`, header back+form+close, AI Search entry, recent/trending chips, trending title rows when empty, typed-query tabs (All/Movies/TV/Anime w/ counts), skeleton/error+retry/empty/per-category-empty states, result rows w/ play, history recorded on submit/open.
- `src/components/SearchResults.tsx` — rewritten: premium empty-query landing (Discover/AI Search CTAs), Recent searches, Trending searches, Trending right now grid; query state header card, tabs w/ counts, skeleton, error+retry, empty state w/ suggestion chips + Discover CTA, responsive grid.
- `src/pages/Search.tsx` — rewritten: passes `isError`/`onRetry`/`onQuerySelect` to SearchResults; listens to `manyflix:search-sync`; URL `?q=` read then stripped; preserves `mf_pending_search`/`mf_current_search`/`mf_search_focus` session keys.

### Discover
- `src/pages/Discover.tsx` (NEW) — URL-synced filters (type/genre/year/rating/lang/sort), desktop sticky filter panel, mobile bottom Sheet drawer, active filter chips, sort, result counts, skeletons, error+retry, empty state, IntersectionObserver infinite loading + "Load more titles" fallback, "end of collection" note, MediaCard grid + MediaModal; genres from `useGenres('movie'|'tv')` (shared for `all`), anime hides genres.

### Pages restyled
- `src/pages/Index.tsx` — rewritten: idle-gated lower rows, new section order, navbar search registration, lazy MediaModal + TrailerModal flows, `handleContinueWatchingPlay` opens modal with source `'continue-watching'`.
- `src/pages/Movies.tsx` — rewritten: `PageHeader` cinematic hero header, genre chips, "Top 10 Movies Today"/"Top 10 Series Today" (Netflix-in removed), `viewAllTo` links, MediaModal/TrailerModal flows.
- `src/pages/TVShows.tsx` — rewritten: same pattern as Movies, TV genre chips, `viewAllTo` links.
- `src/pages/NewAndPopular.tsx` — rewritten: `PageHeader`, trending/new releases/top 10/upcoming rows, `viewAllTo` links.
- `src/pages/CategoryBrowsePage.tsx` — rewritten: `PageHeader`, `ExploreByGenre`-style category cards, SEO meta, breadcrumb JSON-LD.
- `src/pages/MyList.tsx` — rewritten: uses `MyListSection`, media modal flow, old trailer-first logic removed.
- `src/components/MyListSection.tsx` — rewritten: cinematic header, empty state w/ CTAs, responsive grid of saved titles.
- `src/pages/MediaDetailPage.tsx` — fully redesigned: backdrop hero w/ gradients+grain, breadcrumbs, poster (md+), type/status chips, title+year, tagline, rating/votes, seasons·episodes or runtime, language, genre chips (link to Discover), Watch Now / Trailer (only if YouTube video exists) / Add to My List, loading skeleton, invalid-id and not-found states, Synopsis, Top Cast, Crew grid, About+FAQ panel, sticky Quick Facts sidebar, Related collections, More Like This; SEO/JSON-LD/breadcrumbs preserved; `?play=1` modal open preserved.
- `src/pages/AboutPage.tsx` — restyled: `PageHeader`, feature cards, cinematic tagline band.
- `src/pages/Disclaimer.tsx` — restyled: `PageHeader`, cinematic panel, shield icon, legal paragraphs.
- `src/pages/ProfileSelection.tsx` — restyled: cinematic gate, ambient backdrop, first-visit overlay, profile cards w/ gradients, kids badge, edit/delete, Manage Profiles toggle.
- `src/pages/NotFound.tsx` — restyled: branded loader, crimson spinner.
- `src/components/AiSearchPanel.tsx` — styling/branding pass only; real backend `https://meticulous-analysis-production-2ee6.up.railway.app` preserved (no fake AI).

### Components NOT modified (left as-is)
- `src/components/MediaModalLazy.tsx`, `src/components/ScrollToTop.tsx`, `src/components/SeoHead.tsx`, `src/components/ui/*`, `src/context/*`, `src/lib/heap.ts`, `src/lib/react-query.ts`, `src/lib/device-detection.ts`, `src/lib/use-toast.ts`, `src/pages/AiSearchMobilePage.tsx`, `src/pages/ManyFlixWrapped.tsx`, `src/pages/FranchiseCollectionPage.tsx`.

### New untracked files
- `src/components/PageHeader.tsx`
- `src/components/ExploreByGenre.tsx`
- `src/lib/searchUtils.ts`
- `src/pages/Discover.tsx`

### Build artifacts (gitignored-ish, present but not source)
- `tsconfig.app.tsbuildinfo`, `tsconfig.node.tsbuildinfo` (generated by `tsc -b`)

---

**Total:** 45 modified + 4 new source files ≈ 6,030 insertions, 3,832 deletions (vs `b8a8957`).
