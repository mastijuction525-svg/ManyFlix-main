import { memo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Clapperboard,
  Fingerprint,
  Flame,
  Ghost,
  Globe,
  Heart,
  Laugh,
  Rocket,
  Search,
  Sparkles,
  Swords,
} from 'lucide-react';

interface GenreTile {
  id: number;
  name: string;
  type: 'movie' | 'tv' | 'anime';
  blurb: string;
  icon: typeof Swords;
  /** Tailwind gradient stops for the tile glow */
  glow: string;
  tint: string;
}

const GENRE_TILES: GenreTile[] = [
  {
    id: 28,
    name: 'Action',
    type: 'movie',
    blurb: 'High-octane thrills',
    icon: Swords,
    glow: 'from-[#F2304B]/45 via-[#7B1020]/25 to-transparent',
    tint: '#F2304B',
  },
  {
    id: 18,
    name: 'Drama',
    type: 'movie',
    blurb: 'Stories that linger',
    icon: Clapperboard,
    glow: 'from-[#7C6CF2]/45 via-[#2B2A66]/25 to-transparent',
    tint: '#8B7CF6',
  },
  {
    id: 35,
    name: 'Comedy',
    type: 'movie',
    blurb: 'Laugh out loud picks',
    icon: Laugh,
    glow: 'from-[#F5C451]/45 via-[#6B4E12]/25 to-transparent',
    tint: '#F5C451',
  },
  {
    id: 53,
    name: 'Thriller',
    type: 'movie',
    blurb: 'Edge-of-seat suspense',
    icon: Search,
    glow: 'from-[#F97316]/40 via-[#4A1D08]/25 to-transparent',
    tint: '#FB923C',
  },
  {
    id: 878,
    name: 'Sci-Fi',
    type: 'movie',
    blurb: 'Worlds beyond tomorrow',
    icon: Rocket,
    glow: 'from-[#38BDF8]/40 via-[#0C2C47]/25 to-transparent',
    tint: '#38BDF8',
  },
  {
    id: 10749,
    name: 'Romance',
    type: 'movie',
    blurb: 'Love in every frame',
    icon: Heart,
    glow: 'from-[#F472B6]/40 via-[#4A1235]/25 to-transparent',
    tint: '#F472B6',
  },
  {
    id: 27,
    name: 'Horror',
    type: 'movie',
    blurb: 'Lights off, sound up',
    icon: Ghost,
    glow: 'from-[#22C55E]/30 via-[#0E2A1B]/25 to-transparent',
    tint: '#4ADE80',
  },
  {
    id: 80,
    name: 'Crime',
    type: 'movie',
    blurb: 'Noir, heists & heat',
    icon: Fingerprint,
    glow: 'from-[#A0A5B0]/35 via-[#23262E]/25 to-transparent',
    tint: '#C7CCD6',
  },
  {
    id: 16,
    name: 'Animation',
    type: 'movie',
    blurb: 'Pixar, Ghibli & beyond',
    icon: Sparkles,
    glow: 'from-[#FBBF24]/40 via-[#5A2E08]/25 to-transparent',
    tint: '#FCD34D',
  },
  {
    id: 16,
    name: 'Anime',
    type: 'anime',
    blurb: 'Japan’s finest series',
    icon: Flame,
    glow: 'from-[#FB7185]/40 via-[#5C1222]/25 to-transparent',
    tint: '#FDA4AF',
  },
  {
    id: 99,
    name: 'Documentary',
    type: 'movie',
    blurb: 'True stories, told well',
    icon: Globe,
    glow: 'from-[#2DD4BF]/35 via-[#0F3B36]/25 to-transparent',
    tint: '#5EEAD4',
  },
  {
    id: 10759,
    name: 'Action & Adventure',
    type: 'tv',
    blurb: 'Binge-worthy series',
    icon: Flame,
    glow: 'from-[#EA580C]/40 via-[#431B06]/25 to-transparent',
    tint: '#FB923C',
  },
];

export const ExploreByGenre = memo(() => {
  return (
    <section className="shell py-5 sm:py-6" aria-label="Explore by genre">
      <div className="mb-4 flex items-end justify-between gap-4 sm:mb-5">
        <div className="min-w-0">
          <p className="eyebrow mb-1.5 !text-[10px] text-cinema-red">Find your next mood</p>
          <div className="flex items-center gap-2.5">
            <span aria-hidden="true" className="hidden h-5 w-1 rounded-full bg-gradient-to-b from-[#FF5468] to-[#B0122C] sm:block" />
            <h2 className="section-heading truncate">Explore by Genre</h2>
          </div>
          <p className="mt-1.5 text-[12.5px] text-white/45 sm:text-[13px]">
            Jump straight into a lane — every tile opens a filtered Discover feed
          </p>
        </div>
        <Link
          to="/discover"
          className="group inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-semibold text-white/60 transition-colors hover:text-white"
        >
          <span className="hidden sm:inline">Discover all</span>
          <span className="sm:hidden">All</span>
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4">
        {GENRE_TILES.map((tile, i) => {
          const Icon = tile.icon;
          const params = new URLSearchParams({ type: tile.type });
          if (tile.type !== 'anime') params.set('genre', String(tile.id));
          const href = `/discover?${params.toString()}`;
          return (
            <Link
              key={`${tile.type}-${tile.name}`}
              to={href}
              className={`group relative overflow-hidden rounded-2xl border border-white/[0.07] bg-[#101319] p-4 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-white/20 hover:shadow-cinema-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cinema-red sm:p-5 ${
                i >= 8 ? 'hidden sm:block' : ''
              }`}
              style={{ animationDelay: `${i * 30}ms` }}
            >
              {/* ambient glow */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 bg-gradient-to-br opacity-70 transition-opacity duration-500 group-hover:opacity-100 ${tile.glow}`}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full opacity-25 blur-3xl transition-opacity duration-500 group-hover:opacity-50"
                style={{ backgroundColor: tile.tint }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-grain opacity-60"
              />

              <div className="relative flex items-start justify-between gap-3">
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-black/30 backdrop-blur-md transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-3"
                  style={{ color: tile.tint }}
                >
                  <Icon className="h-[18px] w-[18px]" />
                </div>
                <ArrowUpRight className="h-4 w-4 text-white/30 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" />
              </div>

              <div className="relative mt-7 sm:mt-9">
                <h3 className="font-display text-[15px] font-extrabold tracking-[-0.02em] text-white sm:text-lg">
                  {tile.name}
                </h3>
                <p className="mt-0.5 line-clamp-1 text-[11px] text-white/50 sm:text-xs">
                  {tile.blurb}
                </p>
              </div>

              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-px scale-x-0 bg-gradient-to-r from-transparent via-white/50 to-transparent transition-transform duration-500 group-hover:scale-x-100"
              />
            </Link>
          );
        })}
      </div>
    </section>
  );
});

ExploreByGenre.displayName = 'ExploreByGenre';
