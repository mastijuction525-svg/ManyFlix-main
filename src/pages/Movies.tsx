import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Compass, Play } from 'lucide-react';
import { MediaCarousel } from '@/components/MediaCarousel';
import { MediaModalLazy as MediaModal } from '@/components/MediaModalLazy';
import { TrailerModal } from '@/components/TrailerModal';
import { Top10Carousel } from '@/components/Top10Carousel';
import { PageHeader } from '@/components/PageHeader';
import { Movie, TVShow, getMovieDetails } from '@/lib/tmdb';
import {
  usePopularMovies,
  useTopRatedMovies,
  useUpcomingMovies,
  useNowPlayingMoviesCinemeta,
  useMoviesByGenre,
  useActionMoviesCinemeta,
  useHorrorMoviesCinemeta,
  useThrillerMoviesCinemeta,
  useDramaMoviesCinemeta,
  useSciFiMoviesCinemeta,
  useAnimationMoviesCinemeta,
  useCrimeMoviesCinemeta,
  useTop10NetflixMovies,
  useTop10NetflixSeries,
} from '@/hooks/useTMDBQuery';
import { applyContentFilters } from '@/utils/deduplication';

const GENRE_LINKS: { label: string; id: number }[] = [
  { label: 'Action', id: 28 },
  { label: 'Comedy', id: 35 },
  { label: 'Horror', id: 27 },
  { label: 'Thriller', id: 53 },
  { label: 'Drama', id: 18 },
  { label: 'Sci-Fi', id: 878 },
  { label: 'Animation', id: 16 },
  { label: 'Crime', id: 80 },
];

const Movies = () => {
  const [selectedItem, setSelectedItem] = useState<Movie | TVShow | null>(null);
  const [selectedMediaType, setSelectedMediaType] = useState<'movie' | 'tv'>('movie');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isTrailerOpen, setIsTrailerOpen] = useState(false);
  const [trailerKey, setTrailerKey] = useState<string | null>(null);

  // Fetch movie data
  const { data: popularMovies = [], isLoading: isPopularLoading } = usePopularMovies();
  const { data: topRatedMovies = [], isLoading: isTopRatedLoading } = useTopRatedMovies();
  const { data: upcomingMovies = [], isLoading: isUpcomingLoading } = useUpcomingMovies();
  const { data: nowPlayingMovies = [], isLoading: isNowPlayingLoading } = useNowPlayingMoviesCinemeta();
  const { data: actionMovies = [], isLoading: isActionLoading } = useActionMoviesCinemeta();
  const { data: comedyMovies = [], isLoading: isComedyLoading } = useMoviesByGenre(35);
  const { data: horrorMovies = [], isLoading: isHorrorLoading } = useHorrorMoviesCinemeta();
  const { data: thrillerMovies = [], isLoading: isThrillerLoading } = useThrillerMoviesCinemeta();
  const { data: dramaMovies = [], isLoading: isDramaLoading } = useDramaMoviesCinemeta();
  const { data: sciFiMovies = [], isLoading: isSciFiLoading } = useSciFiMoviesCinemeta();
  const { data: animationMovies = [], isLoading: isAnimationLoading } = useAnimationMoviesCinemeta();
  const { data: crimeMovies = [], isLoading: isCrimeLoading } = useCrimeMoviesCinemeta();

  // Daily charts (TMDB trending)
  const { data: top10Movies = [], isLoading: isTop10MoviesLoading } = useTop10NetflixMovies();
  const { data: top10Series = [], isLoading: isTop10SeriesLoading } = useTop10NetflixSeries();

  // Apply filters and deduplication
  const filteredCategories = useMemo(() => {
    const categories = {
      'Popular Movies': popularMovies,
      'Now Playing': nowPlayingMovies,
      'Top 10 Movies Today': top10Movies,
      'Top 10 Series Today': top10Series,
      'Top Rated Movies': topRatedMovies,
      'Upcoming Movies': upcomingMovies,
      'Action Movies': actionMovies,
      'Comedy Movies': comedyMovies,
      'Horror Movies': horrorMovies,
      'Thriller Movies': thrillerMovies,
      'Drama Movies': dramaMovies,
      'Sci-Fi Movies': sciFiMovies,
      'Animation Movies': animationMovies,
      'Crime Movies': crimeMovies,
    };

    const priorityOrder = [
      'Popular Movies',
      'Now Playing',
      'Top 10 Movies Today',
      'Top 10 Series Today',
      'Top Rated Movies',
      'Upcoming Movies',
      'Action Movies',
      'Comedy Movies',
      'Horror Movies',
      'Thriller Movies',
      'Drama Movies',
      'Sci-Fi Movies',
      'Animation Movies',
      'Crime Movies',
    ];

    return applyContentFilters(categories, 'movie', priorityOrder);
  }, [
    popularMovies,
    nowPlayingMovies,
    top10Movies,
    top10Series,
    topRatedMovies,
    upcomingMovies,
    actionMovies,
    comedyMovies,
    horrorMovies,
    thrillerMovies,
    dramaMovies,
    sciFiMovies,
    animationMovies,
    crimeMovies,
  ]);

  const handlePlay = async (item: Movie | TVShow, mediaType: 'movie' | 'tv') => {
    try {
      const details = await getMovieDetails(item.id);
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
        eyebrow="Movies · Your Cinema, Your World"
        title={
          <>
            Big screen <span className="text-gradient">energy.</span>
          </>
        }
        description="From opening-night blockbusters to late-night cult classics — every movie lane in one place. Pick a mood below or open Discover to fine-tune by year, rating and language."
        crumbs={[
          { label: 'Home', to: '/browse' },
          { label: 'Movies' },
        ]}
        actions={
          <>
            <Link to="/discover?type=movie" className="btn-primary-cinema !h-11 !px-5 text-sm">
              <Compass className="h-4 w-4" />
              Browse with filters
            </Link>
            <Link to="/discover?type=movie&sort=popularity" className="btn-glass-cinema !h-11 !px-5 text-sm">
              <Play className="h-4 w-4" />
              Most popular
            </Link>
          </>
        }
      >
        <div className="flex flex-wrap gap-2">
          {GENRE_LINKS.map((genre) => (
            <Link
              key={genre.id}
              to={`/discover?type=movie&genre=${genre.id}`}
              className="chip !h-9 !px-3.5 !text-[13px]"
            >
              {genre.label}
            </Link>
          ))}
        </div>
      </PageHeader>

      <div className="shell space-y-1 pb-12 pt-4 sm:space-y-2 sm:pt-6">
        <MediaCarousel
          title="Popular Movies"
          eyebrow="What everyone is watching"
          items={filteredCategories['Popular Movies'] || []}
          onPlay={handlePlay}
          onMoreInfo={handleMoreInfo}
          isLoading={isPopularLoading}
          viewAllTo="/discover?type=movie&sort=popularity"
        />

        <MediaCarousel
          title="Now Playing"
          eyebrow="In theatres & fresh on the charts"
          items={filteredCategories['Now Playing'] || []}
          onPlay={handlePlay}
          onMoreInfo={handleMoreInfo}
          isLoading={isNowPlayingLoading}
          viewAllTo="/new-popular"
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
          title="Top Rated Movies"
          eyebrow="The critics’ shortlist"
          items={filteredCategories['Top Rated Movies'] || []}
          onPlay={handlePlay}
          onMoreInfo={handleMoreInfo}
          isLoading={isTopRatedLoading}
          viewAllTo="/discover?type=movie&sort=rating"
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
          title="Action Movies"
          items={filteredCategories['Action Movies'] || []}
          onPlay={handlePlay}
          onMoreInfo={handleMoreInfo}
          isLoading={isActionLoading}
          viewAllTo="/discover?type=movie&genre=28"
        />

        <MediaCarousel
          title="Comedy Movies"
          items={filteredCategories['Comedy Movies'] || []}
          onPlay={handlePlay}
          onMoreInfo={handleMoreInfo}
          isLoading={isComedyLoading}
          viewAllTo="/discover?type=movie&genre=35"
        />

        <MediaCarousel
          title="Horror Movies"
          items={filteredCategories['Horror Movies'] || []}
          onPlay={handlePlay}
          onMoreInfo={handleMoreInfo}
          isLoading={isHorrorLoading}
          viewAllTo="/discover?type=movie&genre=27"
        />

        <MediaCarousel
          title="Thriller Movies"
          items={filteredCategories['Thriller Movies'] || []}
          onPlay={handlePlay}
          onMoreInfo={handleMoreInfo}
          isLoading={isThrillerLoading}
          viewAllTo="/discover?type=movie&genre=53"
        />

        <MediaCarousel
          title="Drama Movies"
          items={filteredCategories['Drama Movies'] || []}
          onPlay={handlePlay}
          onMoreInfo={handleMoreInfo}
          isLoading={isDramaLoading}
          viewAllTo="/discover?type=movie&genre=18"
        />

        <MediaCarousel
          title="Sci-Fi Movies"
          items={filteredCategories['Sci-Fi Movies'] || []}
          onPlay={handlePlay}
          onMoreInfo={handleMoreInfo}
          isLoading={isSciFiLoading}
          viewAllTo="/discover?type=movie&genre=878"
        />

        <MediaCarousel
          title="Animation Movies"
          items={filteredCategories['Animation Movies'] || []}
          onPlay={handlePlay}
          onMoreInfo={handleMoreInfo}
          isLoading={isAnimationLoading}
          viewAllTo="/discover?type=movie&genre=16"
        />

        <MediaCarousel
          title="Crime Movies"
          items={filteredCategories['Crime Movies'] || []}
          onPlay={handlePlay}
          onMoreInfo={handleMoreInfo}
          isLoading={isCrimeLoading}
          viewAllTo="/discover?type=movie&genre=80"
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

export default Movies;
