import React, { useEffect, useState, useCallback, useRef } from 'react';
import { CalendarClock, Loader2, X } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import { useToast } from '@/hooks/use-toast';
import { useContinueWatching } from '@/hooks/useContinueWatching';
import type { Movie, TVShow } from '@/lib/tmdb';

/** Player env-only credentials / endpoints (set in `.env` with `VITE_` prefix). */
const TMDB_API_KEY = (import.meta.env.VITE_TMDB_API_KEY ?? '').trim();
const YANDEX_METRICA_ID = Number(import.meta.env.VITE_YANDEX_METRIKA_ID || 0);
const CONTENT_REQUEST_API_URL = (import.meta.env.VITE_CONTENT_REQUEST_API_URL ?? '').trim();

interface PlayerProps {
  title: string;
  tmdbId: number;
  type: 'movie' | 'tv';
  season?: number;
  episode?: number;
  onClose?: () => void;
}

const PLAYER_EMBED_BASE =
  (import.meta.env.VITE_PLAYER_BASE_URL ?? 'https://player.manyflix.example').replace(/\/$/, '');

const buildPlayerEmbedUrl = (
  tmdbId: number,
  type: 'movie' | 'tv',
  season?: number,
  episode?: number
): string => {
  if (type === 'movie') {
    return `${PLAYER_EMBED_BASE}/movie/${tmdbId}`;
  }
  const s = season ?? 1;
  const e = episode ?? 1;
  return `${PLAYER_EMBED_BASE}/tv/${tmdbId}/${s}/${e}`;
};

/** Simple fetch with retry – kept for release‑date and content‑info calls */
const fetchWithRetry = async (url: string, retries = 3, delay = 1000) => {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      if (i === retries - 1) throw err;
      await new Promise((res) => setTimeout(res, delay));
    }
  }
};

export const Player: React.FC<PlayerProps> = ({
  title,
  tmdbId,
  type,
  season,
  episode,
  onClose,
}) => {
  const [contentYear, setContentYear] = useState<number>(new Date().getFullYear());
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [contentDuration, setContentDuration] = useState<number>(0);
  const [isRequesting, setIsRequesting] = useState(false);
  const [requestStatus, setRequestStatus] = useState<'none' | 'success' | 'already_requested'>('none');
  const [releaseStatus, setReleaseStatus] = useState<'checking' | 'released' | 'not_released'>('checking');
  const [frameLoaded, setFrameLoaded] = useState(false);

  const watchStartTimeRef = useRef<number>(0);
  const tmdbSaveKeyRef = useRef<string | null>(null);
  const durationRef = useRef<number>(0);
  const contentRef = useRef<Movie | TVShow | null>(null);
  const baseProgressRef = useRef<number>(0);
  const finalizedRef = useRef(false);
  const cw = useContinueWatching();
  const cwRef = useRef(cw);
  cwRef.current = cw;

  const isMobile = useIsMobile();
  const { toast } = useToast();

  durationRef.current = contentDuration;

  /** Persist real elapsed watch time (never fake progress). */
  const persistProgress = useCallback(() => {
    if (!watchStartTimeRef.current) return;
    const content = contentRef.current;
    if (!content) return;
    const elapsedMinutes = (Date.now() - watchStartTimeRef.current) / 60000;
    const duration = durationRef.current || (type === 'tv' ? 45 : 120);
    const progress = Math.min(100, baseProgressRef.current + (elapsedMinutes / duration) * 100);
    cwRef.current.updateProgress(tmdbId, type, progress, episode ?? 1, season ?? 1);
  }, [tmdbId, type, season, episode]);

  const handlePlayerClose = useCallback(() => {
    if (!finalizedRef.current) {
      finalizedRef.current = true;
      persistProgress();
    }
    if (onClose) onClose();
  }, [onClose, persistProgress]);

  const playbackKey = `${tmdbId}|${type}|${season ?? ''}|${episode ?? ''}`;

  // Reset per-title state when the episode/title changes
  useEffect(() => {
    setLoading(true);
    setError('');
    setFrameLoaded(false);
    setReleaseStatus('checking');
    finalizedRef.current = false;
    setContentDuration(0);
    durationRef.current = 0;
  }, [playbackKey]);

  // --- Release date & content info ---
  useEffect(() => {
    let isMounted = true;

    const checkReleaseDate = async () => {
      try {
        if (!TMDB_API_KEY) {
          console.error('VITE_TMDB_API_KEY is not set');
          if (isMounted) setReleaseStatus('released');
          return;
        }

        const endpoint =
          type === 'movie'
            ? `https://api.themoviedb.org/3/movie/${tmdbId}?api_key=${TMDB_API_KEY}`
            : `https://api.themoviedb.org/3/tv/${tmdbId}/season/${season}/episode/${episode}?api_key=${TMDB_API_KEY}`;

        const data = await fetchWithRetry(endpoint);

        if (!isMounted) return;

        const runtime = data.runtime || (type === 'tv' ? 45 : 120);
        setContentDuration(runtime);
        durationRef.current = runtime;
        const releaseDateStr = data.release_date || data.air_date;
        if (releaseDateStr) {
          const parsedYear = new Date(releaseDateStr).getFullYear();
          if (!Number.isNaN(parsedYear) && parsedYear > 1900) {
            setContentYear(parsedYear);
          }
        }

        if (releaseDateStr) {
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          const releaseDate = new Date(releaseDateStr);

          if (releaseDate > today) {
            const formattedDate = releaseDate.toLocaleDateString(undefined, {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            });
            setError(
              `This ${type === 'movie' ? 'movie' : 'episode'} is not yet released. It will be available on ${formattedDate}.`
            );
            setReleaseStatus('not_released');
          } else {
            setReleaseStatus('released');
          }
        } else {
          setReleaseStatus('released');
        }
      } catch (err) {
        console.error('Error fetching content info:', err);
        if (isMounted) setReleaseStatus('released');
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    if (tmdbId) checkReleaseDate();

    return () => {
      isMounted = false;
    };
  }, [tmdbId, type, season, episode]);

  // --- Close on Escape ---
  useEffect(() => {
    if (!onClose) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') handlePlayerClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handlePlayerClose, onClose]);

  // --- Popstate handling for back button ---
  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      event.preventDefault();
      handlePlayerClose();
    };

    window.history.pushState({ playerOpen: true }, '', window.location.href);
    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [handlePlayerClose]);

  // --- Watch start time + periodic progress checkpoint ---
  useEffect(() => {
    watchStartTimeRef.current = Date.now();
    return () => {
      // Player unmounted without going through the close button
      if (!finalizedRef.current) {
        finalizedRef.current = true;
        persistProgress();
      }
    };
  }, [playbackKey, persistProgress]);

  useEffect(() => {
    if (releaseStatus !== 'released') return;
    const timer = window.setInterval(persistProgress, 15_000);
    return () => window.clearInterval(timer);
  }, [releaseStatus, persistProgress]);

  // --- Save to recently watched, continue watching & Yandex Metrica ---
  useEffect(() => {
    let isMounted = true;
    const key = `${tmdbId}|${type}|${season ?? ''}|${episode ?? ''}`;
    if (tmdbSaveKeyRef.current === key) return;
    tmdbSaveKeyRef.current = key;

    const existing = cwRef.current.getResumeData(tmdbId, type);
    baseProgressRef.current = existing.progress;

    const registerContinueWatching = (content: Movie | TVShow) => {
      contentRef.current = content;
      cwRef.current.addToContinueWatching(
        content,
        type,
        baseProgressRef.current,
        episode ?? 1,
        season ?? 1
      );
    };

    const fallbackContent = (): Movie | TVShow =>
      type === 'movie'
        ? ({ id: tmdbId, title, overview: '', poster_path: null, backdrop_path: null, vote_average: 0 } as unknown as Movie)
        : ({ id: tmdbId, name: title, overview: '', poster_path: null, backdrop_path: null, vote_average: 0 } as unknown as TVShow);

    const saveContent = async () => {
      try {
        if (!TMDB_API_KEY) {
          if (isMounted) registerContinueWatching(fallbackContent());
          return;
        }

        const endpoint =
          type === 'movie'
            ? `https://api.themoviedb.org/3/movie/${tmdbId}?api_key=${TMDB_API_KEY}`
            : `https://api.themoviedb.org/3/tv/${tmdbId}?api_key=${TMDB_API_KEY}`;

        const data = await fetchWithRetry(endpoint);

        if (!isMounted) return;

        const name = data.title || data.name;
        const poster = data.backdrop_path || data.poster_path;
        const imageUrl = poster ? `https://image.tmdb.org/t/p/w500${poster}` : '/placeholder.svg';

        const existingRecent = JSON.parse(localStorage.getItem('recentlyWatched') || '[]');
        const newItem = {
          title: name,
          tmdbId,
          type,
          season: season || null,
          episode: episode || null,
          image: imageUrl,
          watchedAt: Date.now(),
        };

        const updated = [
          newItem,
          ...existingRecent.filter(
            (i: { tmdbId: number; season: number | null; episode: number | null }) =>
              i.tmdbId !== tmdbId ||
              i.season !== newItem.season ||
              i.episode !== newItem.episode
          ),
        ].slice(0, 30);

        localStorage.setItem('recentlyWatched', JSON.stringify(updated));

        if (YANDEX_METRICA_ID && window.ym) {
          window.ym(YANDEX_METRICA_ID, 'reachGoal', 'Views', { title: name });
        }

        registerContinueWatching({ ...(data as Movie | TVShow), id: tmdbId });
      } catch (err) {
        console.error('Content save error:', err);
        if (isMounted) registerContinueWatching(fallbackContent());
      }
    };

    saveContent();

    return () => {
      isMounted = false;
    };
  }, [tmdbId, type, season, episode, title]);

  // --- Request content (kept for the "not found" overlay) ---
  const handleRequestContent = async () => {
    if (!CONTENT_REQUEST_API_URL) {
      toast({
        title: 'Request unavailable',
        description: 'Set VITE_CONTENT_REQUEST_API_URL in your environment.',
        variant: 'destructive',
        duration: 5000,
      });
      return;
    }
    setIsRequesting(true);
    try {
      const response = await fetch(CONTENT_REQUEST_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          tmdbId,
          type: type === 'tv' ? 'series' : 'movie',
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setRequestStatus('success');
      } else if (response.status === 429) {
        setRequestStatus('already_requested');
      } else {
        toast({
          title: 'Request Failed',
          description: data.message || 'Failed to submit request. Please try again.',
          variant: 'destructive',
          duration: 5000,
        });
      }
    } catch (requestErr) {
      console.error('Request error:', requestErr);
      toast({
        title: 'Network Error',
        description: 'Unable to submit request. Please check your connection.',
        variant: 'destructive',
        duration: 5000,
      });
    } finally {
      setIsRequesting(false);
    }
  };

  const CloseButton = () => (
    <button
      type="button"
      onClick={handlePlayerClose}
      aria-label="Close player"
      className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-black/60 text-white backdrop-blur-md transition-all hover:scale-105 hover:border-white/35 hover:bg-black/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cinema-red active:scale-95"
    >
      <X className="h-5 w-5" strokeWidth={2.4} />
    </button>
  );

  // --- Loading screen ---
  if (loading) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="fixed inset-0 z-[999999] flex h-dvh flex-col items-center justify-center bg-[#050608]"
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,rgba(242,48,75,0.16),transparent_60%)]" />
        {onClose && (
          <div className="absolute right-4 top-[max(1rem,env(safe-area-inset-top))] z-10">
            <CloseButton />
          </div>
        )}
        <div className="relative flex flex-col items-center px-6 text-center">
          <div className="relative flex h-20 w-20 items-center justify-center">
            <div className="absolute inset-0 rounded-full border border-white/10" />
            <Loader2 className="h-9 w-9 animate-spin text-cinema-red" />
          </div>
          <p className="eyebrow mt-6 !text-[10px] text-cinema-red">Now Loading</p>
          <h2 className="display-title mt-2 line-clamp-2 max-w-md text-2xl sm:text-3xl">{title}</h2>
          <p className="mt-3 text-sm text-white/50">Preparing your cinematic experience…</p>
        </div>
      </div>
    );
  }

  // --- Not yet released ---
  if (error && releaseStatus === 'not_released') {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${title} release information`}
        className="fixed inset-0 z-[999999] flex h-dvh items-center justify-center bg-[#050608] p-4"
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,rgba(242,48,75,0.14),transparent_60%)]" />
        {onClose && (
          <div className="absolute right-4 top-[max(1rem,env(safe-area-inset-top))] z-10">
            <CloseButton />
          </div>
        )}
        <div className="cinema-panel relative w-full max-w-lg p-8 text-center sm:p-10">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-cinema-red/30 bg-cinema-red/10 text-cinema-red">
            <CalendarClock className="h-7 w-7" />
          </div>
          <p className="eyebrow mt-5 !text-[10px] text-cinema-red">Coming Soon</p>
          <h2 className="display-title mt-2 text-2xl sm:text-3xl">{title}</h2>
          <p className="mt-3 text-sm leading-relaxed text-white/60">{error}</p>
          {onClose && (
            <button type="button" onClick={handlePlayerClose} className="btn-glass-cinema mt-7 !h-11">
              Back to Browse
            </button>
          )}
        </div>
      </div>
    );
  }

  // --- Build embed URLs ---
  const playerEmbedUrl = buildPlayerEmbedUrl(tmdbId, type, season, episode);

  // --- Mobile iframe props (only for mobile) ---
  const mobileIframeProps = isMobile
    ? { referrerPolicy: 'no-referrer' as const, loading: 'eager' as const }
    : {};

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${title} player`}
      className="fixed inset-0 z-[999999] flex h-dvh w-screen flex-col overflow-hidden bg-black"
    >
      {/* Top overlay: title & close (non-blocking so player controls stay usable) */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-3 bg-gradient-to-b from-black/75 via-black/25 to-transparent p-4 pb-10 pt-[max(1rem,env(safe-area-inset-top))]">
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-cinema-red">
            {type === 'movie' ? 'Now Playing · Film' : `Now Playing · S${season ?? 1} E${episode ?? 1}`}
          </p>
          <h2 className="mt-1 line-clamp-1 max-w-[70vw] font-display text-sm font-bold text-white/95 sm:text-base">
            {title}
          </h2>
          <p className="mt-0.5 text-[11px] text-white/45">{contentYear}</p>
        </div>
        {onClose && <CloseButton />}
      </div>

      {!frameLoaded && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#050608]"
        >
          <Loader2 className="h-8 w-8 animate-spin text-cinema-red" />
          <p className="mt-4 text-xs font-medium uppercase tracking-[0.2em] text-white/50">
            Loading stream
          </p>
        </div>
      )}

      <div className="h-full w-full flex-1">
        <iframe
          src={playerEmbedUrl}
          title={`${title} — ManyFlix player`}
          frameBorder="0"
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
          scrolling="no"
          onLoad={() => setFrameLoaded(true)}
          className="block h-full w-full border-none"
          {...mobileIframeProps}
        />
      </div>
    </div>
  );
};
