import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Clock,
  Film,
  Flame,
  RefreshCw,
  Search,
  SearchX,
  Sparkles,
  Trash2,
  TrendingUp,
  Tv,
  X,
} from 'lucide-react';
import { Movie, TVShow } from '@/lib/tmdb';
import { MediaCard } from './MediaCard';
import { useTrending } from '@/hooks/useTMDBQuery';
import {
  addSearchHistory,
  clearSearchHistory,
  getSearchCategory,
  getSearchHistory,
  removeSearchHistory,
  SEARCH_CATEGORY_LABELS,
  SearchCategory,
} from '@/lib/searchUtils';

interface SearchResultsProps {
  results: (Movie | TVShow)[];
  query: string;
  onPlay: (item: Movie | TVShow, mediaType: 'movie' | 'tv') => void;
  onMoreInfo: (item: Movie | TVShow, mediaType: 'movie' | 'tv') => void;
  isLoading?: boolean;
  isError?: boolean;
  onRetry?: () => void;
  /** When provided, chip clicks reuse the page's query state instead of navigating. */
  onQuerySelect?: (query: string) => void;
}

const TABS: { value: SearchCategory; icon: typeof Film }[] = [
  { value: 'all', icon: Sparkles },
  { value: 'movie', icon: Film },
  { value: 'tv', icon: Tv },
  { value: 'anime', icon: Flame },
];

const getTitle = (item: Movie | TVShow) => ('title' in item ? item.title : item.name);

const ResultGrid = memo(
  ({
    items,
    onPlay,
    onMoreInfo,
  }: {
    items: (Movie | TVShow)[];
    onPlay: (item: Movie | TVShow, mediaType: 'movie' | 'tv') => void;
    onMoreInfo: (item: Movie | TVShow, mediaType: 'movie' | 'tv') => void;
  }) => (
    <div className="grid grid-cols-2 gap-x-3 gap-y-5 min-[420px]:grid-cols-3 sm:gap-x-4 sm:gap-y-6 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
      {items.map((item) => {
        const mediaType: 'movie' | 'tv' = 'title' in item ? 'movie' : 'tv';
        return (
          <MediaCard
            key={`${mediaType}-${item.id}`}
            item={item}
            onPlay={onPlay}
            onMoreInfo={onMoreInfo}
          />
        );
      })}
    </div>
  )
);
ResultGrid.displayName = 'ResultGrid';

const GridSkeleton = memo(({ count = 12 }: { count?: number }) => (
  <div
    role="status"
    aria-busy="true"
    aria-label="Loading search results"
    className="grid grid-cols-2 gap-x-3 gap-y-5 min-[420px]:grid-cols-3 sm:gap-x-4 sm:gap-y-6 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6"
  >
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="skeleton aspect-[2/3] !rounded-2xl" />
    ))}
  </div>
));
GridSkeleton.displayName = 'GridSkeleton';

export const SearchResults = ({
  results,
  query,
  onPlay,
  onMoreInfo,
  isLoading = false,
  isError = false,
  onRetry,
  onQuerySelect,
}: SearchResultsProps) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<SearchCategory>('all');
  const [history, setHistory] = useState<string[]>(() => getSearchHistory());
  const { data: trending = [] } = useTrending('all', 'week');

  const trimmedQuery = query.trim();

  // Reset tab + record the committed query in search history
  useEffect(() => {
    setActiveTab('all');
  }, [trimmedQuery]);

  useEffect(() => {
    if (!trimmedQuery) return;
    const timer = window.setTimeout(() => {
      setHistory(addSearchHistory(trimmedQuery));
    }, 800);
    return () => window.clearTimeout(timer);
  }, [trimmedQuery]);

  // Keep history fresh if another surface (mobile search) edits it
  useEffect(() => {
    const sync = () => setHistory(getSearchHistory());
    window.addEventListener('storage', sync);
    window.addEventListener('focus', sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('focus', sync);
    };
  }, []);

  const selectTerm = useCallback(
    (term: string) => {
      setHistory(addSearchHistory(term));
      window.dispatchEvent(new CustomEvent('manyflix:search-sync', { detail: term }));
      if (onQuerySelect) {
        onQuerySelect(term);
      } else {
        navigate(`/search?q=${encodeURIComponent(term)}`);
      }
    },
    [navigate, onQuerySelect]
  );

  const handleRemoveHistory = useCallback((term: string) => {
    setHistory(removeSearchHistory(term));
  }, []);

  const handleClearHistory = useCallback(() => {
    setHistory(clearSearchHistory());
  }, []);

  const counts = useMemo(() => {
    const base: Record<SearchCategory, number> = { all: results.length, movie: 0, tv: 0, anime: 0 };
    results.forEach((item) => {
      base[getSearchCategory(item)] += 1;
    });
    return base;
  }, [results]);

  const filteredResults = useMemo(() => {
    if (activeTab === 'all') return results;
    return results.filter((item) => getSearchCategory(item) === activeTab);
  }, [results, activeTab]);

  const trendingTerms = useMemo(
    () =>
      trending
        .slice(0, 8)
        .map((item) => getTitle(item))
        .filter(Boolean),
    [trending]
  );

  /* ─────────────────────── Empty-query discovery state ─────────────────────── */
  if (!trimmedQuery) {
    return (
      <div className="shell pb-16 pt-8 sm:pt-10">
        <div className="relative overflow-hidden rounded-3xl border border-white/[0.07] bg-[radial-gradient(ellipse_at_15%_0%,rgba(242,48,75,0.2),transparent_55%),radial-gradient(ellipse_at_90%_100%,rgba(64,87,158,0.18),transparent_55%)] p-6 sm:p-10">
          <p className="eyebrow text-cinema-red">Search · Your Cinema, Your World</p>
          <h1 className="display-title mt-3 max-w-2xl text-[clamp(1.9rem,4vw,3.2rem)]">
            What are you in the <span className="text-gradient">mood</span> for?
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/55 sm:text-[15px]">
            Search movies, TV shows and anime from right here — or use the search bar above for
            instant suggestions as you type.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/discover" className="btn-primary-cinema !h-11 !px-5 text-sm">
              <Search className="h-4 w-4" />
              Browse with filters
            </Link>
            <Link to="/ai-search" className="btn-glass-cinema !h-11 !px-5 text-sm">
              <Sparkles className="h-4 w-4 text-[#7ed0d9]" />
              AI Search
              <span className="rounded-full border border-[#54b9c5]/30 bg-[#54b9c5]/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#7ed0d9]">
                Beta
              </span>
            </Link>
          </div>
        </div>

        {/* Recent searches */}
        {history.length > 0 && (
          <section className="mt-9" aria-label="Recent searches">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-[0.16em] text-white/60">
                <Clock className="h-4 w-4 text-cinema-red" />
                Recent searches
              </h2>
              <button
                type="button"
                onClick={handleClearHistory}
                className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold text-white/45 transition-colors hover:text-white"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {history.map((term) => (
                <span
                  key={term}
                  className="group inline-flex items-center gap-1 rounded-full border border-white/[0.09] bg-white/[0.04] pl-1 pr-1.5 transition-colors hover:border-white/25 hover:bg-white/[0.08]"
                >
                  <button
                    type="button"
                    onClick={() => selectTerm(term)}
                    className="inline-flex h-9 items-center gap-2 rounded-full px-2.5 text-[13px] font-medium text-white/80 transition-colors hover:text-white"
                  >
                    <Clock className="h-3.5 w-3.5 text-white/35" />
                    {term}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemoveHistory(term)}
                    aria-label={`Remove ${term} from recent searches`}
                    className="flex h-7 w-7 items-center justify-center rounded-full text-white/35 transition-colors hover:bg-white/10 hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Trending searches */}
        {trendingTerms.length > 0 && (
          <section className="mt-8" aria-label="Trending searches">
            <h2 className="mb-3 flex items-center gap-2 font-display text-sm font-bold uppercase tracking-[0.16em] text-white/60">
              <TrendingUp className="h-4 w-4 text-cinema-red" />
              Trending searches
            </h2>
            <div className="flex flex-wrap gap-2">
              {trendingTerms.map((term, i) => (
                <button
                  key={`${term}-${i}`}
                  type="button"
                  onClick={() => selectTerm(term)}
                  className="chip !h-9 !gap-2 !px-3.5 !text-[13px]"
                >
                  <span className="font-display text-[11px] font-extrabold text-cinema-red">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  {term}
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Trending titles */}
        <section className="mt-10" aria-label="Trending right now">
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow mb-1.5 !text-[10px] text-cinema-red">Popular on ManyFlix</p>
              <h2 className="section-heading">Trending right now</h2>
            </div>
            <Link
              to="/discover"
              className="group inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-semibold text-white/60 transition-colors hover:text-white"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
          {trending.length > 0 ? (
            <ResultGrid items={trending.slice(0, 12)} onPlay={onPlay} onMoreInfo={onMoreInfo} />
          ) : (
            <GridSkeleton count={6} />
          )}
        </section>
      </div>
    );
  }

  /* ───────────────────────────── Query states ───────────────────────────── */
  return (
    <div className="shell pb-16 pt-8 sm:pt-10">
      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl border border-white/[0.07] bg-[linear-gradient(135deg,rgba(23,27,35,0.9),rgba(12,14,19,0.9))] p-5 sm:p-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-cinema-red/15 blur-3xl"
        />
        <div className="relative">
          <p className="eyebrow flex items-center gap-2 text-cinema-red">
            <Search className="h-3.5 w-3.5" />
            Search results
          </p>
          <div className="mt-2.5 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
            <h1 className="display-title min-w-0 break-words text-[clamp(1.6rem,3.4vw,2.6rem)]">
              Results for <span className="text-gradient">“{trimmedQuery}”</span>
            </h1>
            {!isLoading && !isError && (
              <p className="shrink-0 pb-1 text-sm text-white/45" aria-live="polite">
                {results.length} title{results.length === 1 ? '' : 's'} found
              </p>
            )}
          </div>

          {/* Category tabs */}
          <div
            role="tablist"
            aria-label="Filter search results by category"
            className="mt-5 flex gap-1.5 overflow-x-auto pb-1 no-scrollbar"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.value;
              const count = counts[tab.value];
              return (
                <button
                  key={tab.value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.value)}
                  disabled={!isLoading && !isError && count === 0 && tab.value !== 'all'}
                  className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-[13px] font-semibold transition-all tv-focus-ring disabled:cursor-not-allowed disabled:opacity-35 ${
                    active
                      ? 'border-cinema-red/60 bg-cinema-red/15 text-white shadow-[0_0_24px_-10px_rgba(242,48,75,0.8)]'
                      : 'border-white/[0.08] bg-white/[0.03] text-white/60 hover:border-white/20 hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  <Icon className={`h-3.5 w-3.5 ${active ? 'text-cinema-red' : ''}`} />
                  {SEARCH_CATEGORY_LABELS[tab.value]}
                  {!isLoading && !isError && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                        active ? 'bg-white/15 text-white' : 'bg-white/[0.06] text-white/45'
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="mt-7">
        {isLoading ? (
          <GridSkeleton count={12} />
        ) : isError ? (
          <div className="cinema-panel flex flex-col items-center px-6 py-16 text-center" role="alert">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-cinema-red/30 bg-cinema-red/10 text-cinema-red">
              <AlertCircle className="h-6 w-6" />
            </span>
            <h2 className="mt-5 font-display text-xl font-extrabold text-white">
              Search hit a snag
            </h2>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-white/50">
              We couldn’t fetch results for “{trimmedQuery}”. Check your connection and try again.
            </p>
            {onRetry && (
              <button type="button" onClick={onRetry} className="btn-primary-cinema mt-6 !h-11">
                <RefreshCw className="h-4 w-4" />
                Try again
              </button>
            )}
          </div>
        ) : results.length === 0 ? (
          <div className="cinema-panel flex flex-col items-center px-6 py-14 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-white/50">
              <SearchX className="h-6 w-6" />
            </span>
            <h2 className="mt-5 font-display text-xl font-extrabold text-white">
              No results for “{trimmedQuery}”
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-white/50">
              Try a different spelling, a shorter title, or explore one of these popular searches.
            </p>

            {(history.length > 0 || trendingTerms.length > 0) && (
              <div className="mt-6 flex max-w-2xl flex-wrap justify-center gap-2">
                {(history.length > 0 ? history : trendingTerms).slice(0, 6).map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => selectTerm(term)}
                    className="chip !h-9 !px-3.5 !text-[13px]"
                  >
                    {term}
                  </button>
                ))}
              </div>
            )}

            <Link to="/discover" className="btn-glass-cinema mt-7 !h-11 !px-5 text-sm">
              Explore Discover
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : filteredResults.length === 0 ? (
          <div className="cinema-panel flex flex-col items-center px-6 py-14 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-white/50">
              <SearchX className="h-6 w-6" />
            </span>
            <h2 className="mt-5 font-display text-xl font-extrabold text-white">
              No {SEARCH_CATEGORY_LABELS[activeTab]} in these results
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-white/50">
              We found {results.length} title{results.length === 1 ? '' : 's'} for “{trimmedQuery}”
              in other categories.
            </p>
            <button
              type="button"
              onClick={() => setActiveTab('all')}
              className="btn-glass-cinema mt-6 !h-11 !px-5 text-sm"
            >
              Show all results
            </button>
          </div>
        ) : (
          <ResultGrid items={filteredResults} onPlay={onPlay} onMoreInfo={onMoreInfo} />
        )}
      </div>
    </div>
  );
};
