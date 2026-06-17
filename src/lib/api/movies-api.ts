import { queryOptions } from "@tanstack/react-query";

// Public keys — TMDB & OMDb. Safe for browser usage with their CORS policies.
const TMDB_KEY = "87f56df86185e5f758dbbceba2c174e5";
const OMDB_KEY = "c73d768a";
const TMDB = "https://api.themoviedb.org/3";
const IMG = "https://image.tmdb.org/t/p";

export const tmdbImg = (path: string | null | undefined, size: "w200" | "w300" | "w500" | "w780" | "w1280" | "original" = "w500") =>
  path ? `${IMG}/${size}${path}` : "";

export type TMDBMovie = {
  id: number;
  title: string;
  original_title?: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  vote_count: number;
  genre_ids?: number[];
  genres?: { id: number; name: string }[];
  runtime?: number;
  imdb_id?: string | null;
};

export type LiveMovie = {
  id: number;
  slug: string; // for routing — uses tmdb id
  title: string;
  year: number;
  rating: number;
  poster: string;
  backdrop: string;
  releaseDate: string;
  overview: string;
  genres: string[];
};

export const GENRE_NAME_TO_ID: Record<string, number> = {
  action: 28,
  adventure: 12,
  animation: 16,
  comedy: 35,
  crime: 80,
  documentary: 99,
  drama: 18,
  family: 10751,
  fantasy: 14,
  history: 36,
  horror: 27,
  music: 10402,
  mystery: 9648,
  romance: 10749,
  "sci-fi": 878,
  "science fiction": 878,
  thriller: 53,
  war: 10752,
  western: 37,
};

export const GENRE_ID_TO_NAME: Record<number, string> = Object.fromEntries(
  Object.entries(GENRE_NAME_TO_ID).map(([k, v]) => [v, k.replace(/\b\w/g, (c) => c.toUpperCase())])
);

async function tmdbFetch<T>(path: string, params: Record<string, string | number> = {}): Promise<T> {
  const url = new URL(`${TMDB}${path}`);
  url.searchParams.set("api_key", TMDB_KEY);
  url.searchParams.set("language", "en-US");
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, String(v));
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`TMDB ${res.status}`);
  return res.json();
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function movieSlug(title: string, releaseDate: string | undefined | null): string {
  const year = releaseDate ? new Date(releaseDate).getFullYear() : "";
  const base = slugify(title);
  return year ? `${base}-${year}` : base;
}

function adapt(m: TMDBMovie): LiveMovie {
  return {
    id: m.id,
    slug: movieSlug(m.title, m.release_date),
    title: m.title,
    year: m.release_date ? new Date(m.release_date).getFullYear() : 0,
    rating: Math.round(m.vote_average * 10) / 10,
    poster: tmdbImg(m.poster_path, "w500"),
    backdrop: tmdbImg(m.backdrop_path, "w1280"),
    releaseDate: m.release_date,
    overview: m.overview,
    genres: (m.genre_ids ?? []).map((id) => GENRE_ID_TO_NAME[id]).filter(Boolean),
  };
}

// All upstream TMDB / OMDb traffic now flows through Supabase-backed
// server functions in tmdb-cache.functions.ts. The query options below stay
// the same shape so route loaders / components don't need to change.
import {
  getCachedList,
  getCachedSearch,
  getCachedMovieById,
  getCachedMovieBySlug,
} from "./tmdb-cache.functions";

export const trendingQuery = () =>
  queryOptions({
    queryKey: ["tmdb", "trending"],
    queryFn: () => getCachedList({ data: { kind: "trending" } }) as Promise<LiveMovie[]>,
    staleTime: 60 * 60 * 1000,
  });

export const popularQuery = () =>
  queryOptions({
    queryKey: ["tmdb", "popular"],
    queryFn: () => getCachedList({ data: { kind: "popular" } }) as Promise<LiveMovie[]>,
    staleTime: 60 * 60 * 1000,
  });

export const upcomingQuery = () =>
  queryOptions({
    queryKey: ["tmdb", "upcoming"],
    queryFn: () => getCachedList({ data: { kind: "upcoming" } }) as Promise<LiveMovie[]>,
    staleTime: 60 * 60 * 1000,
  });

export const nowPlayingQuery = () =>
  queryOptions({
    queryKey: ["tmdb", "now_playing"],
    queryFn: () => getCachedList({ data: { kind: "now_playing" } }) as Promise<LiveMovie[]>,
    staleTime: 60 * 60 * 1000,
  });

export const topRatedQuery = () =>
  queryOptions({
    queryKey: ["tmdb", "top_rated"],
    queryFn: () => getCachedList({ data: { kind: "top_rated" } }) as Promise<LiveMovie[]>,
    staleTime: 60 * 60 * 1000,
  });

export const byGenreQuery = (genreSlug: string) =>
  queryOptions({
    queryKey: ["tmdb", "genre", genreSlug],
    queryFn: () => getCachedList({ data: { kind: "genre", genre: genreSlug } }) as Promise<LiveMovie[]>,
    staleTime: 60 * 60 * 1000,
  });

// Detail merging TMDB + OMDb
export type MovieDetail = LiveMovie & {
  tagline?: string;
  runtime: string;
  director: string;
  cast: string[];
  genreList: string[];
  youtubeId: string;
  imdbId: string | null;
  imdbRating?: string;
  metascore?: string;
  awards?: string;
  boxOffice?: string;
  rated?: string;
};

export const movieDetailQuery = (id: string | number) =>
  queryOptions({
    queryKey: ["tmdb", "detail", String(id)],
    queryFn: () => getCachedMovieById({ data: { id } }) as Promise<MovieDetail>,
    staleTime: 6 * 60 * 60 * 1000,
  });

export const WATCH_ONLINE_URL = "https://omg10.com/4/9121137";

export const searchMoviesQuery = (query: string) =>
  queryOptions({
    queryKey: ["tmdb", "search", query],
    queryFn: async () => {
      if (!query || query.trim().length < 2) return [] as LiveMovie[];
      return (await getCachedSearch({ data: { query: query.trim() } })) as LiveMovie[];
    },
    staleTime: 5 * 60 * 1000,
  });

export const movieBySlugQuery = (slug: string) =>
  queryOptions({
    queryKey: ["tmdb", "by-slug", slug],
    queryFn: () => getCachedMovieBySlug({ data: { slug } }) as Promise<MovieDetail>,
    staleTime: 6 * 60 * 60 * 1000,
  });

