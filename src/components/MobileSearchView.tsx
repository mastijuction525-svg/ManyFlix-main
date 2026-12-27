import { useState, useEffect, useRef, useCallback, useMemo, memo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ChevronLeft,
  Clock,
  Flame,
  Loader2,
  Play,
  RefreshCw,
  Search,
  SearchX,
  Sparkles,
  Star,
  TrendingUp,
  X,
} from 'lucide-react';
import { Movie, TVShow } from '@/lib/tmdb';
import { useDebounce } from '@/hooks/useDebounce';
import { useSearch, useTrending } from '@/hooks/useTMDBQuery';
import {
  getSearchMediaType,
  getSearchTitle,
  getSearchYear,
  getSearchPosterUrl,
} from '@/lib/searchHelpers';
import {
  addSearchHistory,
  clearSearchHistory,
  getSearchCategory,
  getSearchHistory,
  removeSearchHistory,
  SEARCH_CATEGORY_LABELS,
  SearchCategory,
} from '@/lib/searchUtils';

const STORAGE_DISPLAY = 'mf_current_search';
const STORAGE_FOCUS = 'mf_search_focus';

interface SearchRowProps {
  item: Movie | TVShow;
  onPlay: (item: Movie | TVShow, mediaType: 'movie' | 'tv') => void;
  onMoreInfo: (item: Movie | TVShow, mediaType: 'movie' | 'tv') => void;
}

const SearchRow = memo(({ item, onPlay, onMoreInfo }: SearchRowProps) => {
  const mediaType = getSearchMediaType(item);
  const title = getSearchTitle(item);
  const year = getSearchYear(item);

  const handleRowClick = () => onMoreInfo(item, mediaType);

  return (
    <div
      role="button"
      tabIndex={0}
      className="group flex items-center gap-3 border-b border-white/[0.05] px-4 py-3 transition-colors active:bg-white/[0.06]"
      onClick={handleRowClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleRowClick();
        }
      }}
    >
      <div className="h-[76px] w-[54px] flex-shrink-0 overflow-hidden rounded-lg border border-white/[0.08] bg-[#1B202A]">
        <img
          src={getSearchPosterUrl(item, 'w92')}
          alt=""
          className="h-full w-full object-cover"
          loading="lazy"
        />
      </div>

      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 text-[15px] font-semibold leading-snug text-white">{title}</p>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
          {year && <span className="text-xs text-white/45">{year}</span>}
          <span className="rounded-md border border-white/10 bg-white/[0.04] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white/50">
            {mediaType === 'tv' ? 'TV' : 'Movie'}
          </span>
          {item.vote_average > 0 && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#F5C451]">
              <Star className="h-3 w-3 fill-current" />
              {item.vote_average.toFixed(1)}
            </span>
          )}
        </div>
      </div>

      <button
        type="button"
        className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/[0.06] text-white transition-transform active:scale-95"
        onClick={(e) => {
          e.stopPropagation();
          onPlay(item, mediaType);
        }}
        aria-label={`Play ${title}`}
      >
        <Play className="ml-0.5 h-4 w-4 fill-current" />
      </button>
    </div>
  );
});

SearchRow.displayName = 'SearchRow';

interface MobileSearchViewProps {
  initialQuery?: string;
  onPlay: (item: Movie | TVShow, mediaType: 'movie' | 'tv') => void;
  onMoreInfo: (item: Movie | TVShow, mediaType: 'movie' | 'tv') => void;
  onQueryChange?: (query: string) => void;
}

const TABS: SearchCategory[] = ['all', 'movie', 'tv', 'anime'];

export const MobileSearchView = ({
  initialQuery = '',
  onPlay,
  onMoreInfo,
  onQueryChange,
}: MobileSearchViewProps) => {
  const [query, setQuery] = useState(initialQuery);
  const [activeTab, setActiveTab] = useState<SearchCategory>('all');
  const [history, setHistory] = useState<string[]>(() => getSearchHistory());
  const debouncedQ = useDebounce(query, 300);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const {
    data: results = [],
    isLoading,
    isError,
    refetch,
  } = useSearch(debouncedQ, debouncedQ.trim().length > 0);
  const { data: trending = [] } = useTrending('all', 'week');

  const updateQuery = useCallback(
    (value: string) => {
      setQuery(value);
      onQueryChange?.(value);
      const trimmed = value.trim();
      if (trimmed) {
        sessionStorage.setItem(STORAGE_DISPLAY, trimmed);
      } else {
        sessionStorage.removeItem(STORAGE_DISPLAY);
      }
    },
    [onQueryChange]
  );

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  useEffect(() => {
    if (sessionStorage.getItem(STORAGE_FOCUS) === '1') {
      sessionStorage.removeItem(STORAGE_FOCUS);
      setTimeout(() => inputRef.current?.focus(), 100);
    } else {
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, []);

  useEffect(() => {
    if (initialQuery !== query) {
      setQuery(initialQuery);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuery]);

  useEffect(() => {
    setActiveTab('all');
  }, [debouncedQ.trim()]);

  // Keep history synced across surfaces
  useEffect(() => {
    const sync = () => setHistory(getSearchHistory());
    window.addEventListener('storage', sync);
    window.addEventListener('manyflix:search-sync', sync as EventListener);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('manyflix:search-sync', sync as EventListener);
    };
  }, []);

  const rememberTerm = useCallback((term: string) => {
    const next = addSearchHistory(term);
    setHistory(next);
    window.dispatchEvent(new CustomEvent('manyflix:search-sync'));
  }, []);

  const handleClose = () => {
    sessionStorage.removeItem(STORAGE_DISPLAY);
    sessionStorage.removeItem('mf_pending_search');
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/browse');
    }
  };

  const handleSubmit = () => {
    const trimmed = query.trim();
    if (!trimmed) return;
    rememberTerm(trimmed);
    inputRef.current?.blur();
  };

  const handleSelectTerm = (term: string) => {
    updateQuery(term);
    rememberTerm(term);
    setActiveTab('all');
  };

  const handleOpenResult = useCallback(
    (item: Movie | TVShow, mediaType: 'movie' | 'tv') => {
      const trimmed = debouncedQ.trim();
      if (trimmed) rememberTerm(trimmed);
      onMoreInfo(item, mediaType);
    },
    [debouncedQ, onMoreInfo, rememberTerm]
  );

  const handlePlayResult = useCallback(
    (item: Movie | TVShow, mediaType: 'movie' | 'tv') => {
      const trimmed = debouncedQ.trim();
      if (trimmed) rememberTerm(trimmed);
      onPlay(item, mediaType);
    },
    [debouncedQ, onPlay, rememberTerm]
  );

  const trimmedQ = debouncedQ.trim();
  const showDiscovery = !trimmedQ;
  const trendingItems = trending.slice(0, 10);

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

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-[#08090C] pt-safe pb-safe">
      {/* Ambient header glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-[radial-gradient(ellipse_at_50%_0%,rgba(242,48,75,0.16),transparent_65%)]"
      />

      {/* Header */}
      <div className="relative z-10 flex shrink-0 items-center gap-2 border-b border-white/[0.07] px-3 py-3">
        <button
          type="button"
          onClick={handleClose}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white/85 transition-colors active:bg-white/10 active:text-white"
          aria-label="Close search"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>

        <form
          className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] pl-3.5 pr-2 backdrop-blur-xl transition-colors focus-within:border-cinema-red/50"
          onSubmit={(e) => {
            e.preventDefault();
            handleSubmit();
          }}
          role="search"
        >
          <Search className="h-4 w-4 flex-shrink-0 text-white/45" aria-hidden />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => updateQuery(e.target.value)}
            placeholder="Search titles, people, genres…"
            aria-label="Search"
            enterKeyHint="search"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            className="min-w-0 flex-1 border-none bg-transparent text-base text-white caret-cinema-red outline-none placeholder:text-white/35 [&::-webkit-search-cancel-button]:hidden"
          />
          {isLoading && trimmedQ ? (
            <Loader2 className="h-4 w-4 flex-shrink-0 animate-spin text-white/50" aria-hidden />
          ) : query ? (
            <button
              type="button"
              onClick={() => {
                updateQuery('');
                inputRef.current?.focus();
              }}
              className="flex h-8 w-8 items-center justify-center rounded-full text-white/50 transition-colors active:bg-white/10 active:text-white"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          ) : null}
        </form>

        <button
          type="button"
          onClick={handleClose}
          className="shrink-0 px-1 text-sm font-semibold text-white/70 transition-colors active:text-white"
        >
          Cancel
        </button>
      </div>

      {/* Content */}
      <div ref={listRef} className="relative z-10 flex-1 overflow-y-auto overscroll-contain">
        {showDiscovery ? (
          <div className="pb-10">
            {/* AI Search entry */}
            <div className="px-4 pt-4">
              <button
                type="button"
                onClick={() => navigate('/ai-search')}
                className="group flex w-full items-center justify-between rounded-2xl border border-[#54b9c5]/20 bg-gradient-to-r from-[#54b9c5]/10 via-[#101319] to-[#101319] px-4 py-3.5 text-left transition-colors active:bg-white/[0.04]"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#54b9c5]/25 bg-[#54b9c5]/10">
                    <Sparkles className="h-[18px] w-[18px] text-[#7ed0d9]" />
                  </div>
                  <div>
                    <p className="flex items-center gap-2 text-sm font-bold text-white">
                      AI Search
                      <span className="rounded-full border border-[#54b9c5]/30 bg-[#54b9c5]/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#8fdfe8]">
                        Beta
                      </span>
                    </p>
                    <p className="mt-0.5 text-xs text-white/50">Describe a mood, get smart picks</p>
                  </div>
                </div>
                <span className="text-lg text-white/30 transition-transform group-active:translate-x-0.5">
                  ›
                </span>
              </button>
            </div>

            {/* Recent searches */}
            {history.length > 0 && (
              <section className="px-4 pt-6" aria-label="Recent searches">
                <div className="mb-2.5 flex items-center justify-between">
                  <h2 className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-white/45">
                    <Clock className="h-3.5 w-3.5 text-cinema-red" />
                    Recent searches
                  </h2>
                  <button
                    type="button"
                    onClick={() => setHistory(clearSearchHistory())}
                    className="text-xs font-semibold text-white/40 transition-colors active:text-white"
                  >
                    Clear
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {history.map((term) => (
                    <span
                      key={term}
                      className="inline-flex items-center rounded-full border border-white/[0.08] bg-white/[0.04] pl-0.5 pr-0.5"
                    >
                      <button
                        type="button"
                        onClick={() => handleSelectTerm(term)}
                        className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium text-white/80 active:text-white"
                      >
                        <Clock className="h-3.5 w-3.5 text-white/35" />
                        {term}
                      </button>
                      <button
                        type="button"
                        onClick={() => setHistory(removeSearchHistory(term))}
                        aria-label={`Remove ${term} from recent searches`}
                        className="mr-0.5 flex h-7 w-7 items-center justify-center rounded-full text-white/35 active:bg-white/10 active:text-white"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
              </section>
            )}

            {/* Trending searches */}
            {trendingItems.length > 0 && (
              <section className="px-4 pt-6" aria-label="Trending searches">
                <h2 className="mb-2.5 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-white/45">
                  <TrendingUp className="h-3.5 w-3.5 text-cinema-red" />
                  Trending searches
                </h2>
                <div className="flex flex-wrap gap-2">
                  {trendingItems.slice(0, 8).map((item, i) => {
                    const term = getSearchTitle(item);
                    return (
                      <button
                        key={`${term}-${i}`}
                        type="button"
                        onClick={() => handleSelectTerm(term)}
                        className="inline-flex h-9 items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.04] px-3.5 text-[13px] font-medium text-white/80 transition-colors active:border-cinema-red/40 active:bg-cinema-red/10 active:text-white"
                      >
                        <span className="font-display text-[11px] font-extrabold text-cinema-red">
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        {term}
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Trending titles */}
            <section className="pt-7" aria-label="Trending titles">
              <div className="mb-1 flex items-center justify-between px-4">
                <h2 className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-white/45">
                  <Flame className="h-3.5 w-3.5 text-cinema-red" />
                  Trending on ManyFlix
                </h2>
              </div>
              {trendingItems.length > 0 ? (
                trendingItems.map((item) => (
                  <SearchRow
                    key={`trend-${getSearchMediaType(item)}-${item.id}`}
                    item={item}
                    onPlay={onPlay}
                    onMoreInfo={onMoreInfo}
                  />
                ))
              ) : (
                <p className="px-4 py-12 text-center text-sm text-white/40">
                  Search for movies, TV shows, and more
                </p>
              )}
            </section>
          </div>
        ) : (
          <div>
            {/* Category tabs */}
            <div
              role="tablist"
              aria-label="Filter results by category"
              className="no-scrollbar flex gap-2 overflow-x-auto px-4 py-3"
            >
              {TABS.map((tab) => {
                const active = activeTab === tab;
                const disabled = !isLoading && !isError && counts[tab] === 0 && tab !== 'all';
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    disabled={disabled}
                    onClick={() => setActiveTab(tab)}
                    className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-semibold transition-colors disabled:opacity-35 ${
                      active
                        ? 'border-cinema-red/60 bg-cinema-red/15 text-white'
                        : 'border-white/[0.08] bg-white/[0.03] text-white/60 active:bg-white/[0.07]'
                    }`}
                  >
                    {SEARCH_CATEGORY_LABELS[tab]}
                    {!isLoading && !isError && (
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                          active ? 'bg-white/15 text-white' : 'bg-white/[0.06] text-white/45'
                        }`}
                      >
                        {counts[tab]}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Results body */}
            {isLoading ? (
              <div className="pt-1" role="status" aria-busy="true" aria-label="Loading results">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-3 px-4 py-3">
                    <div className="skeleton h-[76px] w-[54px] shrink-0 !rounded-lg" />
                    <div className="flex-1 space-y-2">
                      <div className="skeleton h-4 w-3/4 !rounded-md" />
                      <div className="skeleton h-3 w-1/3 !rounded-md" />
                    </div>
                    <div className="skeleton h-10 w-10 shrink-0 !rounded-full" />
                  </div>
                ))}
              </div>
            ) : isError ? (
              <div className="flex flex-col items-center px-6 py-16 text-center" role="alert">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-cinema-red/30 bg-cinema-red/10 text-cinema-red">
                  <AlertCircle className="h-6 w-6" />
                </span>
                <h3 className="mt-4 font-display text-lg font-extrabold text-white">
                  Search hit a snag
                </h3>
                <p className="mt-1.5 max-w-xs text-sm leading-relaxed text-white/50">
                  We couldn’t fetch results for “{trimmedQ}”. Check your connection and try again.
                </p>
                <button
                  type="button"
                  onClick={() => refetch()}
                  className="btn-primary-cinema mt-5 !h-10 !px-5 text-sm"
                >
                  <RefreshCw className="h-4 w-4" />
                  Try again
                </button>
              </div>
            ) : results.length === 0 ? (
              <div className="flex flex-col items-center px-6 py-16 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-white/50">
                  <SearchX className="h-6 w-6" />
                </span>
                <h3 className="mt-4 font-display text-lg font-extrabold text-white">
                  No results for “{trimmedQ}”
                </h3>
                <p className="mt-1.5 max-w-xs text-sm leading-relaxed text-white/50">
                  Check the spelling or try a shorter title. You can also explore by genre in
                  Discover.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    handleClose();
                    navigate('/discover');
                  }}
                  className="btn-glass-cinema mt-5 !h-10 !px-5 text-sm"
                >
                  Explore Discover
                </button>
              </div>
            ) : filteredResults.length === 0 ? (
              <div className="flex flex-col items-center px-6 py-16 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-white/50">
                  <SearchX className="h-6 w-6" />
                </span>
                <h3 className="mt-4 font-display text-lg font-extrabold text-white">
                  No {SEARCH_CATEGORY_LABELS[activeTab]} in these results
                </h3>
                <p className="mt-1.5 max-w-xs text-sm leading-relaxed text-white/50">
                  We found {results.length} title{results.length === 1 ? '' : 's'} for “{trimmedQ}”
                  in other categories.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('all')}
                  className="btn-glass-cinema mt-5 !h-10 !px-5 text-sm"
                >
                  Show all results
                </button>
              </div>
            ) : (
              <>
                <p className="px-4 pb-1 pt-2 text-xs text-white/40" aria-live="polite">
                  {results.length} result{results.length !== 1 ? 's' : ''} for “{trimmedQ}”
                </p>
                {filteredResults.map((item) => (
                  <SearchRow
                    key={`${getSearchMediaType(item)}-${item.id}`}
                    item={item}
                    onPlay={handlePlayResult}
                    onMoreInfo={handleOpenResult}
                  />
                ))}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
