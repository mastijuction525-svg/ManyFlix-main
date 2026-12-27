import { Link } from 'react-router-dom';
import { Bookmark, Compass, Film, Sparkles } from 'lucide-react';
import { useMyList } from '@/hooks/useMyList';
import { MediaCard } from './MediaCard';
import { Movie, TVShow } from '@/lib/tmdb';

interface MyListSectionProps {
  onPlay: (item: Movie | TVShow, mediaType: 'movie' | 'tv') => void;
  onMoreInfo: (item: Movie | TVShow, mediaType: 'movie' | 'tv') => void;
}

export const MyListSection = ({ onPlay, onMoreInfo }: MyListSectionProps) => {
  const { myList } = useMyList();

  return (
    <div className="min-h-[70vh] pb-16">
      {/* Header */}
      <section className="relative isolate overflow-hidden border-b border-white/[0.06]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_15%_0%,rgba(242,48,75,0.18),transparent_55%),radial-gradient(ellipse_at_88%_30%,rgba(64,87,158,0.15),transparent_55%)]"
        />
        <div className="shell relative py-9 sm:py-12">
          <nav aria-label="Breadcrumb" className="mb-5 text-xs text-white/45 sm:text-[13px]">
            <Link to="/browse" className="transition-colors hover:text-white">
              Home
            </Link>
            <span className="mx-1.5 text-white/20">/</span>
            <span className="text-white/75">My List</span>
          </nav>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow flex items-center gap-2 text-cinema-red">
                <span aria-hidden="true" className="h-px w-5 bg-cinema-red/70" />
                Saved for later
              </p>
              <h1 className="display-title mt-3 text-[clamp(2rem,4.6vw,3.6rem)]">
                My <span className="text-gradient">List</span>
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/55 sm:text-[15px]">
                {myList.length > 0
                  ? `${myList.length} title${myList.length === 1 ? '' : 's'} ready when you are. Your list lives on this device for 30 days.`
                  : 'Everything you bookmark lands here — ready when you are.'}
              </p>
            </div>
            {myList.length > 0 && (
              <div className="flex shrink-0 flex-wrap gap-2.5">
                <Link to="/discover" className="btn-glass-cinema !h-11 !px-5 text-sm">
                  <Compass className="h-4 w-4" />
                  Find more titles
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Content */}
      <div className="shell pt-8">
        {myList.length === 0 ? (
          <div className="cinema-panel relative overflow-hidden px-6 py-16 text-center sm:py-20">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-0 h-48 w-48 -translate-x-1/2 -translate-y-1/3 rounded-full bg-cinema-red/15 blur-3xl"
            />
            <div className="relative mx-auto flex max-w-md flex-col items-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-cinema-red/25 bg-cinema-red/10 text-cinema-red shadow-[0_0_40px_-12px_rgba(242,48,75,0.6)]">
                <Bookmark className="h-7 w-7" />
              </span>
              <h2 className="mt-6 font-display text-2xl font-extrabold tracking-[-0.02em] text-white">
                Your list is empty
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-white/55">
                Tap the bookmark on any movie or show to save it here. It stays on this device for
                30 days so you can pick up right where you left off.
              </p>
              <div className="mt-7 flex flex-wrap justify-center gap-2.5">
                <Link to="/browse" className="btn-primary-cinema !h-11 !px-5 text-sm">
                  <Film className="h-4 w-4" />
                  Browse titles
                </Link>
                <Link to="/discover" className="btn-glass-cinema !h-11 !px-5 text-sm">
                  <Sparkles className="h-4 w-4" />
                  Explore Discover
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-3 gap-y-5 min-[420px]:grid-cols-3 sm:gap-x-4 sm:gap-y-6 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {myList.map((item) => (
              <MediaCard
                key={`${item.mediaType}-${item.id}`}
                item={item}
                onPlay={onPlay}
                onMoreInfo={onMoreInfo}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
