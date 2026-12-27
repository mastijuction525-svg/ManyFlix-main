import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Compass, Tv } from 'lucide-react';
import { MediaCarousel } from '@/components/MediaCarousel';
import { MediaModalLazy as MediaModal } from '@/components/MediaModalLazy';
import { TrailerModal } from '@/components/TrailerModal';
import { Top10Carousel } from '@/components/Top10Carousel';
import { PageHeader } from '@/components/PageHeader';
import { Movie, TVShow, getTVShowDetails } from '@/lib/tmdb';
import {
  usePopularTVShows,
  useTopRatedTVShows,
  useKDramaShows,
  useCrimeSeriesCinemeta,
  useFantasySeriesCinemeta,
  useComedySeriesCinemeta,
  useDramaSeriesCinemeta,
  useTop10NetflixSeries,
  useTop10NetflixMovies,
} from '@/hooks/useTMDBQuery';
import { applyContentFilters } from '@/utils/deduplication';

const GENRE_LINKS: { label: string; id: number }[] = [
  { label: 'Drama', id: 18 },
  { label: 'Comedy', id: 35 },
  { label: 'Crime', id: 80 },
  { label: 'Action & Adventure', id: 10759 },
  { label: 'Sci-Fi & Fantasy', id: 10765 },
  { label: 'Mystery', id: 9648 },
  { label: 'Animation', id: 16 },
];

const TVShows = () => {
  const [selectedItem, setSelectedItem] = useState<Movie | TVShow | null>(null);
  const [selectedMediaType, setSelectedMediaType] = useState<'movie' | 'tv'>('tv');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isTrailerOpen, setIsTrailerOpen] = useState(false);
  const [trailerKey, setTrailerKey] = useState<string | null>(null);

  // Fetch TV show data
  const { data: popularTVShows = [], isLoading: isPopularLoading } = usePopularTVShows();
  const { data: topRatedTVShows = [], isLoading: isTopRatedLoading } = useTopRatedTVShows();
  const { data: kDramaShows = [], isLoading: isKDramaLoading } = useKDramaShows();
  const { data: dramaTVShows = [], isLoading: isDramaLoading } = useDramaSeriesCinemeta();
  const { data: comedyTVShows = [], isLoading: isComedyLoading } = useComedySeriesCinemeta();
  const { data: crimeTV = [], isLoading: isCrimeLoading } = useCrimeSeriesCinemeta();
  const { data: sciFiTV = [], isLoading: isSciFiLoading } = useFantasySeriesCinemeta();

  // Daily charts (TMDB trending)
  const { data: top10Series = [], isLoading: isTop10SeriesLoading } = useTop10NetflixSeries();
  const { data: top10Movies = [], isLoading: isTop10MoviesLoading } = useTop10NetflixMovies();

  // Apply filters and deduplication - remove old shows and reality/kids content
  const filteredCategories = useMemo(() => {
    const categories = {
      'Popular TV Shows': popularTVShows,
      'Top Rated TV Shows': topRatedTVShows,
      'Top 10 Movies Today': top10Movies,
      'Top 10 Series Today': top10Series,
      'Must-Watch K-Dramas': kDramaShows,
      'Drama Series': dramaTVShows,
      'Comedy Series': comedyTVShows,
      'Crime Series': crimeTV,
      'Sci-Fi & Fantasy': sciFiTV,
    };

    const priorityOrder = [
      'Popular TV Shows',
      'Top Rated TV Shows',
      'Top 10 Movies Today',
      'Top 10 Series Today',
      'Must-Watch K-Dramas',
      'Drama Series',
      'Comedy Series',
      'Crime Series',
      'Sci-Fi & Fantasy',
    ];

    return applyContentFilters(categories, 'tv', priorityOrder);
  }, [
    popularTVShows,
    topRatedTVShows,
    top10Movies,
    top10Series,
    kDramaShows,
    dramaTVShows,
    comedyTVShows,
    crimeTV,
    sciFiTV,
  ]);

  const handlePlay = async (item: Movie | TVShow, mediaType: 'movie' | 'tv') => {
    try {
      const details = await getTVShowDetails(item.id);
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
        eyebrow="TV Shows · Your Cinema, Your World"
        title={
          <>
            One more episode<span className="text-cinema-red">.</span>
          </>
        }
        description="Binge-worthy series, prestige dramas, K-dramas and comfort comedies — organised so you spend less time scrolling and more time watching."
        crumbs={[
          { label: 'Home', to: '/browse' },
          { label: 'TV Shows' },
        ]}
        actions={
          <>
            <Link to="/discover?type=tv" className="btn-primary-cinema !h-11 !px-5 text-sm">
              <Compass className="h-4 w-4" />
              Browse with filters
            </Link>
            <Link to="/discover?type=tv&sort=popularity" className="btn-glass-cinema !h-11 !px-5 text-sm">
              <Tv className="h-4 w-4" />
              Most popular
            </Link>
          </>
        }
      >
        <div className="flex flex-wrap gap-2">
          {GENRE_LINKS.map((genre) => (
            <Link
              key={genre.id}
              to={`/discover?type=tv&genre=${genre.id}`}
              className="chip !h-9 !px-3.5 !text-[13px]"
            >
              {genre.label}
            </Link>
          ))}
        </div>
      </PageHeader>

      <div className="shell space-y-1 pb-12 pt-4 sm:space-y-2 sm:pt-6">
        <MediaCarousel
          title="Popular TV Shows"
          eyebrow="Series everyone is talking about"
          items={filteredCategories['Popular TV Shows'] || []}
          onPlay={handlePlay}
          onMoreInfo={handleMoreInfo}
          isLoading={isPopularLoading}
          viewAllTo="/discover?type=tv&sort=popularity"
        />

        <MediaCarousel
          title="Top Rated TV Shows"
          eyebrow="The critics’ shortlist"
          items={filteredCategories['Top Rated TV Shows'] || []}
          onPlay={handlePlay}
          onMoreInfo={handleMoreInfo}
          isLoading={isTopRatedLoading}
          viewAllTo="/discover?type=tv&sort=rating"
        />

        <Top10Carousel
          title="Top 10 Series Today"
          items={filteredCategories['Top 10 Series Today'] || []}
          onPlay={handlePlay}
          onMoreInfo={handleMoreInfo}
          isLoading={isTop10SeriesLoading}
          mobileItemsToShow={3}
        />

        <Top10Carousel
          title="Top 10 Movies Today"
          items={filteredCategories['Top 10 Movies Today'] || []}
          onPlay={handlePlay}
          onMoreInfo={handleMoreInfo}
          isLoading={isTop10MoviesLoading}
          mobileItemsToShow={3}
        />

        <MediaCarousel
          title="Must-Watch K-Dramas"
          eyebrow="Seoul’s finest storytelling"
          items={filteredCategories['Must-Watch K-Dramas'] || []}
          onPlay={handlePlay}
          onMoreInfo={handleMoreInfo}
          isLoading={isKDramaLoading}
        />

        <MediaCarousel
          title="Drama Series"
          items={filteredCategories['Drama Series'] || []}
          onPlay={handlePlay}
          onMoreInfo={handleMoreInfo}
          isLoading={isDramaLoading}
          viewAllTo="/discover?type=tv&genre=18"
        />

        <MediaCarousel
          title="Comedy Series"
          items={filteredCategories['Comedy Series'] || []}
          onPlay={handlePlay}
          onMoreInfo={handleMoreInfo}
          isLoading={isComedyLoading}
          viewAllTo="/discover?type=tv&genre=35"
        />

        <MediaCarousel
          title="Crime Series"
          items={filteredCategories['Crime Series'] || []}
          onPlay={handlePlay}
          onMoreInfo={handleMoreInfo}
          isLoading={isCrimeLoading}
          viewAllTo="/discover?type=tv&genre=80"
        />

        <MediaCarousel
          title="Sci-Fi & Fantasy"
          items={filteredCategories['Sci-Fi & Fantasy'] || []}
          onPlay={handlePlay}
          onMoreInfo={handleMoreInfo}
          isLoading={isSciFiLoading}
          viewAllTo="/discover?type=tv&genre=10765"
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

export default TVShows;
