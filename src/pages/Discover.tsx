import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowDownWideNarrow,
  Clapperboard,
  Filter,
  RefreshCw,
  RotateCcw,
  SearchX,
  SlidersHorizontal,
  Sparkles,
  Star,
  Tv,
  X,
} from 'lucide-react';
import { SeoHead } from '@/components/SeoHead';
import { MediaCard } from '@/components/MediaCard';
import { MediaModalLazy as MediaModal } from '@/components/MediaModalLazy';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { useDiscoverMedia, useGenres } from '@/hooks/useTMDBQuery';
import {
  DiscoverFilters,
  DiscoverMediaType,
  DiscoverSort,
  Movie,
  TVShow,
} from '@/lib/tmdb';
import { buildBreadcrumbJsonLd, SITE_NAME } from '@/lib/seo';

/* ────────────────────────────── constants ────────────────────────────── */

const TYPE_OPTIONS: { value: DiscoverMediaType; label: string; icon: typeof Clapperboard }[] = [
  { value: 'all', label: 'All', icon: Sparkles },
  { value: 'movie', label: 'Movies', icon: Clapperboard },
  { value: 'tv', label: 'TV Shows', icon: Tv },
  { value: 'anime', label: 'Anime', icon: Star },
];

const CURRENT_YEAR = new Date().getFullYear();

const YEAR_OPTIONS: { value: string; label: string }[] = [
  { value: '', label: 'Any year' },
  ...Array.from({ length: 5 }, (_, i) => {
    const y = String(CURRENT_YEAR - i);
    return { value: y, label: y };
  }),
  { value: `${Math.floor((CURRENT_YEAR - 5) / 10) * 10}s`, label: `${Math.floor((CURRENT_YEAR - 5) / 10) * 10}s` },
  { value: `${Math.floor((CURRENT_YEAR - 15) / 10) * 10}s`, label: `${Math.floor((CURRENT_YEAR - 15) / 10) * 10}s` },
  { value: `${Math.floor((CURRENT_YEAR - 25) / 10) * 10}s`, label: `${Math.floor((CURRENT_YEAR - 25) / 10) * 10}s` },
  { value: '1990s', label: '1990s' },
];

const RATING_OPTIONS: { value: number; label: string }[] = [
  { value: 0, label: 'Any' },
  { value: 9, label: '9+' },
  { value: 8, label: '8+' },
  { value: 7, label: '7+' },
  { value: 6, label: '6+' },
  { value: 5, label: '5+' },
];

const LANGUAGE_OPTIONS: { value: string; label: string }[] = [
  { value: '', label: 'Any language' },
  { value: 'en', label: 'English' },
  { value: 'hi', label: 'Hindi' },
  { value: 'ta', label: 'Tamil' },
  { value: 'te', label: 'Telugu' },
  { value: 'ml', label: 'Malayalam' },
  { value: 'kn', label: 'Kannada' },
  { value: 'bn', label: 'Bengali' },
  { value: 'mr', label: 'Marathi' },
  { value: 'pa', label: 'Punjabi' },
  { value: 'ko', label: 'Korean' },
  { value: 'ja', label: 'Japanese' },
  { value: 'es', label: 'Spanish' },
  { value: 'fr', label: 'French' },
  { value: 'de', label: 'German' },
  { value: 'it', label: 'Italian' },
  { value: 'pt', label: 'Portuguese' },
  { value: 'zh', label: 'Chinese' },
  { value: 'ru', label: 'Russian' },
  { value: 'ar', label: 'Arabic' },
  { value: 'tr', label: 'Turkish' },
  { value: 'id', label: 'Indonesian' },
  { value: 'th', label: 'Thai' },
];

const SORT_OPTIONS: { value: DiscoverSort; label: string }[] = [
  { value: 'popularity', label: 'Most popular' },
  { value: 'rating', label: 'Highest rated' },
  { value: 'newest', label: 'Newest first' },
  { value: 'votes', label: 'Most voted' },
];

/* ─────────────────────────── URL <-> filters ─────────────────────────── */

const isMediaType = (v: string | null): v is DiscoverMediaType =>
  v === 'all' || v === 'movie' || v === 'tv' || v === 'anime';

const isSort = (v: string | null): v is DiscoverSort =>
  v === 'popularity' || v === 'rating' || v === 'newest' || v === 'votes';

interface FilterState {
  type: DiscoverMediaType;
  genreIds: number[];
  year: string;
  minRating: number;
  language: string;
  sort: DiscoverSort;
}

const parseFilters = (params: URLSearchParams): FilterState => {
  const type = isMediaType(params.get('type')) ? (params.get('type') as DiscoverMediaType) : 'all';
  const genreIds = (params.get('genre') ?? '')
    .split(',')
    .map((n) => Number(n))
    .filter((n) => Number.isFinite(n) && n > 0);
  const yearRaw = params.get('year') ?? '';
  const year = /^\d{4}(s)?$/.test(yearRaw) ? yearRaw : '';
  const ratingRaw = Number(params.get('rating') ?? 0);
  const minRating = Number.isFinite(ratingRaw) && ratingRaw >= 0 && ratingRaw <= 10 ? ratingRaw : 0;
  const languageRaw = (params.get('lang') ?? '').toLowerCase();
  const language = /^[a-z]{2}$/.test(languageRaw) ? languageRaw : '';
  const sortRaw = params.get('sort');
  const sort: DiscoverSort = isSort(sortRaw) ? sortRaw : 'popularity';
  return { type, genreIds, year, minRating, language, sort };
};

const serializeFilters = (f: FilterState): Record<string, string> => {
  const out: Record<string, string> = {};
  if (f.type !== 'all') out.type = f.type;
  if (f.genreIds.length) out.genre = f.genreIds.join(',');
  if (f.year) out.year = f.year;
  if (f.minRating > 0) out.rating = String(f.minRating);
  if (f.language) out.lang = f.language;
  if (f.sort !== 'popularity') out.sort = f.sort;
  return out;
};

/* ────────────────────────────── helpers ──────────────────────────────── */

const SelectField = ({
  label,
  value,
  onChange,
  options,
  id,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  id: string;
}) => (
  <div>
    <label htmlFor={id} className="mb-2 block text-[11px] font-bold uppercase tracking-[0.16em] text-white/45">
      {label}
    </label>
    <div className="relative">
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-11 w-full cursor-pointer appearance-none rounded-xl border border-white/[0.08] bg-white/[0.04] px-3.5 pr-9 text-sm font-medium text-white outline-none transition-colors hover:border-white/20 focus:border-cinema-red/60 focus:ring-2 focus:ring-cinema-red/25"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} className="bg-[#101319] text-white">
            {opt.label}
          </option>
        ))}
      </select>
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        fill="none"
        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/45"
      >
        <path d="M6 8l4 4 4-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  </div>
);

/* ──────────────────────────────── page ───────────────────────────────── */

const Discover = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = useMemo(() => parseFilters(searchParams), [searchParams]);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [selectedItem, setSelectedItem] = useState<Movie | TVShow | null>(null);
  const [selectedMediaType, setSelectedMediaType] = useState<'movie' | 'tv'>('movie');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data: movieGenres = [] } = useGenres('movie');
  const { data: tvGenres = [] } = useGenres('tv');

  const activeGenreList = useMemo(() => {
    if (filters.type === 'movie') return movieGenres;
    if (filters.type === 'tv') return tvGenres;
    if (filters.type === 'all') {
      // Only genres whose IDs mean the same thing for movies and series
      const tvIds = new Set(tvGenres.map((g) => g.id));
      return movieGenres.filter((g) => tvIds.has(g.id));
    }
    return [];
  }, [filters.type, movieGenres, tvGenres]);

  const queryFilters: Omit<DiscoverFilters, 'page'> = useMemo(
    () => ({
      type: filters.type,
      genreIds: filters.type === 'anime' ? [] : filters.genreIds,
      year: filters.year,
      minRating: filters.minRating,
      language: filters.language,
      sort: filters.sort,
    }),
    [filters]
  );

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetching,
  } = useDiscoverMedia(queryFilters, true);

  const updateFilters = useCallback(
    (patch: Partial<FilterState>) => {
      const next: FilterState = { ...filters, ...patch };
      // Reset genre selection when switching media type (IDs differ between movie & TV)
      if (patch.type && patch.type !== filters.type && patch.genreIds === undefined) {
        next.genreIds = [];
      }
      if (next.type === 'anime') next.genreIds = [];
      setSearchParams(serializeFilters(next), { replace: true });
    },
    [filters, setSearchParams]
  );

  const clearAll = useCallback(() => {
    setSearchParams({}, { replace: true });
  }, [setSearchParams]);

  const toggleGenre = useCallback(
    (id: number) => {
      const has = filters.genreIds.includes(id);
      updateFilters({
        genreIds: has ? filters.genreIds.filter((g) => g !== id) : [...filters.genreIds, id],
      });
    },
    [filters.genreIds, updateFilters]
  );

  const results = useMemo(() => {
    const seen = new Set<string>();
    const all = (data?.pages ?? []).flatMap((page) => page.results);
    return all.filter((item) => {
      const key = `${'title' in item ? 'movie' : 'tv'}-${item.id}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [data]);

  const totalResults = data?.pages?.[0]?.total_results ?? 0;

  const activeFilterCount =
    (filters.type !== 'all' ? 1 : 0) +
    (filters.genreIds.length > 0 ? 1 : 0) +
    (filters.year ? 1 : 0) +
    (filters.minRating > 0 ? 1 : 0) +
    (filters.language ? 1 : 0) +
    (filters.sort !== 'popularity' ? 1 : 0);

  const hasActiveFilters = activeFilterCount > 0;

  // Infinite loading sentinel
  const loadMoreRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = loadMoreRef.current;
    if (!el || !hasNextPage) return;
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { rootMargin: '480px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage, results.length]);

  const handleMoreInfo = useCallback((item: Movie | TVShow, mediaType: 'movie' | 'tv') => {
    setSelectedItem(item);
    setSelectedMediaType(mediaType);
    setIsModalOpen(true);
  }, []);

  const handlePlay = useCallback((item: Movie | TVShow, mediaType: 'movie' | 'tv') => {
    setSelectedItem(item);
    setSelectedMediaType(mediaType);
    setIsModalOpen(true);
  }, []);

  const genreName = (id: number) =>
    movieGenres.find((g) => g.id === id)?.name ??
    tvGenres.find((g) => g.id === id)?.name ??
    `Genre ${id}`;

  const jsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/browse' },
    { name: 'Discover', path: '/discover' },
  ]);

  /* Filter panel content (shared between sidebar & mobile drawer) */
  const filterPanel = (
    <div className="space-y-6">
      {/* Type */}
      <div>
        <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.16em] text-white/45">Type</p>
        <div className="grid grid-cols-2 gap-2">
          {TYPE_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const active = filters.type === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={active}
                onClick={() => updateFilters({ type: opt.value })}
                className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border text-[13px] font-semibold transition-all tv-focus-ring ${
                  active
                    ? 'border-cinema-red/60 bg-cinema-red/15 text-white shadow-[0_0_22px_-10px_rgba(242,48,75,0.8)]'
                    : 'border-white/[0.08] bg-white/[0.03] text-white/60 hover:border-white/20 hover:bg-white/[0.06] hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Genres */}
      {filters.type !== 'anime' && (
        <div>
          <div className="mb-2 flex items-center justify-between">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/45">Genres</p>
            {filters.genreIds.length > 0 && (
              <button
                type="button"
                onClick={() => updateFilters({ genreIds: [] })}
                className="text-[11px] font-semibold text-cinema-red transition-colors hover:text-[#FF8795]"
              >
                Clear
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {activeGenreList.length === 0 && (
              <div className="flex flex-wrap gap-1.5">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="skeleton h-8 w-20 rounded-full" />
                ))}
              </div>
            )}
            {activeGenreList.map((genre) => {
              const active = filters.genreIds.includes(genre.id);
              return (
                <button
                  key={genre.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleGenre(genre.id)}
                  className={`chip !h-8 !px-3 !text-xs tv-focus-ring ${active ? 'chip-active' : ''}`}
                >
                  {genre.name}
                </button>
              );
            })}
          </div>
          {filters.type === 'all' && (
            <p className="mt-2 text-[11px] leading-relaxed text-white/35">
              Showing genres shared by movies & series. Pick Movies or TV Shows for the full list.
            </p>
          )}
        </div>
      )}

      {/* Year + Rating */}
      <div className="grid grid-cols-2 gap-3">
        <SelectField
          id="discover-year"
          label="Year"
          value={filters.year}
          onChange={(value) => updateFilters({ year: value })}
          options={YEAR_OPTIONS}
        />
        <div>
          <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.16em] text-white/45">Rating</p>
          <div className="flex flex-wrap gap-1.5">
            {RATING_OPTIONS.map((opt) => {
              const active = filters.minRating === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => updateFilters({ minRating: opt.value })}
                  className={`inline-flex h-9 items-center rounded-lg border px-2.5 text-xs font-semibold transition-all tv-focus-ring ${
                    active
                      ? 'border-cinema-red/60 bg-cinema-red/15 text-white'
                      : 'border-white/[0.08] bg-white/[0.03] text-white/55 hover:border-white/20 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Language */}
      <SelectField
        id="discover-language"
        label="Language"
        value={filters.language}
        onChange={(value) => updateFilters({ language: value })}
        options={LANGUAGE_OPTIONS}
      />

      {/* Sort */}
      <SelectField
        id="discover-sort"
        label="Sort by"
        value={filters.sort}
        onChange={(value) => updateFilters({ sort: value as DiscoverSort })}
        options={SORT_OPTIONS}
      />

      {hasActiveFilters && (
        <button
          type="button"
          onClick={clearAll}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] text-sm font-semibold text-white/70 transition-colors hover:border-white/25 hover:bg-white/[0.08] hover:text-white"
        >
          <RotateCcw className="h-4 w-4" />
          Clear all filters
        </button>
      )}
    </div>
  );

  return (
    <>
      <SeoHead
        title={`Discover Movies, TV Shows & Anime — ${SITE_NAME}`}
        description={`Filter thousands of movies, TV shows and anime by genre, year, rating and language on ${SITE_NAME}. Find your next watch.`}
        canonicalPath="/discover"
        jsonLd={jsonLd}
      />

      <div className="min-h-screen bg-[#08090C]">
        {/* Hero header */}
        <section className="relative overflow-hidden border-b border-white/[0.06]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_20%_0%,rgba(242,48,75,0.18),transparent_55%),radial-gradient(ellipse_at_85%_20%,rgba(64,87,158,0.16),transparent_55%)]"
          />
          <div className="shell relative py-10 sm:py-14">
            <p className="eyebrow text-cinema-red">Discover · Your Cinema, Your World</p>
            <h1 className="display-title mt-3 max-w-3xl text-[clamp(2rem,4.6vw,3.6rem)]">
              Find your next <span className="text-gradient">obsession.</span>
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/55 sm:text-[15px]">
              Mix genre, year, rating and language to cut through thousands of titles. Every filter
              updates instantly — no reloads, no dead ends.
            </p>
          </div>
        </section>

        <div className="shell py-6 sm:py-8">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
            {/* Desktop sidebar */}
            <aside className="hidden w-[270px] shrink-0 lg:block">
              <div className="cinema-panel sticky top-[calc(var(--nav-height)+1.5rem)] max-h-[calc(100dvh-var(--nav-height)-3rem)] overflow-y-auto p-5 !rounded-2xl">
                <div className="mb-5 flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.05] text-cinema-red">
                    <SlidersHorizontal className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="font-display text-sm font-bold text-white">Filters</p>
                    <p className="text-[11px] text-white/40">
                      {activeFilterCount > 0 ? `${activeFilterCount} active` : 'Refine your browse'}
                    </p>
                  </div>
                </div>
                {filterPanel}
              </div>
            </aside>

            {/* Results */}
            <div className="min-w-0 flex-1">
              {/* Mobile controls */}
              <div className="mb-5 flex items-center gap-2 lg:hidden">
                <button
                  type="button"
                  onClick={() => setDrawerOpen(true)}
                  className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] text-sm font-semibold text-white transition-colors hover:bg-white/[0.09]"
                >
                  <Filter className="h-4 w-4 text-cinema-red" />
                  Filters
                  {activeFilterCount > 0 && (
                    <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-cinema-red px-1.5 text-[11px] font-bold text-white">
                      {activeFilterCount}
                    </span>
                  )}
                </button>
                <div className="relative h-11 flex-1">
                  <ArrowDownWideNarrow
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/45"
                  />
                  <select
                    aria-label="Sort results"
                    value={filters.sort}
                    onChange={(e) => updateFilters({ sort: e.target.value as DiscoverSort })}
                    className="h-11 w-full cursor-pointer appearance-none rounded-xl border border-white/10 bg-white/[0.05] pl-9 pr-3 text-sm font-medium text-white outline-none focus:border-cinema-red/60"
                  >
                    {SORT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value} className="bg-[#101319]">
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Result meta + active chips */}
              <div className="mb-5 flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-lg font-extrabold tracking-[-0.02em] text-white sm:text-xl">
                    {filters.type === 'anime'
                      ? 'Anime picks'
                      : filters.type === 'movie'
                        ? 'Movies'
                        : filters.type === 'tv'
                          ? 'TV Shows'
                          : 'Everything worth watching'}
                  </h2>
                  <p className="text-xs text-white/45" aria-live="polite">
                    {isLoading
                      ? 'Loading titles…'
                      : totalResults > 0
                        ? `${totalResults.toLocaleString()} title${totalResults === 1 ? '' : 's'} found`
                        : ''}
                  </p>
                </div>

                {hasActiveFilters && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {filters.type !== 'all' && (
                      <button
                        type="button"
                        onClick={() => updateFilters({ type: 'all' })}
                        className="chip chip-active !h-8 !gap-1.5 !px-3 !text-xs"
                      >
                        {TYPE_OPTIONS.find((t) => t.value === filters.type)?.label}
                        <X className="h-3 w-3" />
                      </button>
                    )}
                    {filters.genreIds.map((id) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => toggleGenre(id)}
                        className="chip chip-active !h-8 !gap-1.5 !px-3 !text-xs"
                      >
                        {genreName(id)}
                        <X className="h-3 w-3" />
                      </button>
                    ))}
                    {filters.year && (
                      <button
                        type="button"
                        onClick={() => updateFilters({ year: '' })}
                        className="chip chip-active !h-8 !gap-1.5 !px-3 !text-xs"
                      >
                        {filters.year}
                        <X className="h-3 w-3" />
                      </button>
                    )}
                    {filters.minRating > 0 && (
                      <button
                        type="button"
                        onClick={() => updateFilters({ minRating: 0 })}
                        className="chip chip-active !h-8 !gap-1.5 !px-3 !text-xs"
                      >
                        {filters.minRating}+ rating
                        <X className="h-3 w-3" />
                      </button>
                    )}
                    {filters.language && (
                      <button
                        type="button"
                        onClick={() => updateFilters({ language: '' })}
                        className="chip chip-active !h-8 !gap-1.5 !px-3 !text-xs"
                      >
                        {LANGUAGE_OPTIONS.find((l) => l.value === filters.language)?.label ??
                          filters.language.toUpperCase()}
                        <X className="h-3 w-3" />
                      </button>
                    )}
                    {filters.sort !== 'popularity' && (
                      <button
                        type="button"
                        onClick={() => updateFilters({ sort: 'popularity' })}
                        className="chip chip-active !h-8 !gap-1.5 !px-3 !text-xs"
                      >
                        {SORT_OPTIONS.find((s) => s.value === filters.sort)?.label}
                        <X className="h-3 w-3" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={clearAll}
                      className="ml-1 inline-flex h-8 items-center gap-1 rounded-full px-2.5 text-xs font-semibold text-white/50 transition-colors hover:text-white"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Clear all
                    </button>
                  </div>
                )}
              </div>

              {/* States */}
              {isLoading ? (
                <div
                  role="status"
                  aria-busy="true"
                  aria-label="Loading discover results"
                  className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 sm:gap-4 xl:grid-cols-5"
                >
                  {Array.from({ length: 15 }).map((_, i) => (
                    <div key={i} className="skeleton aspect-[2/3] !rounded-2xl" />
                  ))}
                </div>
              ) : isError ? (
                <div className="cinema-panel flex flex-col items-center px-6 py-16 text-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-cinema-red/30 bg-cinema-red/10 text-cinema-red">
                    <AlertCircle className="h-6 w-6" />
                  </span>
                  <h3 className="mt-5 font-display text-xl font-extrabold text-white">
                    Couldn’t load titles
                  </h3>
                  <p className="mt-2 max-w-sm text-sm leading-relaxed text-white/50">
                    {(error as Error)?.message?.includes('VITE_TMDB_API_KEY')
                      ? 'The catalogue is unavailable right now. Please try again in a moment.'
                      : 'Something went wrong while fetching the catalogue. Check your connection and try again.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => refetch()}
                    className="btn-primary-cinema mt-6 !h-11"
                  >
                    <RefreshCw className="h-4 w-4" />
                    Try again
                  </button>
                </div>
              ) : results.length === 0 ? (
                <div className="cinema-panel flex flex-col items-center px-6 py-16 text-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-white/50">
                    <SearchX className="h-6 w-6" />
                  </span>
                  <h3 className="mt-5 font-display text-xl font-extrabold text-white">
                    No titles match these filters
                  </h3>
                  <p className="mt-2 max-w-sm text-sm leading-relaxed text-white/50">
                    Try widening the year range, lowering the minimum rating, or removing a genre.
                  </p>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={clearAll}
                      className="btn-glass-cinema mt-6 !h-11"
                    >
                      <RotateCcw className="h-4 w-4" />
                      Clear all filters
                    </button>
                  )}
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 sm:gap-x-4 sm:gap-y-6 md:grid-cols-4 xl:grid-cols-5">
                    {results.map((item) => {
                      const mediaType: 'movie' | 'tv' = 'title' in item ? 'movie' : 'tv';
                      return (
                        <MediaCard
                          key={`${mediaType}-${item.id}`}
                          item={item}
                          onPlay={handlePlay}
                          onMoreInfo={handleMoreInfo}
                        />
                      );
                    })}
                  </div>

                  {/* Infinite loading sentinel + fallback */}
                  <div ref={loadMoreRef} className="h-4" aria-hidden="true" />
                  <div className="mt-8 flex flex-col items-center gap-3">
                    {isFetchingNextPage && (
                      <div className="grid w-full grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 sm:gap-x-4 md:grid-cols-4 xl:grid-cols-5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <div key={i} className="skeleton aspect-[2/3] !rounded-2xl" />
                        ))}
                      </div>
                    )}
                    {hasNextPage ? (
                      <button
                        type="button"
                        onClick={() => fetchNextPage()}
                        disabled={isFetchingNextPage || isFetching}
                        className="btn-glass-cinema !h-11 !px-6 text-sm"
                      >
                        {isFetchingNextPage ? (
                          <>
                            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/25 border-t-white" />
                            Loading more…
                          </>
                        ) : (
                          'Load more titles'
                        )}
                      </button>
                    ) : (
                      <p className="text-xs text-white/35">
                        You’ve reached the end of this collection.
                      </p>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile filter drawer */}
      <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
        <SheetContent
          side="bottom"
          className="flex max-h-[88dvh] flex-col gap-0 rounded-t-3xl border-t border-white/10 bg-[#0F1218] p-0 shadow-[0_-30px_80px_rgba(0,0,0,0.8)]"
        >
          <SheetHeader className="flex-row items-center justify-between space-y-0 border-b border-white/[0.07] px-5 py-4 text-left">
            <div>
              <SheetTitle className="font-display text-lg font-extrabold text-white">
                Refine results
              </SheetTitle>
              <p className="mt-0.5 text-xs text-white/45">
                {activeFilterCount > 0 ? `${activeFilterCount} filter${activeFilterCount === 1 ? '' : 's'} active` : 'Choose what to watch'}
              </p>
            </div>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto px-5 py-5">{filterPanel}</div>
          <div className="border-t border-white/[0.07] bg-[#0F1218] px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="btn-primary-cinema h-12 w-full text-[15px]"
            >
              {isLoading
                ? 'Loading…'
                : results.length > 0
                  ? `Show ${totalResults > 0 ? totalResults.toLocaleString() : results.length} titles`
                  : 'Show results'}
            </button>
          </div>
        </SheetContent>
      </Sheet>

      {/* Details / player modal */}
      {selectedItem && (
        <MediaModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setTimeout(() => setSelectedItem(null), 100);
          }}
          item={selectedItem}
          mediaType={selectedMediaType}
          onPlay={handlePlay}
          onMoreInfo={handleMoreInfo}
        />
      )}
    </>
  );
};

export default Discover;
