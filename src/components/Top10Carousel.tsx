import { useState, useRef, useCallback, memo, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Play, Plus, Check, Star, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { TMDB_IMAGE_URL, Movie, TVShow } from '@/lib/tmdb';
import { useMyList } from '@/hooks/useMyList';
import { useDevice } from '@/context/DeviceContext';
import { carouselControlOpacity, useCarouselKeyboard } from '@/hooks/use-carousel-keyboard';

interface Top10CarouselProps {
  title: string;
  items: (Movie | TVShow)[];
  onPlay: (item: Movie | TVShow, mediaType: 'movie' | 'tv') => void;
  onMoreInfo: (item: Movie | TVShow, mediaType: 'movie' | 'tv') => void;
  isLoading?: boolean;
  mobileItemsToShow?: 3 | 4;
  /** Optional “View all” destination */
  viewAllTo?: string;
}

const POSTER_WIDTH =
  'w-[112px] min-[420px]:w-[122px] sm:w-[132px] md:w-[142px] lg:w-[154px] xl:w-[164px]';

const RANK_SIZE =
  'text-[86px] min-[420px]:text-[96px] sm:text-[104px] md:text-[112px] lg:text-[122px] xl:text-[130px]';

const Top10Slide = memo(({
  item,
  index,
  onPlay,
  onMoreInfo,
}: {
  item: Movie | TVShow;
  index: number;
  onPlay: (item: Movie | TVShow, mediaType: 'movie' | 'tv') => void;
  onMoreInfo: (item: Movie | TVShow, mediaType: 'movie' | 'tv') => void;
  }) => {
  const mediaType: 'movie' | 'tv' = 'title' in item ? 'movie' : 'tv';
  const title = 'title' in item ? item.title : item.name;
  const releaseDate = 'release_date' in item ? item.release_date : item.first_air_date;
  const year = releaseDate ? new Date(releaseDate).getFullYear() : null;
  const posterUrl = item.poster_path
    ? item.poster_path.startsWith('http')
      ? item.poster_path
      : `${TMDB_IMAGE_URL.w500}${item.poster_path}`
    : '/placeholder.svg';
  const { isInMyList, toggleMyList } = useMyList();
  const inList = isInMyList(item.id);
  const isFirst = index === 0;

  return (
    <article className="group/slide relative flex flex-shrink-0 select-none items-end">
      {/* Rank numeral */}
      <span
        aria-hidden="true"
        className={`display-title pointer-events-none relative z-0 -mr-3 select-none leading-none sm:-mr-3.5 ${RANK_SIZE}`}
        style={{
          color: 'transparent',
          WebkitTextStroke: isFirst ? '2px rgba(242,48,75,0.9)' : '2px rgba(255,255,255,0.5)',
          filter: isFirst
            ? 'drop-shadow(0 0 22px rgba(242,48,75,0.45))'
            : 'drop-shadow(0 6px 18px rgba(0,0,0,0.8))',
          letterSpacing: '-0.08em',
          lineHeight: 0.78,
          marginBottom: '-2px',
        }}
      >
        {index + 1}
      </span>

      {/* Poster */}
      <div
        className={`relative z-10 aspect-[2/3] flex-shrink-0 overflow-hidden rounded-2xl bg-[#12161E] ring-1 ring-white/10 shadow-[0_18px_44px_-18px_rgba(0,0,0,0.95)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/slide:-translate-y-1.5 group-hover/slide:ring-white/30 group-hover/slide:shadow-[0_28px_60px_-18px_rgba(0,0,0,1)] ${POSTER_WIDTH}`}
      >
        <img
          src={posterUrl}
          alt={title}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-700 group-hover/slide:scale-[1.06]"
          onError={(e) => {
            e.currentTarget.src = '/placeholder.svg';
          }}
        />

        {/* scrim */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050608] via-[#050608]/25 to-transparent" />

        {/* Stretched info button */}
        <button
          type="button"
          onClick={() => onMoreInfo(item, mediaType)}
          aria-label={`More info about ${title}, ranked number ${index + 1}`}
          className="absolute inset-0 z-10 cursor-pointer rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cinema-red"
        />

        {/* rank chip on mobile (numeral may be clipped) */}
        {isFirst && (
          <span className="pointer-events-none absolute left-2 top-2 z-20 rounded-full bg-gradient-to-r from-[#FF5468] to-[#D91C38] px-2 py-1 text-[9px] font-extrabold uppercase leading-none tracking-[0.12em] text-white">
            #1 Today
          </span>
        )}

        {/* Watchlist */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleMyList(item, mediaType);
          }}
          aria-label={inList ? `Remove ${title} from My List` : `Add ${title} to My List`}
          aria-pressed={inList}
          className={`absolute right-2 top-2 z-30 flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-300 active:scale-90 ${
            inList
              ? 'border-cinema-red/60 bg-cinema-red/85 text-white'
              : 'border-white/20 bg-black/50 text-white hover:border-white/50 hover:bg-black/75'
          }`}
        >
          {inList ? <Check className="h-3.5 w-3.5" strokeWidth={2.6} /> : <Plus className="h-3.5 w-3.5" strokeWidth={2.4} />}
        </button>

        {/* Hover play */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onPlay(item, mediaType);
          }}
          aria-label={`Play ${title}`}
          tabIndex={-1}
          className="absolute inset-0 z-20 m-auto flex h-10 w-10 scale-75 items-center justify-center rounded-full bg-white text-[#0A0B0F] opacity-0 shadow-lg transition-all duration-300 hover:scale-105 group-hover/slide:scale-100 group-hover/slide:opacity-100"
        >
          <Play className="ml-0.5 h-4 w-4 fill-current" />
        </button>

        {/* Title strip */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 p-2.5">
          <p className="font-display line-clamp-2 text-[12px] font-bold leading-snug text-white drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)] sm:text-[12.5px]">
            {title}
          </p>
          <div className="mt-1 flex items-center gap-1.5 text-[10px] font-medium text-white/65">
            {year && <span>{year}</span>}
            {item.vote_average > 0 && (
              <>
                <span className="h-0.5 w-0.5 rounded-full bg-white/40" />
                <span className="inline-flex items-center gap-0.5 text-cinema-gold">
                  <Star className="h-2.5 w-2.5 fill-current" />
                  {item.vote_average.toFixed(1)}
                </span>
              </>
            )}
          </div>
        </div>
      </div>
    </article>
  );
});

Top10Slide.displayName = 'Top10Slide';

export const Top10Carousel = ({
  title,
  items,
  onPlay,
  onMoreInfo,
  isLoading = false,
  mobileItemsToShow = 4,
  viewAllTo,
}: Top10CarouselProps) => {
  const [scrollPos, setScrollPos] = useState(0);
  const [maxScroll, setMaxScroll] = useState(0);
  const [scrolling, setScrolling] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { showCarouselControls } = useDevice();
  const ctrlOpacity = carouselControlOpacity(showCarouselControls);

  useEffect(() => {
    const el = ref.current;
    const measure = () => {
      if (!el) return;
      setMaxScroll(Math.max(0, el.scrollWidth - el.clientWidth));
      setScrollPos(el.scrollLeft);
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [items, isLoading]);

  const scroll = useCallback((dir: 'left' | 'right') => {
    if (!ref.current || scrolling) return;
    setScrolling(true);
    const el = ref.current;
    const amount = el.clientWidth * 0.72;
    const target = dir === 'left'
      ? Math.max(0, el.scrollLeft - amount)
      : Math.min(el.scrollWidth - el.clientWidth, el.scrollLeft + amount);
    el.scrollTo({ left: target, behavior: 'smooth' });
    window.setTimeout(() => {
      setScrolling(false);
      if (ref.current) setScrollPos(ref.current.scrollLeft);
    }, 420);
  }, [scrolling]);

  const { handleKeyDown } = useCarouselKeyboard(ref, scroll);

  if (isLoading) {
    return (
      <section className="shell py-5 sm:py-6" aria-busy="true" aria-label={`${title} loading`}>
        <div className="mb-5 flex items-center gap-3">
          <div className="skeleton h-6 w-56" />
          <div className="skeleton h-5 w-16 rounded-full" />
        </div>
        <div className="flex gap-3 overflow-hidden py-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className={`flex flex-shrink-0 items-end ${mobileItemsToShow === 3 ? 'w-[45%] md:w-auto' : 'w-auto'}`}>
              <div className="skeleton mr-[-14px] hidden h-24 w-16 sm:block" />
              <div className={`skeleton aspect-[2/3] !rounded-2xl ${POSTER_WIDTH}`} />
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (!items.length) return null;

  const top10 = items.slice(0, 10);
  const canLeft = scrollPos > 2;
  const canRight = scrollPos < maxScroll - 2;

  return (
    <section className="shell py-5 sm:py-6" aria-label={title}>
      <div className="mb-4 flex items-end justify-between gap-4 sm:mb-5">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <span aria-hidden="true" className="hidden h-5 w-1 rounded-full bg-gradient-to-b from-[#FF5468] to-[#B0122C] sm:block" />
            <h2 className="section-heading truncate">{title}</h2>
            <span className="hidden items-center rounded-full border border-cinema-red/40 bg-cinema-red/10 px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-[0.16em] text-[#FF8795] sm:inline-flex">
              Top 10
            </span>
          </div>
          <p className="mt-1.5 text-[12.5px] text-white/45 sm:text-[13px]">
            Updated daily from what everyone is watching
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {viewAllTo && (
            <Link
              to={viewAllTo}
              className="group inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-semibold text-white/60 transition-colors hover:text-white"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
            </Link>
          )}
          <div className={`hidden items-center gap-1.5 sm:flex ${ctrlOpacity}`}>
            <button
              type="button"
              onClick={() => scroll('left')}
              disabled={!canLeft || scrolling}
              aria-label={`Scroll ${title} left`}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-white/80 transition-all hover:border-white/25 hover:bg-white/10 hover:text-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-30"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scroll('right')}
              disabled={!canRight || scrolling}
              aria-label={`Scroll ${title} right`}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-white/80 transition-all hover:border-white/25 hover:bg-white/10 hover:text-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-30"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="relative">
        <div
          ref={ref}
          role="region"
          aria-label={`${title} carousel`}
          tabIndex={0}
          onKeyDown={handleKeyDown}
          onScroll={(e) => {
            if (!scrolling) setScrollPos(e.currentTarget.scrollLeft);
          }}
          className="scroll-container -mx-1 flex items-end gap-2.5 px-1 py-3 sm:gap-4"
          style={{ scrollbarWidth: 'none' }}
        >
          {top10.map((item, i) => (
            <Top10Slide
              key={`${'title' in item ? 'movie' : 'tv'}-${item.id}`}
              item={item}
              index={i}
              onPlay={onPlay}
              onMoreInfo={onMoreInfo}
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
    </section>
  );
};
