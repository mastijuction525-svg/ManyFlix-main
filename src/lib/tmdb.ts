import axios from 'axios';
import { getRuntimeDeviceFlags } from './device-detection';

export const TMDB_API_KEY =
  (import.meta.env.VITE_TMDB_API_KEY as string | undefined)?.trim() ?? '';
const BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';

export const tmdbApi = axios.create({
  baseURL: BASE_URL,
  params: {
    api_key: TMDB_API_KEY,
  },
});

export const TMDB_IMAGE_URL = {
  w185: `${IMAGE_BASE_URL}/w185`,
  w300: `${IMAGE_BASE_URL}/w300`,
  w342: `${IMAGE_BASE_URL}/w342`,
  w500: `${IMAGE_BASE_URL}/w500`,
  w780: `${IMAGE_BASE_URL}/w780`,
  w1280: `${IMAGE_BASE_URL}/w1280`,
  original: `${IMAGE_BASE_URL}/original`,
};

// Get appropriate image size based on device type
export const getImageUrl = (size: 'w185' | 'w300' | 'w342' | 'w500' | 'w780' | 'w1280' | 'original' = 'w500') => {
  const { isTV, isMobile } = getRuntimeDeviceFlags();

  if (isTV) {
    return TMDB_IMAGE_URL.w342;
  }

  if (isMobile) {
    return TMDB_IMAGE_URL.w342;
  }

  return TMDB_IMAGE_URL[size];
};

export interface Movie {
  id: number;
  title: string;
  overview: string;
  poster_path: string;
  backdrop_path: string;
  release_date: string;
  vote_average: number;
  genre_ids: number[];
  adult: boolean;
  original_language: string;
  original_title: string;
  popularity: number;
  video: boolean;
  vote_count: number;
}

export interface TVShow {
  id: number;
  name: string;
  overview: string;
  poster_path: string;
  backdrop_path: string;
  first_air_date: string;
  vote_average: number;
  genre_ids: number[];
  origin_country: string[];
  original_language: string;
  original_name: string;
  popularity: number;
  vote_count: number;
}

export interface Genre {
  id: number;
  name: string;
}

export interface CastMember {
  id: number;
  name: string;
  character?: string;
  job?: string;
  profile_path: string | null;
  order?: number;
}

export interface Credits {
  cast?: CastMember[];
  crew?: CastMember[];
}

export interface MovieDetails extends Movie {
  genres: Genre[];
  runtime: number;
  status: string;
  tagline: string;
  budget: number;
  revenue: number;
  production_companies: Array<{
    id: number;
    name: string;
    logo_path: string;
  }>;
  credits?: Credits;
  videos?: {
    results: Array<{
      id: string;
      key: string;
      name: string;
      site: string;
      type: string;
    }>;
  };
}

export interface TVShowDetails extends TVShow {
  genres: Genre[];
  episode_run_time: number[];
  status: string;
  tagline: string;
  number_of_episodes: number;
  number_of_seasons: number;
  seasons: Array<{
    id: number;
    name: string;
    poster_path: string;
    season_number: number;
    episode_count: number;
  }>;
  credits?: Credits;
  created_by?: Array<{ id: number; name: string; profile_path?: string | null }>;
  videos?: {
    results: Array<{
      id: string;
      key: string;
      name: string;
      site: string;
      type: string;
    }>;
  };
}

// API functions
export const getTrending = async (mediaType: 'all' | 'movie' | 'tv' = 'all', timeWindow: 'day' | 'week' = 'week') => {
  const response = await tmdbApi.get(`/trending/${mediaType}/${timeWindow}`);
  return response.data;
};

export const getPopular = async (mediaType: 'movie' | 'tv') => {
  const response = await tmdbApi.get(`/${mediaType}/popular`);
  return response.data;
};

export const getTopRated = async (mediaType: 'movie' | 'tv') => {
  const response = await tmdbApi.get(`/${mediaType}/top_rated`);
  return response.data;
};

export const getUpcoming = async () => {
  const response = await tmdbApi.get('/movie/upcoming');
  return response.data;
};

export const getNowPlaying = async () => {
  const response = await tmdbApi.get('/movie/now_playing');
  return response.data;
};

export const getFranchiseCollectionMovies = async () => {
  try {
    const response = await tmdbApi.get('/discover/movie', {
      params: {
        with_keywords: '9715,180547',
        sort_by: 'popularity.desc',
        include_adult: false,
        page: 1,
        'vote_count.gte': 200,
      },
    });

    const results = (response.data.results ?? []).slice(0, 12);
    if (results.length >= 6) {
      return { ...response.data, results };
    }
  } catch (error) {
    console.error('Error fetching franchise collection movies:', error);
  }

  const fallback = await tmdbApi.get('/movie/popular', {
    params: {
      page: 1,
      language: 'en-US',
    },
  });

  return {
    ...fallback.data,
    results: (fallback.data.results ?? []).slice(0, 12),
  };
};

export const getGenres = async (mediaType: 'movie' | 'tv') => {
  const response = await tmdbApi.get(`/genre/${mediaType}/list`);
  return response.data;
};

export const getMoviesByGenre = async (genreId: number, page: number = 1) => {
  const response = await tmdbApi.get('/discover/movie', {
    params: {
      with_genres: genreId,
      page,
    },
  });
  return response.data;
};

export const getTVShowsByGenre = async (genreId: number, page: number = 1) => {
  const response = await tmdbApi.get('/discover/tv', {
    params: {
      with_genres: genreId,
      page,
    },
  });
  return response.data;
};

export const getMovieDetails = async (id: number): Promise<MovieDetails> => {
  const response = await tmdbApi.get(`/movie/${id}`, {
    params: {
      append_to_response: 'videos,credits',
    },
  });
  return response.data;
};

export const getTVShowDetails = async (id: number): Promise<TVShowDetails> => {
  const response = await tmdbApi.get(`/tv/${id}`, {
    params: {
      append_to_response: 'videos,credits',
    },
  });
  return response.data;
};

export const getRecommendations = async (mediaType: 'movie' | 'tv', id: number, page: number = 1) => {
  const response = await tmdbApi.get(`/${mediaType}/${id}/recommendations`, {
    params: {
      page,
    },
  });
  return response.data;
};

export const searchMovies = async (query: string, page: number = 1) => {
  const response = await tmdbApi.get('/search/movie', {
    params: {
      query,
      page,
    },
  });
  return response.data;
};

export const searchTVShows = async (query: string, page: number = 1) => {
  const response = await tmdbApi.get('/search/tv', {
    params: {
      query,
      page,
    },
  });
  return response.data;
};

export const searchMulti = async (query: string, page: number = 1) => {
  const response = await tmdbApi.get('/search/multi', {
    params: {
      query,
      page,
    },
  });
  return response.data;
};

/** Top 10 trending movies today (TMDB trending/movie/day). */
export const getNetflixMovies = async () => {
  const response = await tmdbApi.get('/trending/movie/day');
  const results = (response.data.results ?? []).slice(0, 10);
  return { ...response.data, results };
};

export const getUpcomingMoviesFiltered = async () => {
  const response = await tmdbApi.get('/movie/upcoming');
  const today = new Date();
  
  // Filter to only include movies with future release dates
  const filteredMovies = response.data.results.filter((movie: Movie) => {
    const releaseDate = new Date(movie.release_date);
    return releaseDate > today;
  });
  
  return {
    ...response.data,
    results: filteredMovies
  };
};

export const getTVShowSeasonDetails = async (tvId: number, seasonNumber: number): Promise<TVShowSeasonDetails> => {
  const response = await tmdbApi.get(`/tv/${tvId}/season/${seasonNumber}`);
  return response.data;
};

export interface TVShowSeasonDetails {
  _id: string;
  air_date: string;
  episodes: Episode[];
  name: string;
  overview: string;
  id: number;
  poster_path: string;
  season_number: number;
  vote_average: number;
}

export interface Episode {
  id: number;
  name: string;
  overview: string;
  vote_average: number;
  vote_count: number;
  air_date: string;
  episode_number: number;
  production_code: string;
  runtime: number;
  season_number: number;
  show_id: number;
  still_path: string;
}

/**
 * Fetch a mixed list of random movies and TV shows (up to `count`).
 * It fetches popular movies and TV shows, merges them and returns a random selection.
 */
/* ──────────────────────────────────────────────────────────────────────────
   Discover + region helpers (used by /discover, homepage Top 10 India)
   ────────────────────────────────────────────────────────────────────────── */

export type DiscoverMediaType = 'movie' | 'tv' | 'anime' | 'all';
export type DiscoverSort = 'popularity' | 'rating' | 'newest' | 'votes';

export interface DiscoverFilters {
  type: DiscoverMediaType;
  genreIds: number[];
  /** '2025' | '2020s' | '2010s' | '2000s' | '1990s' | '' */
  year: string;
  /** 0 = any rating */
  minRating: number;
  /** ISO 639-1 code, '' = any */
  language: string;
  sort: DiscoverSort;
  page: number;
}

export interface DiscoverPageResult {
  page: number;
  results: (Movie | TVShow)[];
  total_pages: number;
  total_results: number;
}

const SORT_MAP: Record<DiscoverSort, string> = {
  popularity: 'popularity.desc',
  rating: 'vote_average.desc',
  newest: 'primary_release_date.desc',
  votes: 'vote_count.desc',
};

const mapYearParams = (year: string, mediaType: 'movie' | 'tv') => {
  if (!year) return {};
  const decade = year.match(/^(\d{4})s$/);
  if (decade) {
    const start = Number(decade[1]);
    const end = start + 9;
    const from = mediaType === 'movie' ? 'primary_release_date.gte' : 'first_air_date.gte';
    const to = mediaType === 'movie' ? 'primary_release_date.lte' : 'first_air_date.lte';
    return { [from]: `${start}-01-01`, [to]: `${end}-12-31` };
  }
  if (mediaType === 'movie') return { primary_release_year: year };
  return { first_air_date_year: year };
};

const buildDiscoverParams = (
  filters: Omit<DiscoverFilters, 'page'>,
  targetType: 'movie' | 'tv',
  page: number
) => {
  const params: Record<string, string | number | boolean> = {
    page,
    include_adult: false,
    sort_by: SORT_MAP[filters.sort],
    'vote_count.gte': filters.sort === 'rating' || filters.minRating > 0 ? 200 : 30,
    ...mapYearParams(filters.year, targetType),
  };

  const genreIds = [...filters.genreIds];
  if (filters.type === 'anime' && targetType === 'tv' && !genreIds.includes(16)) {
    genreIds.push(16);
  }
  if (genreIds.length) params.with_genres = genreIds.join(',');

  if (filters.minRating > 0) params['vote_average.gte'] = filters.minRating;

  const language = filters.type === 'anime' ? filters.language || 'ja' : filters.language;
  if (language) params.with_original_language = language;

  if (targetType === 'tv' && filters.sort === 'newest') {
    params.sort_by = 'first_air_date.desc';
  }

  return params;
};

export const discoverMedia = async (
  filters: Omit<DiscoverFilters, 'page'> & { page?: number }
): Promise<DiscoverPageResult> => {
  const page = filters.page ?? 1;
  const fetchMovie = async (): Promise<DiscoverPageResult> => {
    const { data } = await tmdbApi.get('/discover/movie', {
      params: buildDiscoverParams(filters, 'movie', page),
    });
    return {
      page: data.page ?? page,
      results: data.results ?? [],
      total_pages: data.total_pages ?? 1,
      total_results: data.total_results ?? 0,
    };
  };
  const fetchTV = async (): Promise<DiscoverPageResult> => {
    const { data } = await tmdbApi.get('/discover/tv', {
      params: buildDiscoverParams(filters, 'tv', page),
    });
    return {
      page: data.page ?? page,
      results: (data.results ?? []).map((show: TVShow) => ({ ...show, media_type: 'tv' as const })),
      total_pages: data.total_pages ?? 1,
      total_results: data.total_results ?? 0,
    };
  };

  if (filters.type === 'movie') return fetchMovie();
  if (filters.type === 'tv' || filters.type === 'anime') return fetchTV();

  const [movies, tv] = await Promise.all([fetchMovie(), fetchTV()]);
  const merged: (Movie | TVShow)[] = [];
  const max = Math.max(movies.results.length, tv.results.length);
  for (let i = 0; i < max; i += 1) {
    if (movies.results[i]) merged.push({ ...(movies.results[i] as Movie), media_type: 'movie' } as Movie);
    if (tv.results[i]) merged.push(tv.results[i]);
  }
  return {
    page,
    results: merged,
    total_pages: Math.max(movies.total_pages, tv.total_pages),
    total_results: movies.total_results + tv.total_results,
  };
};

/** Top 10 titles trending in India today (popular Indian movies + series). */
export const getTop10InIndia = async (): Promise<(Movie | TVShow)[]> => {
  const [moviesResp, tvResp] = await Promise.all([
    tmdbApi.get('/discover/movie', {
      params: {
        region: 'IN',
        sort_by: 'popularity.desc',
        include_adult: false,
        'vote_count.gte': 20,
        page: 1,
      },
    }),
    tmdbApi.get('/discover/tv', {
      params: {
        with_origin_country: 'IN',
        sort_by: 'popularity.desc',
        include_adult: false,
        'vote_count.gte': 5,
        page: 1,
      },
    }),
  ]);

  const movies: (Movie | TVShow)[] = (moviesResp.data.results ?? []).map((m: Movie) => ({
    ...m,
    media_type: 'movie' as const,
  }));
  const shows: (Movie | TVShow)[] = (tvResp.data.results ?? []).map((t: TVShow) => ({
    ...t,
    media_type: 'tv' as const,
  }));

  const merged: (Movie | TVShow)[] = [];
  const max = Math.max(movies.length, shows.length);
  for (let i = 0; i < max && merged.length < 10; i += 1) {
    if (movies[i]) merged.push(movies[i]);
    if (shows[i] && merged.length < 10) merged.push(shows[i]);
  }
  return merged.slice(0, 10);
};

export const getRandomItems = async (count: number = 6) => {
  try {
    const [moviesResp, tvResp] = await Promise.all([
      tmdbApi.get('/movie/popular', { params: { page: 1 } }),
      tmdbApi.get('/tv/popular', { params: { page: 1 } }),
    ]);

    const movies = (moviesResp.data.results ?? []).map((m: any) => ({
      id: m.id,
      media_type: 'movie' as const,
      title: m.title,
      poster_path: m.poster_path,
      overview: m.overview,
    }));

    const tv = (tvResp.data.results ?? []).map((t: any) => ({
      id: t.id,
      media_type: 'tv' as const,
      title: t.name,
      poster_path: t.poster_path,
      overview: t.overview,
    }));

    const combined = [...movies, ...tv].filter((it) => it.poster_path != null);

    // Shuffle
    for (let i = combined.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [combined[i], combined[j]] = [combined[j], combined[i]];
    }

    return combined.slice(0, count);
  } catch (error) {
    console.error('Error fetching random TMDB items', error);
    return [];
  }
};