import { useState } from 'react';
import { Play, Info, ChevronDown, ChevronUp } from 'lucide-react';
import { getImageUrl, Episode } from '@/lib/tmdb';
import { useIsMobile } from '@/hooks/use-mobile';

interface EpisodeListProps {
  episodes: Episode[];
  onPlayEpisode: (episode: Episode) => void;
  onEpisodeInfo: (episode: Episode) => void;
}

export const EpisodeList = ({
  episodes,
  onPlayEpisode,
  onEpisodeInfo,
}: EpisodeListProps) => {
  const [hoveredId, setHoveredId] = useState<number | null>(null);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const isMobile = useIsMobile();

  const formatRuntime = (runtime: number) => {
    if (!runtime) return '';
    const h = Math.floor(runtime / 60);
    const m = runtime % 60;
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  };

  return (
    <div className="divide-y divide-white/[0.06]">
      {episodes.map((episode) => {
        const isHovered = hoveredId === episode.id;
        const isExpanded = expandedId === episode.id;

        return (
          <div
            key={episode.id}
            role="button"
            tabIndex={0}
            aria-label={`${episode.episode_number}. ${episode.name}${
              isMobile ? '' : ' — play episode'
            }`}
            className={`group -mx-2 flex cursor-pointer items-start gap-3 rounded-xl px-2 py-4 transition-colors duration-200 sm:gap-4 sm:px-3 tv-focus-ring ${
              isHovered ? 'bg-white/[0.04]' : 'bg-transparent'
            }`}
            onMouseEnter={() => !isMobile && setHoveredId(episode.id)}
            onMouseLeave={() => !isMobile && setHoveredId(null)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                if (isMobile) setExpandedId(isExpanded ? null : episode.id);
                else onPlayEpisode(episode);
              }
            }}
            onClick={() =>
              isMobile
                ? setExpandedId(isExpanded ? null : episode.id)
                : onPlayEpisode(episode)
            }
          >
            {/* Episode Number */}
            <div className="flex w-7 shrink-0 items-center justify-center sm:w-9">
              <span className="font-display text-lg font-bold tabular-nums leading-none text-white/35 transition-colors duration-200 group-hover:text-cinema-red sm:text-xl">
                {episode.episode_number}
              </span>
            </div>

            {/* Thumbnail */}
            <div
              className={`relative shrink-0 overflow-hidden rounded-xl border border-white/[0.08] bg-[#171B23] shadow-[0_10px_26px_-16px_rgba(0,0,0,0.9)] ${
                isMobile ? 'h-[68px] w-[120px]' : 'h-[76px] w-[136px]'
              }`}
            >
              {episode.still_path ? (
                <img
                  src={`${getImageUrl('w300')}${episode.still_path}`}
                  alt={episode.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#232936] to-[#12151C]">
                  <Play className="h-6 w-6 text-white/25" />
                </div>
              )}

              {/* Hover play overlay */}
              {(isHovered || isMobile) && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/45 transition-opacity duration-150">
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#0A0B0F] shadow-[0_10px_24px_rgba(0,0,0,0.55)] transition-transform duration-150 hover:scale-105"
                    onClick={(e) => {
                      e.stopPropagation();
                      onPlayEpisode(episode);
                    }}
                  >
                    <Play className="ml-0.5 h-4 w-4 fill-current" />
                  </div>
                </div>
              )}

              {/* Runtime badge */}
              {episode.runtime && (
                <div className="absolute bottom-1.5 right-1.5 rounded-md bg-black/70 px-1.5 py-0.5 text-[10px] font-semibold leading-none text-white/85 backdrop-blur-sm">
                  {formatRuntime(episode.runtime)}
                </div>
              )}
            </div>

            {/* Info */}
            <div className="min-w-0 flex-1 pt-0.5">
              {/* Title row */}
              <div className="mb-1 flex items-start justify-between gap-2">
                <h4
                  className={`font-semibold leading-snug text-white ${
                    isMobile ? 'line-clamp-2 text-[13.5px]' : 'line-clamp-1 text-[14.5px]'
                  }`}
                >
                  {episode.name}
                </h4>

                <div className="mt-0.5 flex shrink-0 items-center gap-1">
                  {/* Runtime on desktop (next to title) */}
                  {!isMobile && episode.runtime && (
                    <span className="whitespace-nowrap text-xs font-medium text-white/45">
                      {formatRuntime(episode.runtime)}
                    </span>
                  )}

                  {/* Info (desktop) */}
                  {!isMobile && (
                    <button
                      type="button"
                      className="flex h-8 w-8 items-center justify-center rounded-full text-white/55 opacity-0 transition-all hover:bg-white/10 hover:text-white group-hover:opacity-100 focus-visible:opacity-100"
                      onClick={(e) => {
                        e.stopPropagation();
                        onEpisodeInfo(episode);
                      }}
                      aria-label={`Episode info for ${episode.name}`}
                    >
                      <Info className="h-4 w-4" />
                    </button>
                  )}

                  {/* Expand chevron (mobile) */}
                  {isMobile && (
                    <button
                      type="button"
                      className="flex h-7 w-7 items-center justify-center text-white/50"
                      onClick={(e) => {
                        e.stopPropagation();
                        setExpandedId(isExpanded ? null : episode.id);
                      }}
                      aria-label={isExpanded ? 'Collapse episode' : 'Expand episode'}
                      aria-expanded={isExpanded}
                    >
                      {isExpanded ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </button>
                  )}
                </div>
              </div>

              {/* Overview — always visible on desktop, toggle on mobile */}
              {(!isMobile || isExpanded) && (
                <p
                  className={`text-[13px] leading-relaxed text-white/55 ${
                    isMobile ? 'mt-2 line-clamp-4' : 'line-clamp-3'
                  }`}
                >
                  {episode.overview || 'No description available for this episode.'}
                </p>
              )}

              {/* Mobile meta */}
              {isMobile && !isExpanded && (
                <p className="mt-0.5 text-[11px] text-white/40">
                  Episode {episode.episode_number}
                  {episode.runtime ? ` · ${formatRuntime(episode.runtime)}` : ''}
                </p>
              )}

              {/* Mobile expanded actions */}
              {isMobile && isExpanded && (
                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-4 text-[13px] font-bold text-[#0A0B0F] transition-transform active:scale-95"
                    onClick={(e) => {
                      e.stopPropagation();
                      onPlayEpisode(episode);
                    }}
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    Play
                  </button>
                  <button
                    type="button"
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.06] px-4 text-[13px] font-semibold text-white/85 transition-transform active:scale-95"
                    onClick={(e) => {
                      e.stopPropagation();
                      onEpisodeInfo(episode);
                    }}
                  >
                    <Info className="h-3.5 w-3.5" />
                    Info
                  </button>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
