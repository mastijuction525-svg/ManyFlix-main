import React from 'react';
import { Movie, TVShow } from '@/lib/tmdb';
import { OptimizedMediaCard } from './OptimizedMediaCard';

interface MediaCardProps {
  item: Movie | TVShow;
  onPlay: (item: Movie | TVShow, mediaType: 'movie' | 'tv') => void;
  onMoreInfo: (item: Movie | TVShow, mediaType: 'movie' | 'tv') => void;
}

/**
 * Grid-friendly card. Shares the exact premium poster treatment with
 * carousel cards so grids (Search, My List, More Like This) stay consistent.
 */
export const MediaCard = React.memo(({ item, onPlay, onMoreInfo }: MediaCardProps) => (
  <OptimizedMediaCard item={item} onPlay={onPlay} onMoreInfo={onMoreInfo} />
));

MediaCard.displayName = 'MediaCard';
