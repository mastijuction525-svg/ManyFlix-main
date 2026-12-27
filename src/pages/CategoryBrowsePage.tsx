import { useMemo, useState, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUpRight, Compass, Film } from 'lucide-react';
import { SeoHead } from '@/components/SeoHead';
import { PageHeader } from '@/components/PageHeader';
import { MediaCarousel } from '@/components/MediaCarousel';
import { MediaModalLazy as MediaModal } from '@/components/MediaModalLazy';
import {
  usePopularMovies,
  usePopularTVShows,
  useTopRatedMovies,
  useTopRatedTVShows,
  useMoviesByGenre,
  useTVShowsByGenre,
  useAnimeShows,
  useKDramaShows,
  useIndianMovies,
  useTrending,
} from '@/hooks/useTMDBQuery';
import { Movie, TVShow } from '@/lib/tmdb';
import { SEO_CATEGORY_PAGES, SITE_NAME, buildBreadcrumbJsonLd } from '@/lib/seo';

const CategoryBrowsePage = () => {
  const { pathname } = useLocation();
  const config = SEO_CATEGORY_PAGES.find((c) => c.path === pathname);

  const [selectedItem, setSelectedItem] = useState<Movie | TVShow | null>(null);
  const [selectedMediaType, setSelectedMediaType] = useState<'movie' | 'tv'>('movie');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data: trending = [] } = useTrending('all', 'week');
  const { data: popularMovies = [] } = usePopularMovies();
  const { data: popularTV = [] } = usePopularTVShows();
  const { data: topMovies = [] } = useTopRatedMovies();
  const { data: topTV = [] } = useTopRatedTVShows();
  const { data: comedy = [] } = useMoviesByGenre(35);
  const { data: action = [] } = useMoviesByGenre(28);
  const { data: horror = [] } = useMoviesByGenre(27);
  const { data: sciFiMovies = [] } = useMoviesByGenre(878);
  const { data: sciFiTv = [] } = useTVShowsByGenre(10765);
  const { data: animeTv = [] } = useTVShowsByGenre(16);
  const { data: animeShows = [] } = useAnimeShows();
  const { data: kDrama = [] } = useKDramaShows();
  const { data: hindi = [] } = useIndianMovies();

  const items = useMemo((): Array<Movie | TVShow> => {
    if (!config) return [];
    switch (config.path) {
      case '/trending':
        return [...popularMovies.slice(0, 12), ...popularTV.slice(0, 12), ...trending].slice(0, 40);
      case '/top-rated':
        return [...topMovies.slice(0, 20), ...topTV.slice(0, 20)];
      case '/comedy-movies':
        return comedy;
      case '/action-movies':
        return action;
      case '/horror-movies':
        return horror;
      case '/anime':
        return animeShows.length ? animeShows : animeTv;
      case '/korean-drama':
        return kDrama;
      case '/hindi-movies':
        return hindi;
      case '/sci-fi-movies':
        return [...sciFiMovies.slice(0, 24), ...sciFiTv.slice(0, 16)];
      default:
        return popularMovies;
    }
  }, [
    config,
    trending,
    popularMovies,
    popularTV,
    topMovies,
    topTV,
    comedy,
    action,
    horror,
    sciFiMovies,
    sciFiTv,
    animeShows,
    animeTv,
    kDrama,
    hindi,
  ]);

  const handleMoreInfo = useCallback((item: Movie | TVShow, mediaType: 'movie' | 'tv') => {
    setSelectedItem(item);
    setSelectedMediaType(mediaType);
    setIsModalOpen(true);
  }, []);

  const handlePlay = useCallback((item: Movie | TVShow, mediaType: 'movie' | 'tv') => {
    setSelectedItem(item);
    setSelectedMediaType(mediaType);
    setIsModalOpen(true);
  }, []);

  if (!config) {
    return (
      <div className="shell flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-white/50">
          <Film className="h-6 w-6" />
        </span>
        <h1 className="mt-5 font-display text-2xl font-extrabold text-white">Category not found</h1>
        <Link to="/browse" className="btn-primary-cinema mt-6 !h-11 !px-6 text-sm">
          Go to Browse
        </Link>
      </div>
    );
  }

  const jsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/browse' },
    { name: config.h1, path: config.path },
  ]);

  const otherCategories = SEO_CATEGORY_PAGES.filter((c) => c.path !== config.path);

  return (
    <>
      <SeoHead
        title={config.title}
        description={config.description}
        canonicalPath={config.path}
        jsonLd={jsonLd}
      />

      <PageHeader
        eyebrow={`Collection · ${config.keywords.slice(0, 2).join(' & ')}`}
        title={config.h1}
        description={config.intro}
        crumbs={[
          { label: 'Home', to: '/browse' },
          { label: config.h1 },
        ]}
        actions={
          <Link to="/discover" className="btn-primary-cinema !h-11 !px-5 text-sm">
            <Compass className="h-4 w-4" />
            Open Discover
          </Link>
        }
      />

      <div className="shell pt-5 sm:pt-7">
        <MediaCarousel
          title={config.h1}
          eyebrow="Hand-picked collection"
          items={items}
          onPlay={handlePlay}
          onMoreInfo={handleMoreInfo}
        />

        <section className="cinema-panel mt-10 p-6 sm:p-8" aria-label={`About this collection`}>
          <p className="eyebrow text-cinema-red">In this collection</p>
          <h2 className="section-heading mt-2">
            Explore {config.keywords.slice(0, 3).join(', ')} and more
          </h2>
          <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-white/60">
            Browse {config.keywords.join(', ')} on {SITE_NAME}. Click any title for details, cast,
            and episodes — then watch in HD. Use Discover to narrow this collection by year,
            rating, language or sort order.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {config.keywords.slice(0, 6).map((keyword) => (
              <Link
                key={keyword}
                to={`/discover?type=${
                  config.path === '/anime' || config.path === '/korean-drama' ? 'tv' : 'movie'
                }&sort=popularity`}
                className="chip !h-9 !px-3.5 !text-[13px]"
              >
                {keyword}
              </Link>
            ))}
          </div>
        </section>

        <section className="mt-10 pb-6" aria-label="Explore more categories">
          <div className="mb-4 flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow text-cinema-red">Keep browsing</p>
              <h2 className="section-heading mt-2">Explore more on {SITE_NAME}</h2>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
            {otherCategories.map((c) => (
              <Link
                key={c.path}
                to={c.path}
                className="group flex items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-[#101319] px-4 py-3.5 transition-all duration-300 hover:-translate-y-0.5 hover:border-cinema-red/40 hover:bg-[#151922]"
              >
                <span className="line-clamp-1 text-[13.5px] font-semibold text-white/85 transition-colors group-hover:text-white">
                  {c.h1}
                </span>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-white/30 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-cinema-red" />
              </Link>
            ))}
            <Link
              to="/movies"
              className="group flex items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-[#101319] px-4 py-3.5 transition-all duration-300 hover:-translate-y-0.5 hover:border-cinema-red/40 hover:bg-[#151922]"
            >
              <span className="text-[13.5px] font-semibold text-white/85 group-hover:text-white">
                All Movies
              </span>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-white/30 transition-all duration-300 group-hover:text-cinema-red" />
            </Link>
            <Link
              to="/tv-shows"
              className="group flex items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-[#101319] px-4 py-3.5 transition-all duration-300 hover:-translate-y-0.5 hover:border-cinema-red/40 hover:bg-[#151922]"
            >
              <span className="text-[13.5px] font-semibold text-white/85 group-hover:text-white">
                All TV Shows
              </span>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-white/30 transition-all duration-300 group-hover:text-cinema-red" />
            </Link>
          </div>
        </section>
      </div>

      {selectedItem && (
        <MediaModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedItem(null);
          }}
          item={selectedItem}
          mediaType={selectedMediaType}
          onPlay={handlePlay}
          onMoreInfo={handleMoreInfo}
        />
      )}
    </>
  );
};

export default CategoryBrowsePage;
