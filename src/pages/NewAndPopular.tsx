import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Compass, Flame } from 'lucide-react';
import { MediaCarousel } from '@/components/MediaCarousel';
import { MediaModalLazy as MediaModal } from '@/components/MediaModalLazy';
import { TrailerModal } from '@/components/TrailerModal';
import { Top10Carousel } from '@/components/Top10Carousel';
import { PageHeader } from '@/components/PageHeader';
import { Movie, TVShow, getMovieDetails, getTVShowDetails } from '@/lib/tmdb';
import {
  useTrending,
  usePopularTVShows,
  useUpcomingMovies,
  useNowPlayingMovies,
  useTop10NetflixMovies,
  useTop10NetflixSeries,
} from '@/hooks/useTMDBQuery';
import { deduplicateContent, filterByDate, filterHighQuality } from '@/utils/deduplication';

const NewAndPopular = () => {
  const [selectedItem, setSelectedItem] = useState<Movie | TVShow | null>(null);
  const [selectedMediaType, setSelectedMediaType] = useState<'movie' | 'tv'>('movie');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isTrailerOpen, setIsTrailerOpen] = useState(false);
  const [trailerKey, setTrailerKey] = useState<string | null>(null);

  // Fetch trending and new content
  const { data: trendingAll = [], isLoading: isTrendingAllLoading } = useTrending('all', 'week');
  const { data: trendingMovies = [], isLoading: isTrendingMoviesLoading } = useTrending('movie', 'week');
  const { data: trendingTV = [], isLoading: isTrendingTVLoading } = useTrending('tv', 'week');
  const { data: popularTVShows = [], isLoading: isPopularTVLoading } = usePopularTVShows();
  const { data: upcomingMovies = [], isLoading: isUpcomingLoading } = useUpcomingMovies();
  const { data: nowPlayingMovies = [], isLoading: isNowPlayingLoading } = useNowPlayingMovies();
  const { data: top10Movies = [], isLoading: isTop10MoviesLoading } = useTop10NetflixMovies();
  const { data: top10Series = [], isLoading: isTop10SeriesLoading } = useTop10NetflixSeries();

  // Apply filters and deduplication - focus on recent, high-quality content
  const filteredCategories = useMemo(() => {
    // Filter mixed content for trending
    const mixedTrending = trendingAll
      .map((item) => {
        const isMovie = 'title' in item;
        const filtered = filterByDate([item], isMovie ? 'movie' : 'tv');
        return filtered.length > 0 ? filterHighQuality(filtered)[0] : null;
      })
      .filter(Boolean) as (Movie | TVShow)[];

    const categories = {
      'Trending Now': mixedTrending,
      'New Releases': filterHighQuality(filterByDate(nowPlayingMovies, 'movie')),
      'Top 10 Movies Today': top10Movies,
      'Top 10 Series Today': top10Series,
      'Trending Movies': filterHighQuality(filterByDate(trendingMovies, 'movie')),
      'Trending TV Shows': filterHighQuality(filterByDate(trendingTV, 'tv')),
      'Upcoming Movies': filterByDate(upcomingMovies, 'movie'), // Don't filter quality for upcoming
      'Popular TV Shows': filterHighQuality(filterByDate(popularTVShows, 'tv')),
    };

    const priorityOrder = [
      'Trending Now',
      'New Releases',
      'Top 10 Movies Today',
      'Top 10 Series Today',
      'Trending Movies',
      'Trending TV Shows',
      'Upcoming Movies',
      'Popular TV Shows',
    ];

    return deduplicateContent(categories, priorityOrder);
  }, [
    trendingAll,
    nowPlayingMovies,
    top10Movies,
    top10Series,
    trendingMovies,
    trendingTV,
    upcomingMovies,
    popularTVShows,
  ]);

  const handlePlay = async (item: Movie | TVShow, mediaType: 'movie' | 'tv') => {
    try {
      const details = mediaType === 'movie'
        ? await getMovieDetails(item.id)
        : await getTVShowDetails(item.id);

      const trailer = details.videos?.results.find(
        (video) => video.type === 'Trailer' && video.site === 'YouTube'
      );

      if (trailer) {
        setTrailerKey(trailer.key);
        setIsTrailerOpen(true);
      } else {
        setSelectedItem(item);
        setSelectedMediaType(mediaType);
        setIsModalOpen(true);
      }
    } catch (error) {
      console.error('Error playing content:', error);
      setSelectedItem(item);
      setSelectedMediaType(mediaType);
      setIsModalOpen(true);
    }
  };

  const handleMoreInfo = (item: Movie | TVShow, mediaType: 'movie' | 'tv') => {
    setSelectedItem(item);
    setSelectedMediaType(mediaType);
    setIsModalOpen(true);
  };

  return (
    <>
      <PageHeader
        eyebrow="New & Popular · Your Cinema, Your World"
        title={
          <>
            Just landed. <span className="text-gradient">Already buzzing.</span>
          </>
        }
        description="Fresh releases, this week’s charts and the titles everyone will be talking about next — updated straight from the catalogue."
        crumbs={[
          { label: 'Home', to: '/browse' },
          { label: 'New & Popular' },
        ]}
        actions={
          <>
            <Link to="/discover?sort=newest" className="btn-primary-cinema !h-11 !px-5 text-sm">
              <Flame className="h-4 w-4" />
              Newest first
            </Link>
            <Link to="/discover" className="btn-glass-cinema !h-11 !px-5 text-sm">
              <Compass className="h-4 w-4" />
              Open Discover
            </Link>
          </>
        }
      />

      <div className="shell space-y-1 pb-12 pt-4 sm:space-y-2 sm:pt-6">
        <MediaCarousel
          title="Trending Now"
          eyebrow="What everyone is watching"
          items={filteredCategories['Trending Now'] || []}
          onPlay={handlePlay}
          onMoreInfo={handleMoreInfo}
          isLoading={isTrendingAllLoading}
          viewAllTo="/discover?sort=popularity"
        />

        <MediaCarousel
          title="New Releases"
          eyebrow="Fresh in cinemas"
          items={filteredCategories['New Releases'] || []}
          onPlay={handlePlay}
          onMoreInfo={handleMoreInfo}
          isLoading={isNowPlayingLoading}
          viewAllTo="/discover?type=movie&sort=newest"
        />

        <Top10Carousel
          title="Top 10 Movies Today"
          items={filteredCategories['Top 10 Movies Today'] || []}
          onPlay={handlePlay}
          onMoreInfo={handleMoreInfo}
          isLoading={isTop10MoviesLoading}
          mobileItemsToShow={3}
        />

        <Top10Carousel
          title="Top 10 Series Today"
          items={filteredCategories['Top 10 Series Today'] || []}
          onPlay={handlePlay}
          onMoreInfo={handleMoreInfo}
          isLoading={isTop10SeriesLoading}
          mobileItemsToShow={3}
        />

        <MediaCarousel
          title="Trending Movies"
          eyebrow="Big-screen momentum"
          items={filteredCategories['Trending Movies'] || []}
          onPlay={handlePlay}
          onMoreInfo={handleMoreInfo}
          isLoading={isTrendingMoviesLoading}
          viewAllTo="/discover?type=movie&sort=popularity"
        />

        <MediaCarousel
          title="Trending TV Shows"
          eyebrow="Series on the rise"
          items={filteredCategories['Trending TV Shows'] || []}
          onPlay={handlePlay}
          onMoreInfo={handleMoreInfo}
          isLoading={isTrendingTVLoading}
          viewAllTo="/discover?type=tv&sort=popularity"
        />

        <MediaCarousel
          title="Coming Soon — This Month & Next"
          eyebrow="Mark your calendar"
          items={filteredCategories['Upcoming Movies'] || []}
          onPlay={handlePlay}
          onMoreInfo={handleMoreInfo}
          isLoading={isUpcomingLoading}
        />

        <MediaCarousel
          title="Popular TV Shows"
          eyebrow="Series worth the binge"
          items={filteredCategories['Popular TV Shows'] || []}
          onPlay={handlePlay}
          onMoreInfo={handleMoreInfo}
          isLoading={isPopularTVLoading}
          viewAllTo="/discover?type=tv&sort=popularity"
        />
      </div>

      {/* Modals */}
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

      <TrailerModal
        isOpen={isTrailerOpen}
        onClose={() => setIsTrailerOpen(false)}
        videoKey={trailerKey}
        title={selectedItem ? ('title' in selectedItem ? selectedItem.title : selectedItem.name) : ''}
      />
    </>
  );
};

export default NewAndPopular;
