import React, { useCallback, useMemo } from 'react';
import { Play, Plus, Check, Star, Info } from 'lucide-react';
import { TMDB_IMAGE_URL, Movie, TVShow } from '@/lib/tmdb';
import { useMyList } from '@/hooks/useMyList';
import { useIsMobile, useIsTouchDevice } from '@/hooks/use-mobile';
import { useDevice } from '@/context/DeviceContext';
import { LazyImage } from './LazyImage';

interface MediaCardProps {
  item: Movie | TVShow;
  onPlay: (item: Movie | TVShow, mediaType: 'movie' | 'tv') => void;
  onMoreInfo: (item: Movie | TVShow, mediaType: 'movie' | 'tv') => void;
  linkAsAnime?: boolean;
  /** Optional 1-based rank for "Top 10" rows */
  rank?: number;
  /** Optional 0-100 watch progress for "Continue Watching" rows */
  progress?: number;
}

const GENRE_MAP: Record<number, string> = {
  28: 'Action', 12: 'Adventure', 16: 'Animation', 35: 'Comedy',
  80: 'Crime', 99: 'Documentary', 18: 'Drama', 10751: 'Family',
  14: 'Fantasy', 36: 'History', 27: 'Horror', 10402: 'Music',
  9648: 'Mystery', 10749: 'Romance', 878: 'Sci-Fi', 53: 'Thriller',
  10752: 'War', 37: 'Western', 10759: 'Action & Adventure',
  10762: 'Kids', 10763: 'News', 10764: 'Reality',
  10765: 'Sci-Fi & Fantasy', 10766: 'Soap', 10767: 'Talk',
  10768: 'War & Politics',
};

export const OptimizedMediaCard = React.memo(
  ({ item, onPlay, onMoreInfo, rank, progress }: MediaCardProps) => {
    const { isInMyList, toggleMyList } = useMyList();
    const isMobile = useIsMobile();
    const isTouchDevice = useIsTouchDevice();
    const { isTV } = useDevice();

    const {
      title, releaseYear, mediaType,
      posterUrl, srcSet, isNew, matchPct, genreLabels,
      isContinueWatching,
    } = useMemo(() => {
      const title = 'title' in item ? item.title : item.name;
      const releaseDate = 'release_date' in item ? item.release_date : item.first_air_date;
      const mediaType: 'movie' | 'tv' = 'title' in item ? 'movie' : 'tv';

      const parsedDate = releaseDate ? new Date(releaseDate) : null;
      const releaseYear = parsedDate && !Number.isNaN(parsedDate.getTime())
        ? parsedDate.getFullYear()
        : null;

      const isNew = parsedDate
        ? Date.now() - parsedDate.getTime() < 30 * 24 * 60 * 60 * 1000 &&
          Date.now() - parsedDate.getTime() > -7 * 24 * 60 * 60 * 1000
        : false;

      const matchPct = Math.min(99, Math.round((item.vote_average / 10) * 100));

      // Top-10 rank + rating logic (post-compute, outside useMemo)
      const itemRating = item.vote_average > 0 ? item.vote_average.toFixed(1) : null;
      let top10Rank: number | null = null;
      let displayRating: string | null = null;
      if (rank !== undefined) {
        // rank is 1-indexed; we always show it even if rating also exists
        top10Rank = rank;
        if (!itemRating) displayRating = itemRating;
      } else if (item.vote_average > 0 && !rank) {
        displayRating = itemRating;
      }

      const isAbsolute = item.poster_path?.startsWith('http');
      const posterUrl = item.poster_path
        ? isAbsolute
          ? item.poster_path
          : `${TMDB_IMAGE_URL.w500}${item.poster_path}`
        : '/placeholder.svg';
      const srcSet = item.poster_path && !isAbsolute
        ? `${TMDB_IMAGE_URL.w342}${item.poster_path} 342w, ${TMDB_IMAGE_URL.w500}${item.poster_path} 500w, ${TMDB_IMAGE_URL.w780}${item.poster_path} 780w`
        : undefined;

      return {
        title, releaseYear, mediaType,
        posterUrl, srcSet, isNew, matchPct, genreLabels,
        isContinueWatching: progress !== undefined,
      };
    }, [item, progress]);

    const handleMyList = useCallback(
      (e: React.MouseEvent) => {
        e.stopPropagation();
        toggleMyList(item, mediaType);
      },
      [item, mediaType, toggleMyList],
    );

    const handlePlay = useCallback(
      (e: React.MouseEvent) => {
        e.stopPropagation();
        onPlay(item, mediaType);
      },
      [item, mediaType, onPlay],
    );

    const openMoreInfo = useCallback(
      () => onMoreInfo(item, mediaType),
      [item, mediaType, onMoreInfo],
    );

    const openMoreInfoFromKey = useCallback(
      (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openMoreInfo();
        }
      },
      [openMoreInfo],
    );

    const inList = isInMyList(item.id);

    return (
      <article
        className="group/card relative w-full select-none"
        aria-label={`${title}${releaseYear ? ` (${releaseYear})` : ''}`}
      >
        <div
          className={`relative w-full overflow-hidden rounded-2xl bg-[#12161E] shadow-[0_14px_36px_-18px_rgba(0,0,0,0.9)] ring-1 ring-white/[0.07] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/card:-translate-y-1 group-hover/card:shadow-[0_28px_60px_-20px_rgba(0,0,0,0.95)] group-hover/card:ring-white/20 ${
            isContinueWatching ? 'aspect-video' : 'aspect-[2/3]'
          }`}
        >
          <LazyImage
            src={isContinueWatching && item.backdrop_path ? `${TMDB_IMAGE_URL.w780}${item.backdrop_path}` : posterUrl}
            srcSet={isContinueWatching ? undefined : srcSet}
            sizes="(max-width: 640px) 42vw, (max-width: 1024px) 22vw, 210px"
            alt={title}
            className="h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/card:scale-[1.05]"
          />

          {/* scrim for legibility */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050608] via-[#050608]/35 to-transparent opacity-95 transition-opacity duration-500 group-hover/card:from-[#050608] group-hover/card:via-[#050608]/55"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/55 to-transparent"
          />

          {/* Stretched info button (keyboard + click target) */}
          <button
            type="button"
            onClick={openMoreInfo}
            onKeyDown={openMoreInfoFromKey}
            aria-label={`More info about ${title}`}
            className="absolute inset-0 z-10 cursor-pointer rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cinema-red"
          />

          {/* Top-left rating / rank */}
          <div className="pointer-events-none absolute left-2 top-2 z-20 flex flex-wrap items-center gap-1.5">
            {rank !== undefined && (
              <span className="rank-numeral text-[10px] uppercase tracking-[0.1em]">
                # {rank}
              </span>
            )}
            {item.vote_average > 0 && rank === undefined && (
              <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/55 px-2 py-1 text-[10px] font-bold leading-none text-white backdrop-blur-md">
                <Star className="h-3 w-3 fill-cinema-gold text-cinema-gold" />
                {item.vote_average.toFixed(1)}
              </span>
            )}
            {isNew && (
              <span className="rounded-full bg-gradient-to-r from-[#FF5468] to-[#D91C38] px-2 py-1 text-[9px] font-extrabold uppercase leading-none tracking-[0.12em] text-white shadow-[0_4px_14px_-4px_rgba(242,48,75,0.8)]">
                New
              </span>
            )}
          </div>

          {/* Watchlist button — always reachable on touch, fades in on desktop hover */}
          <button
            type="button"
            onClick={handleMyList}
            aria-label={inList ? `Remove ${title} from My List` : `Add ${title} to My List`}
            aria-pressed={inList}
            title={inList ? 'Remove from My List' : 'Add to My List'}
            className={`absolute right-2 top-2 z-30 flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cinema-red active:scale-90 ${
              inList
                ? 'border-cinema-red/60 bg-cinema-red/85 text-white shadow-[0_6px_18px_-6px_rgba(242,48,75,0.8)]'
                : 'border-white/20 bg-black/55 text-white hover:border-white/50 hover:bg-black/75'
            } ${isTouchDevice || isTV ? 'opacity-100' : 'opacity-100 lg:opacity-0 lg:group-hover/card:opacity-100 lg:group-focus-within/card:opacity-100 lg:focus-visible:opacity-100'}`}
          >
            {inList ? <Check className="h-4 w-4" strokeWidth={2.6} /> : <Plus className="h-4 w-4" strokeWidth={2.4} />}
          </button>

          {/* Hover play button (desktop) */}
          {!isMobile && (
            <button
              type="button"
              onClick={handlePlay}
              aria-label={`Play ${title}`}
              tabIndex={-1}
              className="absolute inset-0 z-20 m-auto flex h-12 w-12 scale-75 items-center justify-center rounded-full bg-white text-[#0A0B0F] opacity-0 shadow-[0_12px_34px_rgba(0,0,0,0.6)] transition-all duration-300 ease-out hover:scale-105 hover:bg-white/90 group-hover/card:scale-100 group-hover/card:opacity-100"
            >
              <Play className="ml-0.5 h-5 w-5 fill-current" />
            </button>
          )}

          {/* Bottom info */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 p-2.5 sm:p-3">
            <h3 className="font-display line-clamp-2 text-[12.5px] font-bold leading-snug text-white drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)] sm:text-[13.5px]">
              {title}
            </h3>
            <div className="mt-1 flex items-center gap-1.5 text-[10.5px] font-medium text-white/70">
              {releaseYear && <span>{releaseYear}</span>}
              {releaseYear && <span className="h-0.5 w-0.5 rounded-full bg-white/45" />}
              <span>{mediaType === 'movie' ? 'Movie' : 'Series'}</span>
              {matchPct > 0 && (
                <>
                  <span className="hidden h-0.5 w-0.5 rounded-full bg-white/45 sm:block" />
                  <span className="hidden font-semibold text-cinema-emerald sm:inline">{matchPct}%</span>
                </>
              )}
            </div>
            {genreLabels.length > 0 && (
              <p className="mt-1 hidden truncate text-[10.5px] text-white/50 sm:block">
                {genreLabels.join(' · ')}
              </p>
            )}
            {isTV && !genreLabels.length && (
              <p className="mt-1 hidden text-[10px] font-semibold uppercase tracking-[0.16em] text-cinema-emerald/90 sm:block">
                TV Series
              </p>
            )}
          </div>

          {/* Continue watching progress */}
          {isContinueWatching && progress !== undefined && (
            <div className="absolute inset-x-0 bottom-0 z-30 h-1 bg-white/15">
              <div
                className="h-full rounded-r-full bg-gradient-to-r from-[#FF5468] to-[#F2304B] transition-all duration-500"
                style={{ width: `${Math.max(3, Math.min(100, progress))}%` }}
              />
            </div>
          )}
        </div>

        {/* Quick actions under card on hover (desktop) */}
        {!isMobile && (
          <div className="pointer-events-none mt-2 hidden translate-y-1 items-center justify-between px-1 opacity-0 transition-all duration-300 group-hover/card:pointer-events-auto group-hover/card:translate-y-0 group-hover/card:opacity-100 group-focus-within/card:pointer-events-auto group-focus-within/card:translate-y-0 group-focus-within/card:opacity-100 lg:flex">
            <button
              type="button"
              onClick={() => onPlay(item, mediaType)}
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-white/80 transition-colors hover:text-white"
            >
              <Play className="h-3 w-3 fill-current" />
              Play
            </button>
            <button
              type="button"
              onClick={() => onMoreInfo(item, mediaType)}
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-white/55 transition-colors hover:text-white"
            >
              <Info className="h-3 w-3" />
              Details
            </button>
          </div>
        )}
      </article>
    );
  },
  (prev, next) =>
    prev.item.id === next.item.id &&
    prev.item.vote_average === next.item.vote_average &&
    prev.rank === next.rank &&
    prev.progress === next.progress,
);

OptimizedMediaCard.displayName = 'OptimizedMediaCard';
