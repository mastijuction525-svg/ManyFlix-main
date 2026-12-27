import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Play, Plus, Check, Info, ChevronLeft, ChevronRight, Star, Flame } from 'lucide-react';
import { TMDB_IMAGE_URL, Movie, TVShow } from '@/lib/tmdb';
import { useMyList } from '@/hooks/useMyList';
import { useTrending, usePopularMovies, usePopularTVShows } from '@/hooks/useTMDBQuery';

interface HeroSectionProps {
  onPlayClick: (item: Movie | TVShow, mediaType: 'movie' | 'tv') => void;
  onInfoClick: (item: Movie | TVShow, mediaType: 'movie' | 'tv') => void;
}

const GENRE_MAP: Record<number, string> = {
  28: 'Action', 12: 'Adventure', 16: 'Animation', 35: 'Comedy',
  80: 'Crime', 99: 'Documentary', 18: 'Drama', 10751: 'Family',
  14: 'Fantasy', 36: 'History', 27: 'Horror', 10402: 'Music',
  9648: 'Mystery', 10749: 'Romance', 878: 'Sci-Fi', 53: 'Thriller',
  10752: 'War', 37: 'Western', 10759: 'Action & Adventure',
  10762: 'Kids', 10765: 'Sci-Fi & Fantasy', 10768: 'War & Politics',
};

const ROTATE_MS = 9000;

const getMediaType = (item: Movie | TVShow): 'movie' | 'tv' => ('title' in item ? 'movie' : 'tv');
const getTitle = (item: Movie | TVShow) => ('title' in item ? item.title : item.name);
const getDate = (item: Movie | TVShow) => ('release_date' in item ? item.release_date : item.first_air_date);

export const HeroSection = ({ onPlayClick, onInfoClick }: HeroSectionProps) => {
  const [index, setIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const { data: trending = [], isLoading: trendingLoading } = useTrending('all', 'week');
  const { data: popularMovies = [], isLoading: moviesLoading } = usePopularMovies();
  const { data: popularTV = [], isLoading: tvLoading } = usePopularTVShows();
  const { isInMyList, toggleMyList } = useMyList();

  const isLoading = trendingLoading && moviesLoading && tvLoading;

  const slides = useMemo(() => {
    const seen = new Set<string>();
    const pool = [...trending, ...popularMovies, ...popularTV];
    const picked: (Movie | TVShow)[] = [];

    for (const item of pool) {
      const mediaType = getMediaType(item);
      const key = `${mediaType}-${item.id}`;
      if (seen.has(key) || !item.backdrop_path || !item.overview) continue;
      seen.add(key);
      picked.push(item);
      if (picked.length >= 6) break;
    }
    return picked;
  }, [trending, popularMovies, popularTV]);

  const count = slides.length;

  useEffect(() => {
    if (index >= count && count > 0) setIndex(0);
  }, [count, index]);

  const goTo = useCallback(
    (next: number) => {
      if (count === 0) return;
      setIndex(((next % count) + count) % count);
    },
    [count]
  );

  // Auto-rotate (pauses on hover/focus, respects reduced motion, stops when tab hidden)
  useEffect(() => {
    if (count <= 1 || isPaused) return;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        setIndex((current) => (current + 1) % count);
      }
    }, ROTATE_MS);
    return () => window.clearInterval(timer);
  }, [count, isPaused, index]);

  const active = slides[index];

  /* ── Loading skeleton ─────────────────────────────────────────────── */
  if (isLoading && !active) {
    return (
      <section
        aria-busy="true"
        aria-label="Featured title loading"
        className="-mt-[calc(var(--nav-height)+env(safe-area-inset-top,0px))] relative flex h-[86svh] min-h-[560px] max-h-[900px] items-end overflow-hidden bg-[#0A0C11]"
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_30%,rgba(242,48,75,0.16),transparent_55%),radial-gradient(ellipse_at_20%_80%,rgba(54,78,140,0.18),transparent_60%)]" />
        <div className="shell relative z-10 w-full pb-20 lg:pb-24">
          <div className="skeleton h-5 w-36" />
          <div className="skeleton mt-5 h-12 w-[min(78vw,560px)] sm:h-16" />
          <div className="skeleton mt-4 h-4 w-64" />
          <div className="skeleton mt-4 h-4 w-[min(84vw,520px)]" />
          <div className="skeleton mt-2 h-4 w-[min(64vw,380px)]" />
          <div className="mt-8 flex gap-3">
            <div className="skeleton h-12 w-40 rounded-full" />
            <div className="skeleton h-12 w-36 rounded-full" />
          </div>
        </div>
      </section>
    );
  }

  /* ── Empty state (no catalog data) ────────────────────────────────── */
  if (!active) {
    return (
      <section className="relative flex min-h-[60svh] items-center overflow-hidden bg-[#0A0C11]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_30%,rgba(242,48,75,0.16),transparent_55%),radial-gradient(ellipse_at_20%_80%,rgba(54,78,140,0.18),transparent_60%)]" />
        <div className="shell relative z-10 py-24">
          <p className="eyebrow text-cinema-red">ManyFlix</p>
          <h1 className="display-title mt-3 max-w-2xl text-4xl sm:text-5xl lg:text-6xl">
            YOUR CINEMA. <span className="text-gradient">YOUR WORLD.</span>
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/60 sm:text-base">
            Featured titles could not be loaded right now. Head to Discover to keep exploring the
            catalog.
          </p>
        </div>
      </section>
    );
  }

  const mediaType = getMediaType(active);
  const title = getTitle(active);
  const releaseDate = getDate(active);
  const releaseYear = releaseDate ? new Date(releaseDate).getFullYear() : null;
  const matchPct = Math.min(99, Math.round(active.vote_average * 10));
  const genres = (active.genre_ids ?? [])
    .map((id) => GENRE_MAP[id])
    .filter(Boolean)
    .slice(0, 3);
  const inList = isInMyList(active.id);
  const backdropPath = active.backdrop_path;
  const isExternal = backdropPath?.startsWith('http');

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured titles"
      className="-mt-[calc(var(--nav-height)+env(safe-area-inset-top,0px))] relative h-[88svh] min-h-[600px] max-h-[960px] w-full overflow-hidden bg-[#08090C]"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={() => setIsPaused(false)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') goTo(index + 1);
        if (e.key === 'ArrowLeft') goTo(index - 1);
      }}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const delta = e.changedTouches[0].clientX - touchStartX.current;
        if (Math.abs(delta) > 48) goTo(index + (delta < 0 ? 1 : -1));
        touchStartX.current = null;
      }}
    >
      {/* ── Backdrop layers ───────────────────────────────────────────── */}
      <AnimatePresence initial={false}>
        <motion.div
          key={`${mediaType}-${active.id}`}
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          {isExternal ? (
            <img
              src={backdropPath}
              alt=""
              aria-hidden="true"
              className="h-full w-full scale-[1.04] object-cover object-center"
            />
          ) : (
            <picture>
              <source
                media="(min-width: 1024px)"
                srcSet={`${TMDB_IMAGE_URL.w1280}${backdropPath} 1280w, ${TMDB_IMAGE_URL.original}${backdropPath} 2000w`}
                sizes="100vw"
              />
              <source
                media="(min-width: 640px)"
                srcSet={`${TMDB_IMAGE_URL.w780}${backdropPath} 780w, ${TMDB_IMAGE_URL.w1280}${backdropPath} 1280w`}
                sizes="100vw"
              />
              <img
                src={`${TMDB_IMAGE_URL.w780}${backdropPath}`}
                alt=""
                aria-hidden="true"
                fetchPriority="high"
                className="h-full w-full scale-[1.04] object-cover object-[center_28%] motion-safe:animate-kenburns"
              />
            </picture>
          )}
        </motion.div>
      </AnimatePresence>

      {/* ── Cinematic overlays ───────────────────────────────────────── */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08090C] via-[#08090C]/35 to-transparent" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#08090C] via-[#08090C]/70 to-transparent sm:via-[#08090C]/45 lg:via-[#08090C]/20" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black/75 via-black/25 to-transparent" />
      <div className="pointer-events-none absolute inset-0 hidden bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(0,0,0,0.45)_100%)] sm:block" />

      {/* ── Content ───────────────────────────────────────────────────── */}
      <div className="shell relative z-10 flex h-full flex-col justify-end pb-[calc(5.25rem+env(safe-area-inset-bottom,0px))] sm:pb-16 lg:pb-24">
        <AnimatePresence mode="wait">
          <motion.div
            key={`content-${mediaType}-${active.id}`}
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-[720px]"
          >
            {/* Eyebrow */}
            <div className="mb-4 flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cinema-red/40 bg-cinema-red/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#FF8795] backdrop-blur-md">
                <Flame className="h-3 w-3" />
                Featured
              </span>
              <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-white/65">
                {mediaType === 'tv' ? 'Series' : 'Film'}
              </span>
              {index === 0 && (
                <span className="hidden text-[11px] font-medium tracking-wide text-white/45 sm:inline">
                  · Trending this week
                </span>
              )}
            </div>

            {/* Title */}
            <h1 className="display-title text-shadow-hero max-w-[16ch] text-[clamp(2.35rem,6.2vw,5.25rem)]">
              {title}
            </h1>

            {/* Meta */}
            <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 text-[13px] sm:text-sm">
              {matchPct > 0 && (
                <span className="inline-flex items-center gap-1 font-bold text-cinema-emerald">
                  <span className="h-1.5 w-1.5 rounded-full bg-cinema-emerald" />
                  {matchPct}% Match
                </span>
              )}
              {releaseYear && <span className="font-medium text-white/75">{releaseYear}</span>}
              {active.vote_average > 0 && (
                <span className="inline-flex items-center gap-1 font-semibold text-white/85">
                  <Star className="h-3.5 w-3.5 fill-cinema-gold text-cinema-gold" />
                  {active.vote_average.toFixed(1)}
                </span>
              )}
              <span className="meta-pill">{mediaType === 'tv' ? 'Series' : 'Movie'}</span>
              <span className="meta-pill">HD</span>
              {genres.length > 0 && (
                <span className="hidden items-center gap-2 text-white/60 sm:inline-flex">
                  <span className="h-1 w-1 rounded-full bg-white/40" />
                  {genres.join(' · ')}
                </span>
              )}
            </div>

            {/* Overview */}
            <p className="text-shadow-hero mt-4 line-clamp-3 max-w-xl text-sm leading-relaxed text-white/[0.78] sm:text-[15px] lg:line-clamp-3 lg:text-base">
              {active.overview}
            </p>

            {/* Actions */}
            <div className="mt-7 flex flex-wrap items-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => onPlayClick(active, mediaType)}
                className="btn-light-cinema h-12 !px-6 text-[15px] sm:h-[52px] sm:!px-7"
              >
                <Play className="h-[18px] w-[18px] fill-current" />
                Watch Now
              </button>
              <button
                type="button"
                onClick={() => onInfoClick(active, mediaType)}
                className="btn-glass-cinema h-12 !px-5 text-[15px] sm:h-[52px] sm:!px-6"
              >
                <Info className="h-[18px] w-[18px]" />
                More Info
              </button>
              <button
                type="button"
                onClick={() => toggleMyList(active, mediaType)}
                aria-pressed={inList}
                className="btn-glass-cinema h-12 !w-12 !px-0 sm:h-[52px] sm:!w-[52px]"
                aria-label={inList ? `Remove ${title} from My List` : `Add ${title} to My List`}
                title={inList ? 'Remove from My List' : 'Add to My List'}
              >
                {inList ? (
                  <Check className="h-[18px] w-[18px] text-cinema-emerald" />
                ) : (
                  <Plus className="h-[18px] w-[18px]" />
                )}
              </button>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* ── Slide controls ─────────────────────────────────────────── */}
        {count > 1 && (
          <div className="mt-8 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2" role="tablist" aria-label="Choose featured title">
              {slides.map((slide, i) => (
                <button
                  key={`${getMediaType(slide)}-${slide.id}`}
                  type="button"
                  role="tab"
                  aria-selected={i === index}
                  aria-label={`Show ${getTitle(slide)}`}
                  onClick={() => goTo(i)}
                  className="group relative h-6 py-2.5 focus-visible:outline-none"
                >
                  <span
                    className={`block h-1 rounded-full transition-all duration-500 ${
                      i === index
                        ? 'w-9 bg-gradient-to-r from-[#FF5468] to-[#F2304B] shadow-[0_0_12px_rgba(242,48,75,0.7)]'
                        : 'w-4 bg-white/25 group-hover:bg-white/50'
                    }`}
                  />
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2.5">
              <span className="mr-1 hidden font-display text-xs font-semibold tabular-nums tracking-[0.2em] text-white/50 sm:inline">
                {String(index + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
              </span>
              <button
                type="button"
                onClick={() => goTo(index - 1)}
                aria-label="Previous featured title"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.07] text-white/80 backdrop-blur-md transition-all hover:border-white/35 hover:bg-white/15 hover:text-white active:scale-95"
              >
                <ChevronLeft className="h-[18px] w-[18px]" />
              </button>
              <button
                type="button"
                onClick={() => goTo(index + 1)}
                aria-label="Next featured title"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.07] text-white/80 backdrop-blur-md transition-all hover:border-white/35 hover:bg-white/15 hover:text-white active:scale-95"
              >
                <ChevronRight className="h-[18px] w-[18px]" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
