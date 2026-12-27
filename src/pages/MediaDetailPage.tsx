import { useState, useMemo, useCallback, lazy, Suspense } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  Building2,
  Calendar,
  ChevronRight,
  Clock,
  Film,
  Languages,
  Layers,
  Play,
  Sparkles,
  Star,
  TrendingUp,
  Tv,
  Users,
} from 'lucide-react';
import { SeoHead } from '@/components/SeoHead';
import { MediaCarousel } from '@/components/MediaCarousel';
import { MediaModalLazy as MediaModal } from '@/components/MediaModalLazy';
import { TrailerModal } from '@/components/TrailerModal';
import { useMyList } from '@/hooks/useMyList';
import {
  Movie,
  TVShow,
  TMDB_IMAGE_URL,
  type Credits,
} from '@/lib/tmdb';
import {
  useMovieDetails,
  useTVShowDetails,
} from '@/hooks/useTMDBQuery';
import { useSimilarContent } from '@/hooks/useSimilarContent';
import {
  absoluteUrl,
  buildBreadcrumbJsonLd,
  buildMovieDescription,
  buildMovieJsonLd,
  buildMoviePageTitle,
  getMediaTitle,
  getMediaYear,
  parseMediaIdFromSlug,
  posterUrl,
  routeTypeToMediaType,
  SITE_NAME,
  type MediaRouteType,
} from '@/lib/seo';

function getRouteTypeFromPath(pathname: string): MediaRouteType {
  if (pathname.startsWith('/anime/')) return 'anime';
  if (pathname.startsWith('/tv/')) return 'tv';
  return 'movie';
}

const CREW_JOBS = [
  'Director',
  'Creator',
  'Screenplay',
  'Writer',
  'Story',
  'Producer',
  'Executive Producer',
  'Director of Photography',
  'Original Music Composer',
  'Editor',
];

interface CrewEntry {
  key: string;
  id: number;
  name: string;
  role: string;
  profilePath?: string | null;
}

const profileUrl = (path?: string | null) =>
  path ? `https://image.tmdb.org/t/p/w185${path}` : null;

const initialsOf = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

const backdropUrl = (path?: string | null) => {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  return `${TMDB_IMAGE_URL.w1280}${path}`;
};

const formatRuntime = (minutes?: number | null) => {
  if (!minutes || minutes <= 0) return null;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h <= 0) return `${m}m`;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
};

const formatCompactCurrency = (value?: number | null) => {
  if (!value || value <= 0) return null;
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(value);
  } catch {
    return `$${Math.round(value / 1_000_000)}M`;
  }
};

const formatCompactNumber = (value?: number | null) => {
  if (!value || value <= 0) return null;
  try {
    return new Intl.NumberFormat('en-US', {
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(value);
  } catch {
    return String(value);
  }
};

const getLanguageName = (code?: string | null) => {
  if (!code) return null;
  try {
    const display = new Intl.DisplayNames(['en'], { type: 'language' });
    return display.of(code) ?? code.toUpperCase();
  } catch {
    return code.toUpperCase();
  }
};

const PersonAvatar = ({
  name,
  path,
  size = 'card',
}: {
  name: string;
  path?: string | null;
  size?: 'card' | 'mini';
}) => {
  const url = profileUrl(path);
  const [failed, setFailed] = useState(false);
  if (url && !failed) {
    return (
      <img
        src={url}
        alt={name}
        loading="lazy"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover"
      />
    );
  }
  return (
    <div
      aria-hidden="true"
      className={`flex h-full w-full items-center justify-center bg-gradient-to-br from-[#242A36] to-[#12151D] font-display font-extrabold text-white/60 ${
        size === 'mini' ? 'text-sm' : 'text-2xl'
      }`}
    >
      {initialsOf(name) || '?'}
    </div>
  );
};

const MediaDetailPage = () => {
  const { pathname } = useLocation();
  const routeType = getRouteTypeFromPath(pathname);
  const { slug } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const mediaId = parseMediaIdFromSlug(slug);
  const mediaType = routeTypeToMediaType(routeType);
  const asAnime = routeType === 'anime';

  const { data: movieDetails, isLoading: movieLoading } = useMovieDetails(
    mediaId ?? 0,
    mediaType === 'movie' && !!mediaId
  );
  const { data: tvDetails, isLoading: tvLoading } = useTVShowDetails(
    mediaId ?? 0,
    mediaType === 'tv' && !!mediaId
  );

  const details = mediaType === 'movie' ? movieDetails : tvDetails;
  const isLoading = mediaType === 'movie' ? movieLoading : tvLoading;

  const listItem = useMemo((): Movie | TVShow | null => {
    if (!details) return null;
    if (mediaType === 'movie') {
      return details as Movie;
    }
    return details as TVShow;
  }, [details, mediaType]);

  const { data: similar = [], isLoading: isSimilarLoading } = useSimilarContent(listItem, mediaType);
  const { isInMyList, toggleMyList } = useMyList();

  const [isModalOpen, setIsModalOpen] = useState(
    () => searchParams.get('play') === '1'
  );
  const [isTrailerOpen, setIsTrailerOpen] = useState(false);

  const canonicalPath = `/${routeType}/${slug ?? ''}`;
  const pageUrl = absoluteUrl(canonicalPath);

  const title = details ? getMediaTitle(details) : 'Loading…';
  const year = details ? getMediaYear(details) : null;
  const seoTitle = details
    ? buildMoviePageTitle(title, year)
    : `Watch Online — ${SITE_NAME}`;
  const seoDescription = details
    ? buildMovieDescription(title, details.overview, mediaType)
    : `Watch movies and TV shows online in HD on ${SITE_NAME}.`;

  const handlePlay = useCallback(() => {
    setIsModalOpen(true);
  }, []);

  const [similarItem, setSimilarItem] = useState<Movie | TVShow | null>(null);
  const [similarMediaType, setSimilarMediaType] = useState<'movie' | 'tv'>('movie');
  const [isSimilarModalOpen, setIsSimilarModalOpen] = useState(false);

  const handleMoreInfo = useCallback((item: Movie | TVShow, type: 'movie' | 'tv') => {
    setSimilarItem(item);
    setSimilarMediaType(type);
    setIsSimilarModalOpen(true);
  }, []);

  const handleSimilarPlay = useCallback((item: Movie | TVShow, type: 'movie' | 'tv') => {
    setSimilarItem(item);
    setSimilarMediaType(type);
    setIsSimilarModalOpen(true);
  }, []);

  /* ── Derived detail data (all hooks stay above early returns) ─────────── */

  const cast = useMemo(() => (details?.credits?.cast ?? []).slice(0, 16), [details]);

  const crew = useMemo<CrewEntry[]>(() => {
    if (!details) return [];
    const entries: CrewEntry[] = [];
    const seen = new Set<string>();

    if ('created_by' in details && details.created_by?.length) {
      details.created_by.forEach((person) => {
        const key = `${person.id}-Creator`;
        if (seen.has(key)) return;
        seen.add(key);
        entries.push({
          key,
          id: person.id,
          name: person.name,
          role: 'Creator',
          profilePath: person.profile_path,
        });
      });
    }

    const credits: Credits | undefined = details.credits;
    (credits?.crew ?? []).forEach((member) => {
      if (!member.job || !CREW_JOBS.includes(member.job)) return;
      const key = `${member.id}-${member.job}`;
      if (seen.has(key)) return;
      seen.add(key);
      entries.push({
        key,
        id: member.id,
        name: member.name,
        role: member.job,
        profilePath: member.profile_path,
      });
    });

    return entries.slice(0, 12);
  }, [details]);

  const genres =
    'genres' in (details || {}) ? (details as { genres?: { id: number; name: string }[] }).genres ?? [] : [];

  const trailer = useMemo(() => {
    const videos = details?.videos?.results ?? [];
    return (
      videos.find((v) => v.site === 'YouTube' && v.type === 'Trailer') ??
      videos.find((v) => v.site === 'YouTube' && v.type === 'Teaser') ??
      videos.find((v) => v.site === 'YouTube') ??
      null
    );
  }, [details]);

  const isSeries = Boolean(details && 'seasons' in details);
  const runtime = details && 'runtime' in details ? details.runtime : null;
  const episodeRuntime =
    details && 'episode_run_time' in details ? details.episode_run_time?.[0] : null;
  const seasonCount =
    details && 'number_of_seasons' in details ? details.number_of_seasons : null;
  const episodeCount =
    details && 'number_of_episodes' in details ? details.number_of_episodes : null;
  const status = details && 'status' in details ? details.status : null;
  const tagline = details && 'tagline' in details ? details.tagline : null;
  const languageName = getLanguageName(details?.original_language);
  const productionCompanies =
    details && 'production_companies' in details ? details.production_companies ?? [] : [];
  const budget = details && 'budget' in details ? details.budget : null;
  const revenue = details && 'revenue' in details ? details.revenue : null;

  const quickFacts = useMemo(() => {
    const facts: { label: string; value: string; icon: typeof Star }[] = [];
    if (status) facts.push({ label: 'Status', value: status, icon: Sparkles });
    if (languageName)
      facts.push({ label: 'Original language', value: languageName, icon: Languages });
    if (isSeries) {
      if (seasonCount)
        facts.push({
          label: 'Seasons',
          value: `${seasonCount} season${seasonCount === 1 ? '' : 's'}`,
          icon: Layers,
        });
      if (episodeCount)
        facts.push({
          label: 'Episodes',
          value: String(episodeCount),
          icon: Tv,
        });
      if (episodeRuntime)
        facts.push({
          label: 'Episode length',
          value: formatRuntime(episodeRuntime) ?? `${episodeRuntime} min`,
          icon: Clock,
        });
    } else if (runtime) {
      facts.push({
        label: 'Runtime',
        value: formatRuntime(runtime) ?? `${runtime} min`,
        icon: Clock,
      });
    }
    if (budget && budget > 0)
      facts.push({
        label: 'Budget',
        value: formatCompactCurrency(budget) ?? '',
        icon: Building2,
      });
    if (revenue && revenue > 0)
      facts.push({
        label: 'Revenue',
        value: formatCompactCurrency(revenue) ?? '',
        icon: TrendingUp,
      });
    return facts.filter((f) => f.value);
  }, [
    status,
    languageName,
    isSeries,
    seasonCount,
    episodeCount,
    episodeRuntime,
    runtime,
    budget,
    revenue,
  ]);

  const collectionTiles = useMemo(() => {
    const discoverType = mediaType === 'movie' ? 'movie' : 'tv';
    const genreTiles = genres.slice(0, 4).map((g) => {
      const params = new URLSearchParams({ type: discoverType, genre: String(g.id) });
      return {
        key: `genre-${g.id}`,
        title: g.name,
        blurb: `Top ${g.name.toLowerCase()} ${mediaType === 'movie' ? 'movies' : 'series'}`,
        to: `/discover?${params.toString()}`,
        icon: mediaType === 'movie' ? Film : Tv,
      };
    });
    const baseTiles = [
      {
        key: 'top-rated',
        title: 'Top Rated',
        blurb: 'Critically acclaimed picks',
        to: '/discover?sort=rating',
        icon: Star,
      },
      {
        key: 'trending',
        title: 'Trending Now',
        blurb: 'What everyone is watching',
        to: '/discover?sort=popularity',
        icon: TrendingUp,
      },
      {
        key: 'newest',
        title: 'Fresh Releases',
        blurb: 'Just added to the catalogue',
        to: `/discover?type=${discoverType}&sort=newest`,
        icon: Sparkles,
      },
    ];
    const related = [...genreTiles, ...baseTiles];
    const seen = new Set<string>();
    return related.filter((tile) => {
      if (seen.has(tile.title)) return false;
      seen.add(tile.title);
      return true;
    }).slice(0, 6);
  }, [genres, mediaType]);

  /* ── Invalid / missing ID ─────────────────────────────────────────────── */

  if (!mediaId) {
    return (
      <>
        <SeoHead
          title={`Not Found — ${SITE_NAME}`}
          description="This title could not be found."
          canonicalPath="/browse"
          noindex
        />
        <div className="shell flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-cinema-red/30 bg-cinema-red/10 text-cinema-red">
            <Film className="h-6 w-6" />
          </span>
          <h1 className="mt-5 font-display text-2xl font-extrabold text-white">Invalid link</h1>
          <p className="mt-2 max-w-sm text-sm text-white/50">
            This title link doesn’t look right. Head back to browse and pick something to watch.
          </p>
          <Link to="/browse" className="btn-primary-cinema mt-6 !h-11 !px-6 text-sm">
            Back to Browse
          </Link>
        </div>
      </>
    );
  }

  /* ── Loading skeleton ─────────────────────────────────────────────────── */

  if (isLoading && !details) {
    return (
      <>
        <SeoHead
          title={seoTitle}
          description={seoDescription}
          canonicalPath={canonicalPath}
          noindex
        />
        <div className="relative overflow-hidden">
          <div className="skeleton h-[360px] w-full !rounded-none sm:h-[480px] lg:h-[600px]" />
          <div className="shell relative -mt-40 pb-12 sm:-mt-48">
            <div className="flex flex-col gap-7 md:flex-row md:items-end lg:gap-10">
              <div className="skeleton hidden aspect-[2/3] w-[200px] shrink-0 !rounded-2xl md:block lg:w-[230px]" />
              <div className="w-full max-w-2xl space-y-4">
                <div className="skeleton h-4 w-28 !rounded-full" />
                <div className="skeleton h-11 w-4/5 !rounded-xl" />
                <div className="skeleton h-4 w-56 !rounded-full" />
                <div className="flex gap-2">
                  <div className="skeleton h-11 w-40 !rounded-full" />
                  <div className="skeleton h-11 w-28 !rounded-full" />
                  <div className="skeleton h-11 w-32 !rounded-full" />
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="shell space-y-4 py-8">
          <div className="skeleton h-5 w-36 !rounded-full" />
          <div className="skeleton h-4 w-full !rounded-full" />
          <div className="skeleton h-4 w-11/12 !rounded-full" />
          <div className="skeleton h-4 w-3/4 !rounded-full" />
        </div>
      </>
    );
  }

  /* ── Not found ────────────────────────────────────────────────────────── */

  if (!details) {
    return (
      <>
        <SeoHead
          title={`Not Found — ${SITE_NAME}`}
          description="This title could not be found."
          canonicalPath="/browse"
          noindex
        />
        <div className="shell flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-white/50">
            <Film className="h-6 w-6" />
          </span>
          <h1 className="mt-5 font-display text-2xl font-extrabold text-white">Title not found</h1>
          <p className="mt-2 max-w-sm text-sm text-white/50">
            We couldn’t find this title in the catalogue. It may have been removed or the link is
            incorrect.
          </p>
          <Link to="/browse" className="btn-primary-cinema mt-6 !h-11 !px-6 text-sm">
            Back to Browse
          </Link>
        </div>
      </>
    );
  }

  /* ── Detail view ──────────────────────────────────────────────────────── */

  const backdrop = backdropUrl(details.backdrop_path) ?? posterUrl(details.poster_path);
  const poster = details.poster_path ? posterUrl(details.poster_path) : null;
  const inWatchlist = listItem ? isInMyList(listItem.id) : false;
  const typeLabel = asAnime ? 'Anime' : mediaType === 'movie' ? 'Movie' : 'TV Series';
  const typePath = mediaType === 'movie' ? '/movies' : asAnime ? '/anime' : '/tv-shows';
  const rating = details.vote_average ?? 0;
  const voteCount = formatCompactNumber(details.vote_count);
  const genresLabel = genres.map((g) => g.name).join(', ');

  const jsonLd = [
    buildMovieJsonLd(details, mediaType, pageUrl),
    buildBreadcrumbJsonLd([
      { name: 'Home', path: '/browse' },
      {
        name: mediaType === 'movie' ? 'Movies' : asAnime ? 'Anime' : 'TV Shows',
        path: typePath,
      },
      { name: title, path: canonicalPath },
    ]),
  ];

  return (
    <>
      <SeoHead
        title={seoTitle}
        description={seoDescription}
        canonicalPath={canonicalPath}
        image={posterUrl(details.poster_path || details.backdrop_path)}
        type={mediaType === 'movie' ? 'video.movie' : 'video.tv_show'}
        jsonLd={jsonLd}
      />

      <article className="pb-12">
        {/* ── Cinematic hero ─────────────────────────────────────────────── */}
        <header className="relative isolate overflow-hidden">
          <div aria-hidden="true" className="absolute inset-0 -z-10">
            <img
              src={backdrop}
              alt=""
              className="h-full w-full scale-105 object-cover object-center opacity-65"
              fetchPriority="high"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#08090C] via-[#08090C]/80 to-[#08090C]/25" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#08090C] via-[#08090C]/40 to-[#08090C]/70" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_75%_25%,rgba(242,48,75,0.18),transparent_55%)]" />
            <div className="absolute inset-0 bg-grain opacity-40" />
          </div>

          <div className="shell relative flex min-h-[540px] flex-col justify-end pb-10 pt-6 sm:min-h-[600px] sm:pb-12 lg:min-h-[640px] lg:pb-14">
            {/* Breadcrumb */}
            <nav aria-label="Breadcrumb">
              <ol className="flex flex-wrap items-center gap-1 text-xs text-white/50 sm:text-[13px]">
                <li>
                  <Link to="/browse" className="transition-colors hover:text-white">
                    Home
                  </Link>
                </li>
                <ChevronRight className="h-3.5 w-3.5 text-white/25" aria-hidden="true" />
                <li>
                  <Link to={typePath} className="transition-colors hover:text-white">
                    {mediaType === 'movie' ? 'Movies' : asAnime ? 'Anime' : 'TV Shows'}
                  </Link>
                </li>
                <ChevronRight className="h-3.5 w-3.5 text-white/25" aria-hidden="true" />
                <li aria-current="page" className="line-clamp-1 text-white/80">
                  {title}
                </li>
              </ol>
            </nav>

            <div className="mt-7 flex flex-col gap-7 md:flex-row md:items-end lg:gap-10">
              {/* Poster */}
              {poster && (
                <div className="group relative hidden w-[190px] shrink-0 md:block lg:w-[224px]">
                  <div
                    aria-hidden="true"
                    className="absolute -inset-2 rounded-3xl bg-gradient-to-br from-cinema-red/35 via-transparent to-transparent opacity-70 blur-xl"
                  />
                  <div className="relative aspect-[2/3] overflow-hidden rounded-2xl border border-white/15 bg-[#12151C] shadow-[0_30px_70px_-24px_rgba(0,0,0,0.95)]">
                    <img
                      src={poster}
                      alt={`${title} poster`}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  </div>
                </div>
              )}

              {/* Title block */}
              <div className="min-w-0 max-w-3xl flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-cinema-red/35 bg-cinema-red/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#FF8C9A] backdrop-blur-md">
                    {mediaType === 'movie' ? <Film className="h-3 w-3" /> : <Tv className="h-3 w-3" />}
                    {typeLabel}
                  </span>
                  {status && (
                    <span className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/65 backdrop-blur-md">
                      {status}
                    </span>
                  )}
                </div>

                <h1 className="display-title mt-4 text-[clamp(2rem,5vw,4rem)] !leading-[1.02] text-white">
                  {title}
                  {year && (
                    <span className="ml-2 align-baseline font-sans text-[0.42em] font-medium tracking-normal text-white/45 sm:ml-3">
                      {year}
                    </span>
                  )}
                </h1>

                {tagline && (
                  <p className="mt-3 max-w-xl font-display text-sm italic text-white/60 sm:text-base">
                    “{tagline}”
                  </p>
                )}

                {/* Meta row */}
                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] text-white/65 sm:text-sm">
                  {rating > 0 && (
                    <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                      <Star className="h-4 w-4 fill-[#F5C451] text-[#F5C451]" />
                      {rating.toFixed(1)}
                      <span className="font-normal text-white/40">/ 10</span>
                      {voteCount && (
                        <span className="text-xs font-normal text-white/40">({voteCount} votes)</span>
                      )}
                    </span>
                  )}
                  {year && (
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-4 w-4 text-white/40" />
                      {year}
                    </span>
                  )}
                  {isSeries
                    ? seasonCount && (
                        <span className="inline-flex items-center gap-1.5">
                          <Layers className="h-4 w-4 text-white/40" />
                          {seasonCount} season{seasonCount === 1 ? '' : 's'}
                          {episodeCount ? ` · ${episodeCount} eps` : ''}
                        </span>
                      )
                    : runtime && (
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="h-4 w-4 text-white/40" />
                          {formatRuntime(runtime)}
                        </span>
                      )}
                  {languageName && (
                    <span className="inline-flex items-center gap-1.5">
                      <Languages className="h-4 w-4 text-white/40" />
                      {languageName}
                    </span>
                  )}
                </div>

                {/* Genres */}
                {genres.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {genres.map((g) => (
                      <Link
                        key={g.id}
                        to={
                          mediaType === 'movie'
                            ? `/discover?type=movie&genre=${g.id}`
                            : `/discover?type=tv&genre=${g.id}`
                        }
                        className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1 text-xs font-medium text-white/75 backdrop-blur-md transition-colors hover:border-white/30 hover:bg-white/[0.12] hover:text-white"
                      >
                        {g.name}
                      </Link>
                    ))}
                  </div>
                )}

                {/* Actions */}
                <div className="mt-6 flex flex-wrap items-center gap-2.5 sm:gap-3">
                  <button
                    type="button"
                    onClick={handlePlay}
                    className="btn-primary-cinema !h-12 !px-6 text-[15px] sm:!h-[52px] sm:!px-7"
                  >
                    <Play className="h-5 w-5 fill-current" />
                    Watch Now
                  </button>

                  {trailer && (
                    <button
                      type="button"
                      onClick={() => setIsTrailerOpen(true)}
                      className="btn-glass-cinema !h-12 !px-5 text-[15px] sm:!h-[52px] sm:!px-6"
                    >
                      <Film className="h-[18px] w-[18px]" />
                      Trailer
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => listItem && toggleMyList(listItem, mediaType)}
                    aria-pressed={inWatchlist}
                    className={`inline-flex h-12 items-center justify-center gap-2 rounded-full border px-5 text-[15px] font-semibold backdrop-blur-md transition-all duration-300 active:scale-[0.97] sm:h-[52px] sm:px-6 tv-focus-ring ${
                      inWatchlist
                        ? 'border-cinema-red/60 bg-cinema-red/15 text-white shadow-[0_0_30px_-12px_rgba(242,48,75,0.9)]'
                        : 'border-white/15 bg-white/[0.07] text-white/85 hover:border-white/30 hover:bg-white/[0.12] hover:text-white'
                    }`}
                  >
                    {inWatchlist ? (
                      <BookmarkCheck className="h-5 w-5 text-cinema-red" />
                    ) : (
                      <Bookmark className="h-5 w-5" />
                    )}
                    {inWatchlist ? 'In My List' : 'Add to My List'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* ── Main content ───────────────────────────────────────────────── */}
        <div className="shell mt-10 sm:mt-12">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-12">
            {/* Left column */}
            <div className="min-w-0 space-y-10">
              {/* Synopsis */}
              <section aria-label="Synopsis">
                <p className="eyebrow text-cinema-red">The story</p>
                <h2 className="section-heading mt-2">Synopsis</h2>
                <p className="mt-4 max-w-3xl text-[15px] leading-[1.8] text-white/70 sm:text-base">
                  {details.overview ||
                    `${title} is available to stream in HD on ${SITE_NAME}. Browse cast, episodes, and similar titles below.`}
                </p>
              </section>

              {/* Cast */}
              {cast.length > 0 && (
                <section aria-label="Cast">
                  <div className="mb-4 flex items-end justify-between gap-4">
                    <div>
                      <p className="eyebrow text-cinema-red">On screen</p>
                      <h2 className="section-heading mt-2 flex items-center gap-2.5">
                        <Users className="h-5 w-5 text-white/40" />
                        Top Cast
                      </h2>
                    </div>
                  </div>
                  <div className="scroll-container -mx-1 flex gap-3 overflow-x-auto px-1 pb-2 sm:gap-4">
                    {cast.map((person) => (
                      <div
                        key={`${person.id}-${person.character ?? ''}`}
                        className="group w-[122px] shrink-0 sm:w-[138px]"
                      >
                        <div className="relative aspect-[3/4] overflow-hidden rounded-2xl border border-white/[0.08] bg-[#12151C] shadow-[0_14px_34px_-18px_rgba(0,0,0,0.9)] transition-all duration-500 group-hover:-translate-y-1 group-hover:border-white/25">
                          <PersonAvatar name={person.name} path={person.profile_path} />
                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050608]/85 via-transparent to-transparent" />
                        </div>
                        <p className="mt-2.5 line-clamp-1 text-[13px] font-semibold text-white">
                          {person.name}
                        </p>
                        {person.character && (
                          <p className="mt-0.5 line-clamp-1 text-[11.5px] text-white/45">
                            {person.character}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Crew */}
              {crew.length > 0 && (
                <section aria-label="Crew">
                  <p className="eyebrow text-cinema-red">Behind the camera</p>
                  <h2 className="section-heading mt-2">Crew</h2>
                  <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {crew.map((member) => (
                      <div
                        key={member.key}
                        className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] px-3.5 py-3 transition-colors hover:border-white/15 hover:bg-white/[0.05]"
                      >
                        <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full border border-white/10 bg-[#171B23]">
                          <PersonAvatar name={member.name} path={member.profilePath} size="mini" />
                        </div>
                        <div className="min-w-0">
                          <p className="line-clamp-1 text-[13.5px] font-semibold text-white">
                            {member.name}
                          </p>
                          <p className="mt-0.5 line-clamp-1 text-[11.5px] uppercase tracking-[0.12em] text-white/45">
                            {member.role}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* About + FAQ (SEO copy preserved & refined) */}
              <section className="cinema-panel p-6 sm:p-8" aria-label={`About ${title}`}>
                <p className="eyebrow text-cinema-red">Good to know</p>
                <h2 className="section-heading mt-2">About {title}</h2>
                <p className="mt-4 text-[15px] leading-[1.8] text-white/65">
                  Watch <strong className="font-semibold text-white">{title}</strong>
                  {year ? ` (${year})` : ''} online for free in HD on {SITE_NAME}.{' '}
                  {mediaType === 'movie'
                    ? 'Stream this movie with fast playback, trailers, and a cinematic experience built for every screen.'
                    : 'Binge episodes with season lists, trailers, and Continue Watching that remembers where you left off.'}{' '}
                  Add it to your My List, explore{genresLabel ? ` more ${genresLabel}` : ' similar'}{' '}
                  titles below, or jump into filtered Discover results.
                </p>

                <div className="mt-7 border-t border-white/[0.07] pt-6">
                  <h3 className="font-display text-base font-bold text-white">FAQ</h3>
                  <dl className="mt-4 space-y-5">
                    <div>
                      <dt className="text-sm font-semibold text-white/90">
                        Can I watch {title} for free?
                      </dt>
                      <dd className="mt-1.5 text-sm leading-relaxed text-white/55">
                        Yes — {SITE_NAME} lets you stream {title} online without a subscription
                        fee.
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm font-semibold text-white/90">
                        What quality is available?
                      </dt>
                      <dd className="mt-1.5 text-sm leading-relaxed text-white/55">
                        Titles are streamed in HD where sources allow, with adaptive playback on
                        mobile and desktop.
                      </dd>
                    </div>
                  </dl>
                </div>
              </section>
            </div>

            {/* Right column: quick facts */}
            {quickFacts.length > 0 && (
              <aside className="lg:sticky lg:top-[calc(var(--nav-height)+1.5rem)] lg:self-start">
                <div className="cinema-panel p-5 sm:p-6">
                  <p className="eyebrow text-cinema-red">Details</p>
                  <h2 className="mt-2 font-display text-lg font-bold text-white">Quick facts</h2>
                  <dl className="mt-4 space-y-3.5">
                    {quickFacts.map((fact) => {
                      const Icon = fact.icon;
                      return (
                        <div
                          key={fact.label}
                          className="flex items-start justify-between gap-4 border-b border-white/[0.05] pb-3.5 last:border-b-0 last:pb-0"
                        >
                          <dt className="inline-flex items-center gap-2 text-[13px] text-white/50">
                            <Icon className="h-3.5 w-3.5 text-white/35" />
                            {fact.label}
                          </dt>
                          <dd className="text-right text-[13px] font-semibold text-white/90">
                            {fact.value}
                          </dd>
                        </div>
                      );
                    })}
                  </dl>

                  {productionCompanies.length > 0 && (
                    <div className="mt-5 border-t border-white/[0.07] pt-4">
                      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/40">
                        Production
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {productionCompanies.slice(0, 6).map((company) => (
                          <span
                            key={company.id}
                            className="rounded-lg border border-white/[0.08] bg-white/[0.035] px-2.5 py-1 text-xs font-medium text-white/65"
                          >
                            {company.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </aside>
            )}
          </div>
        </div>

        {/* ── Related collections ────────────────────────────────────────── */}
        {collectionTiles.length > 0 && (
          <section className="shell mt-12 sm:mt-14" aria-label="Related collections">
            <div className="mb-5 flex items-end justify-between gap-4">
              <div>
                <p className="eyebrow text-cinema-red">Keep exploring</p>
                <h2 className="section-heading mt-2">Related collections</h2>
              </div>
              <Link
                to="/discover"
                className="group inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-semibold text-white/60 transition-colors hover:text-white"
              >
                All collections
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-6">
              {collectionTiles.map((tile) => {
                const Icon = tile.icon;
                return (
                  <Link
                    key={tile.key}
                    to={tile.to}
                    className="group relative overflow-hidden rounded-2xl border border-white/[0.07] bg-[#101319] p-4 transition-all duration-500 hover:-translate-y-1 hover:border-cinema-red/40 hover:shadow-[0_20px_44px_-24px_rgba(242,48,75,0.55)]"
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full bg-cinema-red/20 opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
                    />
                    <div className="relative flex items-start justify-between">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-cinema-red transition-transform duration-500 group-hover:scale-110">
                        <Icon className="h-4 w-4" />
                      </span>
                      <ArrowRight className="h-4 w-4 -translate-x-1 text-white/25 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:text-white group-hover:opacity-100" />
                    </div>
                    <p className="relative mt-5 line-clamp-1 font-display text-sm font-bold text-white">
                      {tile.title}
                    </p>
                    <p className="relative mt-0.5 line-clamp-2 text-[11px] leading-snug text-white/45">
                      {tile.blurb}
                    </p>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* ── More like this ─────────────────────────────────────────────── */}
        {(similar.length > 0 || isSimilarLoading) && (
          <div className="mt-4">
            <MediaCarousel
              title="More Like This"
              eyebrow="Because you’re viewing this"
              items={similar}
              isLoading={isSimilarLoading}
              onPlay={handleSimilarPlay}
              onMoreInfo={handleMoreInfo}
            />
          </div>
        )}
      </article>

      {/* ── Modals ───────────────────────────────────────────────────────── */}
      {listItem && (
        <Suspense fallback={null}>
          <MediaModal
            isOpen={isModalOpen}
            onClose={() => {
              setIsModalOpen(false);
              if (searchParams.get('play') === '1') {
                navigate(canonicalPath, { replace: true });
              }
            }}
            item={listItem}
            mediaType={mediaType}
            onPlay={handlePlay}
            onMoreInfo={handleMoreInfo}
          />
        </Suspense>
      )}

      {similarItem && (
        <Suspense fallback={null}>
          <MediaModal
            isOpen={isSimilarModalOpen}
            onClose={() => {
              setIsSimilarModalOpen(false);
              setSimilarItem(null);
            }}
            item={similarItem}
            mediaType={similarMediaType}
            onPlay={handleSimilarPlay}
            onMoreInfo={handleMoreInfo}
          />
        </Suspense>
      )}

      {trailer && (
        <TrailerModal
          isOpen={isTrailerOpen}
          onClose={() => setIsTrailerOpen(false)}
          videoKey={trailer.key}
          title={title}
        />
      )}
    </>
  );
};

export default MediaDetailPage;
