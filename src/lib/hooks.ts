import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import type { Film } from "../data/catalog";

/* ---------------- tiny external store (My List + Progress) ---------------- */

type FilmId = string;
type ProgressMap = Record<FilmId, { t: number; d: number; at: number }>;

const LIST_KEY = "mfx.mylist.v1";
const PROGRESS_KEY = "mfx.progress.v1";

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

/** cached read: useSyncExternalStore needs a STABLE snapshot reference */
const snapshotCache = new Map<string, { raw: string | null; value: unknown }>();
function readCached<T>(key: string, fallback: T): T {
  const raw = localStorage.getItem(key);
  const hit = snapshotCache.get(key);
  if (hit && hit.raw === raw) return hit.value as T;
  const value = read<T>(key, fallback);
  snapshotCache.set(key, { raw, value });
  return value;
}

let listeners: (() => void)[] = [];
function emit() {
  listeners.forEach((l) => l());
}
function subscribe(l: () => void) {
  listeners.push(l);
  window.addEventListener("storage", emit);
  return () => {
    listeners = listeners.filter((x) => x !== l);
    window.removeEventListener("storage", emit);
  };
}

/* ---------------- My List ---------------- */

export function useMyList() {
  const list = useSyncExternalStore(
    subscribe,
    () => readCached<FilmId[]>(LIST_KEY, []),
    () => [] as FilmId[]
  );

  const toggle = useCallback((id: FilmId) => {
    const cur = read<FilmId[]>(LIST_KEY, []);
    const next = cur.includes(id) ? cur.filter((x) => x !== id) : [id, ...cur];
    localStorage.setItem(LIST_KEY, JSON.stringify(next));
    emit();
  }, []);

  return { list, toggle, has: (id: FilmId) => list.includes(id) };
}

/* ---------------- Watch progress ---------------- */

export function getProgress(id: FilmId): { t: number; d: number; at: number } | undefined {
  return read<ProgressMap>(PROGRESS_KEY, {})[id];
}

export function saveProgress(id: FilmId, t: number, d: number) {
  if (!isFinite(t) || !isFinite(d) || t < 5) return;
  const map = read<ProgressMap>(PROGRESS_KEY, {});
  map[id] = { t, d, at: Date.now() };
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(map));
  emit();
}

export function clearProgress(id: FilmId) {
  const map = read<ProgressMap>(PROGRESS_KEY, {});
  delete map[id];
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(map));
  emit();
}

export function useProgressMap() {
  return useSyncExternalStore(
    subscribe,
    () => readCached<ProgressMap>(PROGRESS_KEY, {}),
    () => ({}) as ProgressMap
  );
}

/* ---------------- Continue watching ---------------- */

export function useContinueWatching(films: Film[]): Film[] {
  const map = useProgressMap();
  return films
    .filter((f) => {
      const p = map[f.id];
      return p && p.t > 20 && p.d > 0 && p.t < p.d * 0.96;
    })
    .sort((a, b) => (map[b.id]?.at ?? 0) - (map[a.id]?.at ?? 0))
    .slice(0, 12);
}

/* ---------------- misc hooks ---------------- */

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia(query).matches : false
  );
  useEffect(() => {
    const mq = window.matchMedia(query);
    const handler = () => setMatches(mq.matches);
    handler();
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [query]);
  return matches;
}

/* ---------------- Detail modal store ---------------- */

let modalFilm: Film | null = null;
let modalListeners: (() => void)[] = [];

export function openDetail(film: Film) {
  modalFilm = film;
  modalListeners.forEach((l) => l());
}
export function closeDetail() {
  modalFilm = null;
  modalListeners.forEach((l) => l());
}
export function useDetailFilm() {
  return useSyncExternalStore(
    (l) => {
      modalListeners.push(l);
      return () => {
        modalListeners = modalListeners.filter((x) => x !== l);
      };
    },
    () => modalFilm,
    () => null
  );
}

/* ---------------- toasts ---------------- */

let toastText: { id: number; text: string } | null = null;
let toastListeners: (() => void)[] = [];
let toastTimer: ReturnType<typeof setTimeout> | null = null;

export function showToast(text: string) {
  toastText = { id: Date.now(), text };
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastText = null;
    toastListeners.forEach((l) => l());
  }, 2200);
  toastListeners.forEach((l) => l());
}

export function useToast() {
  return useSyncExternalStore(
    (l) => {
      toastListeners.push(l);
      return () => {
        toastListeners = toastListeners.filter((x) => x !== l);
      };
    },
    () => toastText,
    () => null
  );
}
