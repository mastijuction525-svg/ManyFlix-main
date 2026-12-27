import { useState, useCallback } from 'react';
import { MyListSection } from '@/components/MyListSection';
import { MediaModalLazy as MediaModal } from '@/components/MediaModalLazy';
import { Movie, TVShow } from '@/lib/tmdb';

const MyList = () => {
  const [selectedItem, setSelectedItem] = useState<Movie | TVShow | null>(null);
  const [selectedMediaType, setSelectedMediaType] = useState<'movie' | 'tv'>('movie');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handlePlay = useCallback((item: Movie | TVShow, mediaType: 'movie' | 'tv') => {
    setSelectedItem(item);
    setSelectedMediaType(mediaType);
    setIsModalOpen(true);
  }, []);

  const handleMoreInfo = useCallback((item: Movie | TVShow, mediaType: 'movie' | 'tv') => {
    setSelectedItem(item);
    setSelectedMediaType(mediaType);
    setIsModalOpen(true);
  }, []);

  return (
    <>
      <MyListSection onPlay={handlePlay} onMoreInfo={handleMoreInfo} />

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

export default MyList;
