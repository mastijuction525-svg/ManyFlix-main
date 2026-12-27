import { useState, useRef, useCallback, memo, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Play, X } from 'lucide-react';
import { TMDB_IMAGE_URL, Movie, TVShow } from '@/lib/tmdb';
import { useContinueWatching, type ContinueWatchingItem } from '@/hooks/useContinueWatching';
import { useIsMobile } from '@/hooks/use-mobile';
import { useDevice } from '@/context/DeviceContext';
import { carouselControlOpacity, useCarouselKeyboard } from '@/hooks/use-carousel-keyboard';
import { LazyImage } from './LazyImage';

interface ContinueWatchingCarouselProps {
  onPlay: (item: Movie | TVShow, mediaType: 'movie' | 'tv') => void;
  onMoreInfo: (item: Movie | TVShow, mediaType: 'movie' | 'tv') => void;
}

const SLIDE_WIDTH = 'w-[264px] min-[420px]:w-[292px] sm:w-[328px] lg:w-[356px]';

const ContinueWatchingSlide = memo(
  ({
    item,
    onPlay,
    onMoreInfo,
    onRemove,
  }: {
    item: ContinueWatchingItem;
    onPlay: (item: Movie | TVShow, mediaType: 'movie' | 'tv') => void;
    onMoreInfo: (item: Movie | TVShow, mediaType: 'movie' | 'tv') => void;
    onRemove: (contentId: number, mediaType: 'movie' | 'tv') => void;
  }) => {
    const title = 'title' in item.content ? item.content.title : item.content.name;
    const backdrop = item.content.backdrop_path
      ? item.content.backdrop_path.startsWith('http')
        ? item.content.backdrop_path
        : `${TMDB_IMAGE_URL.w780}${item.content.backdrop_path}`
      : item.content.poster_path
        ? item.content.poster_path.startsWith('http')
          ? item.content.poster_path
          : `${TMDB_IMAGE_URL.w780}${item.content.poster_path}`
        : '/placeholder.svg';
    const progress = Math.max(2, Math.min(100, Math.round(item.progress)));
    const episodeLabel =
      item.mediaType === 'tv' && item.seasonNumber
        ? `S${item.seasonNumber}:E${item.episodeNumber ?? 1}`
        : null;

    return (
      <article className={`group/cw relative flex-shrink-0 scroll-snap-align-start ${SLIDE_WIDTH}`}>
        <div className="relative aspect-video overflow-hidden rounded-2xl border border-white/[0.08] bg-[#12161E] shadow-[0_14px_36px_-18px_rgba(0,0,0,0.9)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/cw:-translate-y-1 group-hover/cw:border-white/25 group-hover/cw:shadow-[0_28px_60px_-20px_rgba(0,0,0,0.95)]">
          <LazyImage
            src={backdrop}
            alt={title}
            className="h-full w-full"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050608] via-[#050608]/45 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#050608]/60 via-transparent to-transparent" />

          {/* Play area */}
          <button
            type="button"
            onClick={() => onPlay(item.content, item.mediaType)}
            className="absolute inset-0 z-10 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cinema-red"
            aria-label={`Resume ${title}${episodeLabel ? ` ${episodeLabel}` : ''} (${progress}% watched)`}
          >
            <span className="flex h-12 w-12 scale-90 items-center justify-center rounded-full bg-white/95 text-[#0A0B0F] opacity-0 shadow-[0_12px_34px_rgba(0,0,0,0.6)] transition-all duration-300 group-hover/cw:scale-100 group-hover/cw:opacity-100 group-focus-visible/cw:scale-100 group-focus-visible/cw:opacity-100">
              <Play className="ml-0.5 h-5 w-5 fill-current" />
            </span>
          </button>

          {/* Remove */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onRemove(item.content.id, item.mediaType);
            }}
            aria-label={`Remove ${title} from Continue Watching`}
            title="Remove from Continue Watching"
            className="absolute right-2.5 top-2.5 z-20 flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-black/55 text-white/80 backdrop-blur-md transition-all hover:border-white/40 hover:bg-black/80 hover:text-white active:scale-90"
          >
            <X className="h-4 w-4" />
          </button>

          {/* Meta */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 p-3.5">
            <div className="flex items-end justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-cinema-red">
                  {episodeLabel ?? 'Continue Watching'}
                </p>
                <h3 className="mt-1 line-clamp-1 font-display text-[15px] font-bold text-white drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)] sm:text-base">
                  {title}
                </h3>
              </div>
              <span className="shrink-0 text-[11px] font-medium text-white/60">
                {progress}% watched
              </span>
            </div>
            <div className="mt-2.5 h-1 overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#FF5468] to-[#F2304B] shadow-[0_0_10px_rgba(242,48,75,0.7)] transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onMoreInfo(item.content, item.mediaType)}
          className="mt-2 hidden px-1 text-[11px] font-semibold text-white/45 transition-colors hover:text-white sm:inline-flex"
        >
          More details
        </button>
      </article>
    );
  }
);

ContinueWatchingSlide.displayName = 'ContinueWatchingSlide';

export const ContinueWatchingCarousel = ({ onPlay, onMoreInfo }: ContinueWatchingCarouselProps) => {
  const [scrollPosition, setScrollPosition] = useState(0);
  const [maxScroll, setMaxScroll] = useState(0);
  const carouselRef = useRef<HTMLDivElement>(null);
  const { continueWatchingItems, removeFromContinueWatching } = useContinueWatching();
  const { showCarouselControls } = useDevice();
  const controlOpacity = carouselControlOpacity(showCarouselControls);
  const isMobile = useIsMobile();

  useEffect(() => {
    const el = carouselRef.current;
    const measure = () => {
      if (!el) return;
      setMaxScroll(Math.max(0, el.scrollWidth - el.clientWidth));
      setScrollPosition(el.scrollLeft);
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [continueWatchingItems.length]);

  const scroll = useCallback((direction: 'left' | 'right') => {
    if (!carouselRef.current) return;
    const el = carouselRef.current;
    const amount = el.clientWidth * 0.8;
    const target =
      direction === 'left'
        ? Math.max(0, el.scrollLeft - amount)
        : Math.min(el.scrollWidth - el.clientWidth, el.scrollLeft + amount);
    el.scrollTo({ left: target, behavior: 'smooth' });
  }, []);

  const { handleKeyDown } = useCarouselKeyboard(carouselRef, scroll);

  if (!continueWatchingItems.length) return null;

  const canLeft = scrollPosition > 2;
  const canRight = scrollPosition < maxScroll - 2;

  return (
    <section className="shell py-5 sm:py-6" aria-label="Continue Watching">
      <div className="mb-4 flex items-end justify-between gap-4 sm:mb-5">
        <div className="min-w-0">
          <p className="eyebrow mb-1.5 !text-[10px] text-cinema-red">Pick up where you left off</p>
          <div className="flex items-center gap-2.5">
            <span aria-hidden="true" className="hidden h-5 w-1 rounded-full bg-gradient-to-b from-[#FF5468] to-[#B0122C] sm:block" />
            <h2 className="section-heading truncate">Continue Watching</h2>
          </div>
        </div>

        <div className={`hidden items-center gap-1.5 sm:flex ${controlOpacity}`}>
          <button
            type="button"
            onClick={() => scroll('left')}
            disabled={!canLeft}
            aria-label="Scroll Continue Watching left"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-white/80 transition-all hover:border-white/25 hover:bg-white/10 hover:text-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scroll('right')}
            disabled={!canRight}
            aria-label="Scroll Continue Watching right"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-white/80 transition-all hover:border-white/25 hover:bg-white/10 hover:text-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="relative">
        <div
          ref={carouselRef}
          role="region"
          aria-label="Continue Watching carousel"
          tabIndex={0}
          onKeyDown={handleKeyDown}
          onScroll={(e) => setScrollPosition(e.currentTarget.scrollLeft)}
          className="scroll-container -mx-1 flex gap-3 px-1 py-3 sm:gap-4"
        >
          {continueWatchingItems.map((item) => (
            <ContinueWatchingSlide
              key={`${item.content.id}-${item.mediaType}`}
              item={item}
              onPlay={onPlay}
              onMoreInfo={onMoreInfo}
              onRemove={removeFromContinueWatching}
            />
          ))}
        </div>
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-[#08090C] to-transparent transition-opacity duration-300 ${
            canRight ? 'opacity-100' : 'opacity-0'
          }`}
        />
      </div>

      {isMobile && maxScroll > 0 && (
        <div className="mt-2 flex justify-center gap-1.5">
          {Array.from({ length: Math.min(6, Math.ceil(maxScroll / 240) + 1) }).map((_, i, arr) => {
            const ratio = maxScroll > 0 ? scrollPosition / maxScroll : 0;
            const activeIndex = Math.round(ratio * (arr.length - 1));
            return (
              <span
                key={i}
                className={`h-1 rounded-full transition-all duration-300 ${
                  i === activeIndex ? 'w-5 bg-cinema-red' : 'w-1.5 bg-white/20'
                }`}
              />
            );
          })}
        </div>
      )}
    </section>
  );
};
