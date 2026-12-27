import { useState, useRef, useCallback, memo, useEffect } from 'react';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { OptimizedMediaCard } from './OptimizedMediaCard';
import { Movie, TVShow } from '@/lib/tmdb';
import { useIsMobile } from '@/hooks/use-mobile';
import { useDevice } from '@/context/DeviceContext';
import { carouselControlOpacity, useCarouselKeyboard } from '@/hooks/use-carousel-keyboard';

interface MediaCarouselProps {
  title: string;
  items: (Movie | TVShow)[];
  onPlay: (item: Movie | TVShow, mediaType: 'movie' | 'tv') => void;
  onMoreInfo: (item: Movie | TVShow, mediaType: 'movie' | 'tv') => void;
  isLoading?: boolean;
  /** Optional small label above the heading */
  eyebrow?: string;
  /** Optional supporting line under the heading */
  subtitle?: string;
  /** Optional “View all” destination */
  viewAllTo?: string;
}

const CARD_WIDTH =
  'w-[132px] min-[420px]:w-[146px] sm:w-[160px] md:w-[170px] lg:w-[182px] xl:w-[194px] 2xl:w-[204px]';

export const MediaCarousel = memo(
  ({
    title,
    items,
    onPlay,
    onMoreInfo,
    isLoading = false,
    eyebrow,
    subtitle,
    viewAllTo,
  }: MediaCarouselProps) => {
    const [scrollPosition, setScrollPosition] = useState(0);
    const [maxScroll, setMaxScroll] = useState(0);
    const [isScrolling, setIsScrolling] = useState(false);
    const carouselRef = useRef<HTMLDivElement>(null);
    const isMobile = useIsMobile();
    const { showCarouselControls } = useDevice();
    const ctrlOpacity = carouselControlOpacity(showCarouselControls);

    useEffect(() => {
      const el = carouselRef.current;
      const measure = () => {
        if (!el) return;
        setMaxScroll(Math.max(0, el.scrollWidth - el.clientWidth));
        setScrollPosition(el.scrollLeft);
      };
      measure();
      const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
      if (el && observer) observer.observe(el);
      window.addEventListener('resize', measure);
      return () => {
        observer?.disconnect();
        window.removeEventListener('resize', measure);
      };
    }, [items, isLoading]);

    const canScrollLeft = scrollPosition > 2;
    const canScrollRight = scrollPosition < maxScroll - 2;

    const scroll = useCallback(
      (direction: 'left' | 'right') => {
        if (!carouselRef.current || isScrolling) return;
        setIsScrolling(true);
        const el = carouselRef.current;
        const amount = el.clientWidth * 0.82;
        const target = direction === 'left'
          ? Math.max(0, el.scrollLeft - amount)
          : Math.min(el.scrollWidth - el.clientWidth, el.scrollLeft + amount);
        el.scrollTo({ left: target, behavior: 'smooth' });
        window.setTimeout(() => {
          setIsScrolling(false);
          if (carouselRef.current) setScrollPosition(carouselRef.current.scrollLeft);
        }, 420);
      },
      [isScrolling]
    );

    const { handleKeyDown } = useCarouselKeyboard(carouselRef, scroll);

    const header = (
      <div className="mb-4 flex items-end justify-between gap-4 sm:mb-5">
        <div className="min-w-0">
          {eyebrow && (
            <p className="eyebrow mb-1.5 !text-[10px] text-cinema-red">{eyebrow}</p>
          )}
          <div className="flex items-center gap-2.5">
            <span aria-hidden="true" className="hidden h-5 w-1 rounded-full bg-gradient-to-b from-[#FF5468] to-[#B0122C] sm:block" />
            <h2 className="section-heading truncate">{title}</h2>
          </div>
          {subtitle && (
            <p className="mt-1.5 line-clamp-1 text-[12.5px] text-white/45 sm:text-[13px]">{subtitle}</p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {viewAllTo && (
            <Link
              to={viewAllTo}
              className="group inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-semibold text-white/60 transition-colors hover:text-white"
            >
              <span className="hidden sm:inline">View all</span>
              <span className="sm:hidden">All</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
            </Link>
          )}
          {!isMobile && (
            <div className={`items-center gap-1.5 ${ctrlOpacity} hidden sm:flex`}>
              <button
                type="button"
                onClick={() => scroll('left')}
                disabled={!canScrollLeft || isScrolling}
                aria-label={`Scroll ${title} left`}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-white/80 transition-all hover:border-white/25 hover:bg-white/10 hover:text-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scroll('right')}
                disabled={!canScrollRight || isScrolling}
                aria-label={`Scroll ${title} right`}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-white/80 transition-all hover:border-white/25 hover:bg-white/10 hover:text-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    );

    if (isLoading) {
      return (
        <section className="shell py-5 sm:py-6" aria-busy="true" aria-label={`${title} loading`}>
          <div className="mb-5 flex items-end justify-between">
            <div>
              <div className="skeleton h-6 w-48" />
              <div className="skeleton mt-2.5 h-3 w-64" />
            </div>
            <div className="skeleton hidden h-9 w-20 rounded-full sm:block" />
          </div>
          <div className="flex gap-3 overflow-hidden">
            {Array.from({ length: 7 }).map((_, i) => (
              <div key={i} className={`${CARD_WIDTH} flex-shrink-0`}>
                <div className="skeleton aspect-[2/3] !rounded-2xl" />
              </div>
            ))}
          </div>
        </section>
      );
    }

    if (!items.length) return null;

    return (
      <section className="shell py-5 sm:py-6" aria-label={title}>
        {header}

        <div className="relative">
          <div
            ref={carouselRef}
            role="region"
            aria-label={`${title} carousel`}
            tabIndex={0}
            onKeyDown={handleKeyDown}
            onScroll={(e) => {
              if (!isScrolling) setScrollPosition(e.currentTarget.scrollLeft);
            }}
            className="scroll-container -mx-1 flex gap-2.5 px-1 py-3 sm:gap-3.5"
            style={{ scrollbarWidth: 'none' }}
          >
            {items.map((item) => (
              <div
                key={`${'title' in item ? 'movie' : 'tv'}-${item.id}`}
                className={`carousel-item relative flex-shrink-0 scroll-snap-align-start ${CARD_WIDTH}`}
              >
                <OptimizedMediaCard item={item} onPlay={onPlay} onMoreInfo={onMoreInfo} />
              </div>
            ))}
          </div>

          {/* Edge fades hint that the row continues */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-[#08090C] to-transparent transition-opacity duration-300 ${
              canScrollRight ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </div>

        {/* Mobile scroll position */}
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
  },
  (prev, next) =>
    prev.items.length === next.items.length &&
    prev.isLoading === next.isLoading &&
    prev.title === next.title &&
    prev.subtitle === next.subtitle &&
    prev.eyebrow === next.eyebrow &&
    prev.viewAllTo === next.viewAllTo &&
    prev.items.every((item, i) => item.id === next.items[i]?.id)
);

MediaCarousel.displayName = 'MediaCarousel';
