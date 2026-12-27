import { Movie, TVShow } from '@/lib/tmdb';

export type SearchCategory = 'all' | 'movie' | 'tv' | 'anime';

export const SEARCH_HISTORY_KEY = 'manyflix_search_history';
const MAX_HISTORY = 8;

export const getSearchHistory = (): string[] => {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(SEARCH_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
      .slice(0, MAX_HISTORY);
  } catch {
    return [];
  }
};

const saveSearchHistory = (items: string[]) => {
  if (typeof window === 'undefined') return;
  try {
    if (items.length) {
      localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(items));
    } else {
      localStorage.removeItem(SEARCH_HISTORY_KEY);
    }
  } catch {
    /* storage may be full or blocked */
  }
};

export const addSearchHistory = (term: string): string[] => {
  const cleaned = term.trim().replace(/\s+/g, ' ');
  if (!cleaned) return getSearchHistory();
  const existing = getSearchHistory();
  const next = [
    cleaned,
    ...existing.filter((item) => item.toLowerCase() !== cleaned.toLowerCase()),
  ].slice(0, MAX_HISTORY);
  saveSearchHistory(next);
  return next;
};

export const removeSearchHistory = (term: string): string[] => {
  const next = getSearchHistory().filter(
    (item) => item.toLowerCase() !== term.trim().toLowerCase()
  );
  saveSearchHistory(next);
  return next;
};

export const clearSearchHistory = (): string[] => {
  saveSearchHistory([]);
  return [];
};

/**
 * Classify a TMDB multi-search result into Movies / TV / Anime.
 * Anime = Japanese animation (original_language ja + Animation genre 16).
 */
export const getSearchCategory = (item: Movie | TVShow): Exclude<SearchCategory, 'all'> => {
  const isMovie = 'title' in item;
  const genreIds = item.genre_ids ?? [];
  const lang = (item as { original_language?: string }).original_language;
  if (lang === 'ja' && genreIds.includes(16)) return 'anime';
  return isMovie ? 'movie' : 'tv';
};

export const SEARCH_CATEGORY_LABELS: Record<SearchCategory, string> = {
  all: 'All',
  movie: 'Movies',
  tv: 'TV Shows',
  anime: 'Anime',
};
