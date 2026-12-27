import { useState, useEffect, useCallback } from 'react';
import { Movie, TVShow } from '@/lib/tmdb';

export type MyListItem = (Movie | TVShow) & {
  mediaType: 'movie' | 'tv';
  addedAt: number;
};

const STORAGE_KEY = 'netflix-my-list';
const SYNC_EVENT = 'manyflix:my-list-updated';
const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

const saveToStorage = (list: MyListItem[]) => {
  try {
    if (list.length) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch (error) {
    console.error('Error saving My List:', error);
  }
};

/** Read the list from storage, dropping entries older than 30 days. */
const readList = (): MyListItem[] => {
  if (typeof window === 'undefined') return [];
  const savedData = localStorage.getItem(STORAGE_KEY);
  if (!savedData) return [];
  try {
    const parsed = JSON.parse(savedData) as MyListItem[];
    if (!Array.isArray(parsed)) {
      localStorage.removeItem(STORAGE_KEY);
      return [];
    }
    const now = Date.now();
    const validItems = parsed.filter((item) => now - (item.addedAt || 0) < THIRTY_DAYS_MS);
    if (validItems.length !== parsed.length) {
      saveToStorage(validItems);
    }
    return validItems;
  } catch (error) {
    console.error('Error parsing saved list:', error);
    localStorage.removeItem(STORAGE_KEY);
    return [];
  }
};

const broadcast = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SYNC_EVENT));
  }
};

export const useMyList = () => {
  const [myList, setMyList] = useState<MyListItem[]>([]);

  useEffect(() => {
    setMyList(readList());

    const sync = () => setMyList(readList());
    window.addEventListener('storage', sync);
    window.addEventListener(SYNC_EVENT, sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener(SYNC_EVENT, sync);
    };
  }, []);

  const addToMyList = useCallback((item: Movie | TVShow, mediaType: 'movie' | 'tv') => {
    const current = readList();
    if (current.some((entry) => entry.id === item.id)) return;
    const newItem: MyListItem = { ...item, mediaType, addedAt: Date.now() };
    const updatedList = [...current, newItem];
    saveToStorage(updatedList);
    setMyList(updatedList);
    broadcast();
  }, []);

  const removeFromMyList = useCallback((id: number) => {
    const updatedList = readList().filter((item) => item.id !== id);
    saveToStorage(updatedList);
    setMyList(updatedList);
    broadcast();
  }, []);

  const isInMyList = useCallback(
    (id: number): boolean => myList.some((item) => item.id === id),
    [myList]
  );

  const toggleMyList = useCallback(
    (item: Movie | TVShow, mediaType: 'movie' | 'tv') => {
      const current = readList();
      if (current.some((entry) => entry.id === item.id)) {
        removeFromMyList(item.id);
      } else {
        addToMyList(item, mediaType);
      }
    },
    [addToMyList, removeFromMyList]
  );

  return {
    myList,
    addToMyList,
    removeFromMyList,
    isInMyList,
    toggleMyList,
  };
};
