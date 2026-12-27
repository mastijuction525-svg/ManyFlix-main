import { useCallback, useEffect, useState } from 'react';
import { Movie, TVShow } from '@/lib/tmdb';

export interface ContinueWatchingItem {
  content: Movie | TVShow;
  mediaType: 'movie' | 'tv';
  progress: number; // percentage 0-100
  lastWatched: number; // timestamp
  episodeNumber?: number; // for TV shows
  seasonNumber?: number; // for TV shows
}

const STORAGE_KEY = 'netflix-continue-watching';
/** Broadcast so every mounted consumer (home row, modal, player) stays in sync. */
const SYNC_EVENT = 'manyflix:continue-watching-updated';
/** Entries are dropped this long after the last real playback activity. */
const CONTINUE_WATCHING_TTL_MS = 30 * 24 * 60 * 60 * 1000;

const purgeExpiredItems = (items: ContinueWatchingItem[]): ContinueWatchingItem[] =>
  items.filter((item) => Date.now() - item.lastWatched < CONTINUE_WATCHING_TTL_MS);

const readFromStorage = (): ContinueWatchingItem[] => {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return purgeExpiredItems(parsed as ContinueWatchingItem[]).sort(
      (a, b) => b.lastWatched - a.lastWatched
    );
  } catch {
    localStorage.removeItem(STORAGE_KEY);
    return [];
  }
};

const writeToStorage = (items: ContinueWatchingItem[]) => {
  if (typeof window === 'undefined') return;
  const active = purgeExpiredItems(items);
  if (active.length) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(active));
  } else {
    localStorage.removeItem(STORAGE_KEY);
  }
  window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: active }));
};

export const useContinueWatching = () => {
  const [continueWatchingItems, setContinueWatchingItems] = useState<ContinueWatchingItem[]>(
    () => readFromStorage()
  );

  // Keep every hook instance in sync (same tab via CustomEvent, other tabs via storage)
  useEffect(() => {
    const refresh = () => setContinueWatchingItems(readFromStorage());
    window.addEventListener(SYNC_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(SYNC_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  // Periodic expiry sweep
  useEffect(() => {
    const intervalId = window.setInterval(() => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return;
        const active = purgeExpiredItems(parsed as ContinueWatchingItem[]);
        if (active.length !== parsed.length) {
          writeToStorage(active);
          setContinueWatchingItems(active);
        }
      } catch {
        // Malformed storage is handled by the next readFromStorage call
      }
    }, 60_000);
    return () => window.clearInterval(intervalId);
  }, []);

  const addToContinueWatching = useCallback(
    (
      content: Movie | TVShow,
      mediaType: 'movie' | 'tv',
      progress: number,
      episodeNumber?: number,
      seasonNumber?: number
    ) => {
      const newItem: ContinueWatchingItem = {
        content,
        mediaType,
        progress: Math.min(Math.max(progress, 0), 100),
        lastWatched: Date.now(),
        episodeNumber: mediaType === 'tv' ? episodeNumber || 1 : undefined,
        seasonNumber: mediaType === 'tv' ? seasonNumber || 1 : undefined,
      };

      // Read the latest storage snapshot so rapid updates never use stale state.
      const filtered = readFromStorage().filter(
        (item) => !(item.content.id === content.id && item.mediaType === mediaType)
      );
      const updated = [newItem, ...filtered].slice(0, 12);
      writeToStorage(updated);
      setContinueWatchingItems(updated);
    },
    []
  );

  const removeFromContinueWatching = useCallback((contentId: number, mediaType: 'movie' | 'tv') => {
    const updated = readFromStorage().filter(
      (item) => !(item.content.id === contentId && item.mediaType === mediaType)
    );
    writeToStorage(updated);
    setContinueWatchingItems(updated);

    try {
      const recentlyWatched = JSON.parse(localStorage.getItem('recentlyWatched') || '[]');
      const filteredRecentlyWatched = recentlyWatched.filter(
        (item: { tmdbId: number; type: string }) =>
          !(item.tmdbId === contentId && item.type === mediaType)
      );
      localStorage.setItem('recentlyWatched', JSON.stringify(filteredRecentlyWatched));
    } catch (error) {
      console.error('Error removing from recently watched:', error);
    }
  }, []);

  const updateProgress = useCallback(
    (
      contentId: number,
      mediaType: 'movie' | 'tv',
      progress: number,
      episodeNumber?: number,
      seasonNumber?: number
    ) => {
      const prevItems = readFromStorage();
      const index = prevItems.findIndex(
        (item) => item.content.id === contentId && item.mediaType === mediaType
      );
      if (index === -1) return;

      const clamped = Math.min(Math.max(progress, 0), 100);

      // Finished titles drop out of Continue Watching
      if (clamped >= 95) {
        const updated = prevItems.filter((_, i) => i !== index);
        writeToStorage(updated);
        setContinueWatchingItems(updated);
        return;
      }

      const updated = [...prevItems];
      updated[index] = {
        ...updated[index],
        progress: clamped,
        lastWatched: Date.now(),
        episodeNumber:
          mediaType === 'tv'
            ? episodeNumber || updated[index].episodeNumber || 1
            : undefined,
        seasonNumber:
          mediaType === 'tv'
            ? seasonNumber || updated[index].seasonNumber || 1
            : undefined,
      };

      // Most recently watched first
      const [moved] = updated.splice(index, 1);
      updated.unshift(moved);
      writeToStorage(updated);
      setContinueWatchingItems(updated);
    },
    []
  );

  const getProgress = useCallback(
    (contentId: number, mediaType: 'movie' | 'tv') => {
      const item = continueWatchingItems.find(
        (entry) => entry.content.id === contentId && entry.mediaType === mediaType
      );
      return item?.progress || 0;
    },
    [continueWatchingItems]
  );

  const getResumeData = useCallback(
    (contentId: number, mediaType: 'movie' | 'tv') => {
      const item = continueWatchingItems.find(
        (entry) => entry.content.id === contentId && entry.mediaType === mediaType
      );
      return {
        progress: item?.progress || 0,
        seasonNumber: item?.seasonNumber || 1,
        episodeNumber: item?.episodeNumber || 1,
        hasWatchHistory: !!item && item.progress > 0,
      };
    },
    [continueWatchingItems]
  );

  const clearContinueWatching = useCallback(() => {
    setContinueWatchingItems([]);
    localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: [] }));
  }, []);

  return {
    continueWatchingItems,
    addToContinueWatching,
    removeFromContinueWatching,
    updateProgress,
    getProgress,
    getResumeData,
    clearContinueWatching,
  };
};
