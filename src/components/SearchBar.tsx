import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  Clock,
  Flame,
  Loader2,
  Play,
  Search,
  Sparkles,
  Star,
  TrendingUp,
  X,
} from 'lucide-react';
import { Movie, TVShow, searchMulti } from '@/lib/tmdb';
import { useDebounce } from '@/hooks/useDebounce';
import { useIsMobile } from '@/hooks/use-mobile';
import { useNavbarSearchRegistry } from '@/context/NavbarSearchContext';
import {
  getSearchMediaType,
  getSearchTitle,
  getSearchPosterUrl,
  getSearchYear,
  isSearchMediaResult,
} from '@/lib/searchHelpers';
import {
  addSearchHistory,
  clearSearchHistory,
  getSearchHistory,
  removeSearchHistory,
} from '@/lib/searchUtils';
import { useTrending } from '@/hooks/useTMDBQuery';

const STORAGE_PENDING = 'mf_pending_search';
const STORAGE_DISPLAY = 'mf_current_search';
const STORAGE_FOCUS = 'mf_search_focus';

interface SearchBarProps {
  onSearchOpen?: (open: boolean) => void;
}

export const SearchBar = ({ onSearchOpen }: SearchBarProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<(Movie | TVShow)[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [history, setHistory] = useState<string[]>(() => getSearchHistory());

  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const debouncedQ = useDebounce(query, 280);

  const location = useLocation();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const { notifySearch, onPlay, onMoreInfo } = useNavbarSearchRegistry();
  const { data: trending = [] } = useTrending('all', 'week');

  const trendingTerms = useMemo(
    () =>
      trending
        .slice(0, 6)
        .map((item) => getSearchTitle(item))
        .filter(Boolean),
    [trending]
  );

  const trimmedQ = query.trim();
  const showDiscovery = isOpen && !trimmedQ;

  const openSearch = useCallback(() => {
    if (isMobile) {
      sessionStorage.setItem(STORAGE_FOCUS, '1');
      if (location.pathname !== '/search') {
        navigate('/search');
      }
      onSearchOpen?.(true);
      return;
    }
    setHistory(getSearchHistory());
    setIsOpen(true);
    onSearchOpen?.(true);
    setTimeout(() => inputRef.current?.focus(), 60);
  }, [isMobile, location.pathname, navigate, onSearchOpen]);

  const closeSearch = useCallback(() => {
    setIsOpen(false);
    setQuery('');
    setSuggestions([]);
    setHasError(false);
    setActiveIndex(-1);
    onSearchOpen?.(false);
  }, [onSearchOpen]);

  const commitFullSearch = useCallback(
    (q: string) => {
      const trimmed = q.trim();
      notifySearch(trimmed);

      if (trimmed) {
        addSearchHistory(trimmed);
        setHistory(getSearchHistory());
        sessionStorage.setItem(STORAGE_DISPLAY, trimmed);
        if (location.pathname === '/search') return;

        if (location.pathname === '/browse' || location.pathname === '/') {
          return;
        }

        sessionStorage.setItem(STORAGE_PENDING, trimmed);
        navigate('/search');
      } else {
        sessionStorage.removeItem(STORAGE_PENDING);
        sessionStorage.removeItem(STORAGE_DISPLAY);
        if (location.pathname === '/search') {
          navigate('/browse');
        }
      }
    },
    [location.pathname, navigate, notifySearch]
  );

  // Global "/" or Cmd/Ctrl+K shortcut opens search
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);
      if (typing) return;
      if (e.key === '/' || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) {
        if (isMobile) return;
        e.preventDefault();
        if (!isOpen) openSearch();
        else inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isMobile, isOpen, openSearch]);

  useEffect(() => {
    if (location.pathname !== '/search') return;
    setIsOpen(true);
    const pending = sessionStorage.getItem(STORAGE_PENDING);
    const stored = sessionStorage.getItem(STORAGE_DISPLAY) || '';
    const initial = pending || stored;
    if (initial) {
      setQuery(initial);
      notifySearch(initial);
      if (pending) sessionStorage.removeItem(STORAGE_PENDING);
    }
  }, [location.pathname, notifySearch]);

  useEffect(() => {
    if (location.pathname !== '/search' || !isOpen) return;
    notifySearch(debouncedQ);
    const trimmed = debouncedQ.trim();
    if (trimmed) {
      sessionStorage.setItem(STORAGE_DISPLAY, trimmed);
    } else {
      sessionStorage.removeItem(STORAGE_DISPLAY);
    }
  }, [debouncedQ, location.pathname, isOpen, notifySearch]);

  // Keep history in sync when other surfaces update it
  useEffect(() => {
    if (!isOpen) return;
    const sync = () => setHistory(getSearchHistory());
    window.addEventListener('storage', sync);
    window.addEventListener('manyflix:search-sync', sync as EventListener);
    window.addEventListener('focus', sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('manyflix:search-sync', sync as EventListener);
      window.removeEventListener('focus', sync);
    };
  }, [isOpen]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        closeSearch();
      }
    };
    if (isOpen) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [isOpen, closeSearch]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeSearch();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [closeSearch]);

  useEffect(() => {
    if (!debouncedQ.trim()) {
      setSuggestions([]);
      setHasError(false);
      setIsLoading(false);
      return;
    }
    let cancelled = false;
    setIsLoading(true);
    setHasError(false);
    searchMulti(debouncedQ)
      .then((res) => {
        if (!cancelled) {
          const items = (res?.results ?? []).filter(isSearchMediaResult).slice(0, 8);
          setSuggestions(items);
          setActiveIndex(-1);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setSuggestions([]);
          setHasError(true);
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [debouncedQ]);

  const handleSuggestionSelect = (item: Movie | TVShow) => {
    if (trimmedQ) {
      addSearchHistory(trimmedQ);
      setHistory(getSearchHistory());
    }
    if (onMoreInfo) {
      onMoreInfo(item, getSearchMediaType(item));
    }
    closeSearch();
  };

  const handlePlayClick = (e: React.MouseEvent, item: Movie | TVShow) => {
    e.stopPropagation();
    if (onPlay) {
      onPlay(item, getSearchMediaType(item));
    }
    closeSearch();
  };

  const handleSeeAll = (term?: string) => {
    const value = (term ?? query).trim();
    if (!value) return;
    setQuery(value);
    commitFullSearch(value);
    closeSearch();
  };

  const handleHistoryTerm = (term: string) => {
    if (location.pathname === '/search') {
      setQuery(term);
      notifySearch(term);
      sessionStorage.setItem(STORAGE_DISPLAY, term);
      addSearchHistory(term);
      setHistory(getSearchHistory());
      return;
    }
    handleSeeAll(term);
  };

  const handleRemoveHistory = (e: React.MouseEvent, term: string) => {
    e.stopPropagation();
    setHistory(removeSearchHistory(term));
  };

  const handleClearHistory = () => {
    setHistory(clearSearchHistory());
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown' && suggestions.length) {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, suggestions.length - 1));
      return;
    }
    if (e.key === 'ArrowUp' && suggestions.length) {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, -1));
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      if (activeIndex >= 0 && suggestions[activeIndex]) {
        handleSuggestionSelect(suggestions[activeIndex]);
      } else if (trimmedQ) {
        handleSeeAll();
      }
    }
  };

  if (isMobile && location.pathname === '/search') {
    return null;
  }

  if (isMobile) {
    return (
      <button
        type="button"
        onClick={openSearch}
        className="flex h-10 w-10 items-center justify-center rounded-full text-white/75 transition-colors hover:bg-white/10 hover:text-white active:scale-95 md:hidden"
        aria-label="Open search"
      >
        <Search className="h-5 w-5" />
      </button>
    );
  }

  return (
    <div ref={containerRef} className="relative hidden items-center md:flex">
      {!isOpen && (
        <button
          type="button"
          onClick={openSearch}
          className="group flex h-10 items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.04] px-3 text-white/65 transition-all duration-300 hover:border-white/20 hover:bg-white/[0.08] hover:text-white xl:px-3.5"
          aria-label="Open search"
        >
          <Search className="h-4 w-4 transition-transform duration-300 group-hover:scale-110" />
          <span className="hidden text-[13px] font-medium xl:inline">Search</span>
          <kbd className="hidden items-center rounded-md border border-white/10 bg-black/30 px-1.5 py-0.5 font-sans text-[10px] font-semibold text-white/40 xl:inline-flex">
            /
          </kbd>
        </button>
      )}

      {isOpen && (
        <div
          className="
            flex h-10 items-center gap-2 rounded-full
            border border-white/15 bg-white/[0.07] backdrop-blur-xl
            pl-3 pr-1.5
            w-[240px] sm:w-[300px] md:w-[340px] lg:w-[360px]
            shadow-[0_10px_30px_-14px_rgba(0,0,0,0.8)]
            transition-all duration-200 focus-within:border-cinema-red/50 focus-within:bg-white/[0.09]
          "
        >
          <Search className="h-4 w-4 flex-shrink-0 text-white/50" aria-hidden />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Titles, people, genres…"
            aria-label="Search"
            aria-expanded={isOpen}
            aria-controls="navbar-search-panel"
            aria-autocomplete="list"
            autoComplete="off"
            spellCheck={false}
            className="min-w-0 flex-1 border-none bg-transparent text-sm text-white caret-cinema-red outline-none placeholder:text-white/35 [&::-webkit-search-cancel-button]:hidden"
          />
          {isLoading ? (
            <Loader2 className="h-4 w-4 flex-shrink-0 animate-spin text-white/50" aria-hidden />
          ) : query ? (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSuggestions([]);
                inputRef.current?.focus();
              }}
              className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full text-white/55 transition-colors hover:bg-white/10 hover:text-white"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : null}
          <button
            type="button"
            onClick={closeSearch}
            className="flex h-7 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] px-2 text-[10px] font-semibold text-white/45 transition-colors hover:border-white/25 hover:text-white"
            aria-label="Close search"
          >
            Esc
          </button>
        </div>
      )}

      {showDiscovery && (
        <div
          id="navbar-search-panel"
          className="absolute right-0 top-full z-[200] mt-2 w-[min(calc(100vw-1.5rem),420px)] overflow-hidden rounded-2xl border border-white/10 bg-[#0D1015]/95 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.95)] backdrop-blur-2xl"
        >
          {/* Recent searches */}
          {history.length > 0 && (
            <div className="border-b border-white/[0.06] px-4 py-3.5">
              <div className="mb-2.5 flex items-center justify-between">
                <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-white/40">
                  <Clock className="h-3 w-3" />
                  Recent searches
                </p>
                <button
                  type="button"
                  onClick={handleClearHistory}
                  className="text-[11px] font-semibold text-white/40 transition-colors hover:text-white"
                >
                  Clear
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {history.slice(0, 5).map((term) => (
                  <span
                    key={term}
                    className="group inline-flex items-center rounded-full border border-white/[0.08] bg-white/[0.04] pl-0.5 pr-0.5 transition-colors hover:border-white/20 hover:bg-white/[0.08]"
                  >
                    <button
                      type="button"
                      onClick={() => handleHistoryTerm(term)}
                      className="inline-flex h-8 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium text-white/75 transition-colors hover:text-white"
                    >
                      <Clock className="h-3 w-3 text-white/35" />
                      {term}
                    </button>
                    <button
                      type="button"
                      onClick={(e) => handleRemoveHistory(e, term)}
                      aria-label={`Remove ${term} from recent searches`}
                      className="mr-0.5 flex h-6 w-6 items-center justify-center rounded-full text-white/35 transition-colors hover:bg-white/10 hover:text-white"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Trending searches */}
          {trendingTerms.length > 0 && (
            <div className="border-b border-white/[0.06] px-4 py-3.5">
              <p className="mb-2.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-white/40">
                <TrendingUp className="h-3 w-3 text-cinema-red" />
                Trending searches
              </p>
              <div className="flex flex-wrap gap-1.5">
                {trendingTerms.map((term, i) => (
                  <button
                    key={`${term}-${i}`}
                    type="button"
                    onClick={() => handleHistoryTerm(term)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.04] px-2.5 text-xs font-medium text-white/75 transition-colors hover:border-cinema-red/40 hover:bg-cinema-red/10 hover:text-white"
                  >
                    <Flame className="h-3 w-3 text-cinema-red" />
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Footer shortcuts */}
          <div className="flex items-center justify-between gap-2 px-4 py-3">
            <Link
              to="/search"
              onClick={closeSearch}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/55 transition-colors hover:text-white"
            >
              <Search className="h-3.5 w-3.5" />
              Open full search
              <ArrowUpRight className="h-3 w-3" />
            </Link>
            <Link
              to="/ai-search"
              onClick={closeSearch}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#54b9c5]/25 bg-[#54b9c5]/10 px-2.5 py-1 text-[11px] font-semibold text-[#8fdfe8] transition-colors hover:bg-[#54b9c5]/20"
            >
              <Sparkles className="h-3 w-3" />
              AI Search
            </Link>
          </div>
        </div>
      )}

      {isOpen && trimmedQ && (
        <div
          id="navbar-search-panel"
          role="listbox"
          aria-label="Search suggestions"
          className="absolute right-0 top-full z-[200] mt-2 max-h-[min(70vh,560px)] w-[min(calc(100vw-1.5rem),420px)] overflow-y-auto rounded-2xl border border-white/10 bg-[#0D1015]/95 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.95)] backdrop-blur-2xl"
        >
          {hasError && (
            <div className="flex flex-col items-center gap-2 px-4 py-7 text-center">
              <p className="text-sm font-medium text-white/75">Suggestions couldn’t load</p>
              <p className="text-xs text-white/40">Press Enter to search anyway.</p>
            </div>
          )}

          {!hasError && !isLoading && suggestions.length === 0 && (
            <div className="px-4 py-7 text-center">
              <p className="text-sm font-medium text-white/75">No quick matches for “{trimmedQ}”</p>
              <button
                type="button"
                onClick={() => handleSeeAll()}
                className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.05] px-3.5 py-1.5 text-xs font-semibold text-white/80 transition-colors hover:border-white/25 hover:text-white"
              >
                Search anyway
                <ArrowUpRight className="h-3 w-3" />
              </button>
            </div>
          )}

          {isLoading && suggestions.length === 0 && (
            <div className="space-y-1 p-2" aria-hidden="true">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3 px-2 py-2">
                  <div className="skeleton h-16 w-11 shrink-0 !rounded-lg" />
                  <div className="flex-1 space-y-2">
                    <div className="skeleton h-3.5 w-3/4 !rounded-md" />
                    <div className="skeleton h-3 w-1/3 !rounded-md" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {suggestions.map((item, index) => {
            const title = getSearchTitle(item);
            const mediaType = getSearchMediaType(item);
            const year = getSearchYear(item);
            const active = index === activeIndex;
            return (
              <div
                key={`${mediaType}-${item.id}`}
                role="option"
                aria-selected={active}
                tabIndex={-1}
                className={`group flex cursor-pointer items-center gap-3 px-3 py-2.5 transition-colors duration-100 ${
                  active ? 'bg-white/[0.09]' : 'hover:bg-white/[0.06]'
                } ${index > 0 ? 'border-t border-white/[0.04]' : ''}`}
                onClick={() => handleSuggestionSelect(item)}
                onMouseEnter={() => setActiveIndex(index)}
              >
                <div className="h-[64px] w-[45px] flex-shrink-0 overflow-hidden rounded-lg border border-white/[0.08] bg-[#1B202A]">
                  <img
                    src={getSearchPosterUrl(item)}
                    alt=""
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="line-clamp-1 text-[13.5px] font-semibold leading-snug text-white">
                    {title}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                    {year && <span className="text-[11px] text-white/45">{year}</span>}
                    <span className="rounded-md border border-white/10 bg-white/[0.04] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white/50">
                      {mediaType === 'tv' ? 'TV' : 'Movie'}
                    </span>
                    {item.vote_average > 0 && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#F5C451]">
                        <Star className="h-3 w-3 fill-current" />
                        {item.vote_average.toFixed(1)}
                      </span>
                    )}
                  </div>
                </div>

                {onPlay && (
                  <button
                    type="button"
                    className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white/80 opacity-0 transition-all duration-150 hover:border-white hover:bg-white hover:text-black focus:opacity-100 group-hover:opacity-100 group-focus-within:opacity-100"
                    onClick={(e) => handlePlayClick(e, item)}
                    aria-label={`Play ${title}`}
                  >
                    <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
                  </button>
                )}
              </div>
            );
          })}

          {suggestions.length > 0 && (
            <div className="sticky bottom-0 flex items-center justify-between gap-2 border-t border-white/[0.07] bg-[#0D1015]/95 px-4 py-3 backdrop-blur-xl">
              <button
                type="button"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/70 transition-colors hover:text-white"
                onClick={() => handleSeeAll()}
              >
                See all results for “{trimmedQ}”
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
              <span className="hidden shrink-0 items-center gap-1 text-[10px] text-white/30 sm:inline-flex">
                <kbd className="rounded border border-white/10 px-1 py-0.5 font-sans">↑↓</kbd>
                <kbd className="rounded border border-white/10 px-1 py-0.5 font-sans">↵</kbd>
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
