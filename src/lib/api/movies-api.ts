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

async function list(path: string, page = 1): Promise<LiveMovie[]> {
  const data = await tmdbFetch<{ results: TMDBMovie[] }>(path, { page });
  return data.results.map(adapt);
}

export const trendingQuery = () =>
  queryOptions({
    queryKey: ["tmdb", "trending"],
    queryFn: () => list("/trending/movie/week"),
    staleTime: 60 * 60 * 1000,
  });

export const popularQuery = () =>
  queryOptions({
    queryKey: ["tmdb", "popular"],
    queryFn: () => list("/movie/popular"),
    staleTime: 60 * 60 * 1000,
  });

export const upcomingQuery = () =>
  queryOptions({
    queryKey: ["tmdb", "upcoming"],
    queryFn: () => list("/movie/upcoming"),
    staleTime: 60 * 60 * 1000,
  });

export const nowPlayingQuery = () =>
  queryOptions({
    queryKey: ["tmdb", "now_playing"],
    queryFn: () => list("/movie/now_playing"),
    staleTime: 60 * 60 * 1000,
  });

export const topRatedQuery = () =>
  queryOptions({
    queryKey: ["tmdb", "top_rated"],
    queryFn: () => list("/movie/top_rated"),
    staleTime: 60 * 60 * 1000,
  });

export const byGenreQuery = (genreSlug: string) =>
  queryOptions({
    queryKey: ["tmdb", "genre", genreSlug],
    queryFn: async () => {
      const id = GENRE_NAME_TO_ID[genreSlug.toLowerCase()];
      if (!id) return [] as LiveMovie[];
      const data = await tmdbFetch<{ results: TMDBMovie[] }>("/discover/movie", {
        with_genres: id,
        sort_by: "popularity.desc",
      });
      return data.results.map(adapt);
    },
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

async function fetchOmdb(imdbId: string) {
  try {
    const res = await fetch(`https://www.omdbapi.com/?i=${imdbId}&apikey=${OMDB_KEY}&plot=full`);
    if (!res.ok) return null;
    const data = await res.json();
    if (data.Response === "False") return null;
    return data as {
      imdbRating?: string;
      Metascore?: string;
      Awards?: string;
      BoxOffice?: string;
      Rated?: string;
      Runtime?: string;
      Plot?: string;
    };
  } catch {
    return null;
  }
}

async function fetchMovieDetail(id: string | number): Promise<MovieDetail> {
  const [detail, credits, videos] = await Promise.all([
    tmdbFetch<TMDBMovie & { tagline?: string }>(`/movie/${id}`),
    tmdbFetch<{ cast: { name: string; order: number }[]; crew: { name: string; job: string }[] }>(`/movie/${id}/credits`),
    tmdbFetch<{ results: { key: string; site: string; type: string; official?: boolean }[] }>(`/movie/${id}/videos`),
  ]);

  const trailer =
    videos.results.find((v) => v.site === "YouTube" && v.type === "Trailer" && v.official) ||
    videos.results.find((v) => v.site === "YouTube" && v.type === "Trailer") ||
    videos.results.find((v) => v.site === "YouTube");

  const director = credits.crew.find((c) => c.job === "Director")?.name ?? "—";
  const cast = credits.cast.slice(0, 8).map((c) => c.name);

  const omdb = detail.imdb_id ? await fetchOmdb(detail.imdb_id) : null;

  const runtimeMins = detail.runtime ?? 0;
  const runtime = runtimeMins
    ? `${Math.floor(runtimeMins / 60)}h ${runtimeMins % 60}m`
    : omdb?.Runtime ?? "—";

  return {
    id: detail.id,
    slug: movieSlug(detail.title, detail.release_date),
    title: detail.title,
    year: detail.release_date ? new Date(detail.release_date).getFullYear() : 0,
    rating: omdb?.imdbRating ? parseFloat(omdb.imdbRating) : Math.round(detail.vote_average * 10) / 10,
    poster: tmdbImg(detail.poster_path, "w500"),
    backdrop: tmdbImg(detail.backdrop_path, "w1280"),
    releaseDate: detail.release_date,
    overview: omdb?.Plot || detail.overview,
    genres: detail.genres?.map((g) => g.name) ?? [],
    genreList: detail.genres?.map((g) => g.name) ?? [],
    tagline: detail.tagline,
    runtime,
    director,
    cast,
    youtubeId: trailer?.key ?? "",
    imdbId: detail.imdb_id ?? null,
    imdbRating: omdb?.imdbRating,
    metascore: omdb?.Metascore,
    awards: omdb?.Awards,
    boxOffice: omdb?.BoxOffice,
    rated: omdb?.Rated,
  };
}

export const movieDetailQuery = (id: string | number) =>
  queryOptions({
    queryKey: ["tmdb", "detail", String(id)],
    queryFn: () => fetchMovieDetail(id),
    staleTime: 6 * 60 * 60 * 1000,
  });

export const WATCH_ONLINE_URL = "https://omg10.com/4/9121137";

// ============= Search =============
export const searchMoviesQuery = (query: string) =>
  queryOptions({
    queryKey: ["tmdb", "search", query],
    queryFn: async () => {
      if (!query || query.trim().length < 2) return [] as LiveMovie[];
      const data = await tmdbFetch<{ results: TMDBMovie[] }>("/search/movie", {
        query: query.trim(),
        include_adult: "false",
      });
      return data.results.slice(0, 8).map(adapt);
    },
    staleTime: 5 * 60 * 1000,
  });

// ============= Slug → Detail =============
// Resolves /movie/:slug (e.g. "dune-part-two-2024") to a TMDB id, then fetches full detail.
export const movieBySlugQuery = (slug: string) =>
  queryOptions({
    queryKey: ["tmdb", "by-slug", slug],
    queryFn: async (): Promise<MovieDetail> => {
      const m = slug.match(/^(.+)-(\d{4})$/);
      const year = m ? m[2] : undefined;
      const titleQuery = (m ? m[1] : slug).replace(/-/g, " ");
      const search = await tmdbFetch<{ results: TMDBMovie[] }>("/search/movie", {
        query: titleQuery,
        include_adult: "false",
        ...(year ? { year } : {}),
      });
      const exact = search.results.find((r) => movieSlug(r.title, r.release_date) === slug);
      const hit = exact ?? search.results[0];
      if (!hit) throw new Error("Movie not found");
      return fetchMovieDetail(hit.id);
    },
    staleTime: 6 * 60 * 60 * 1000,
  });


// ============= Person (Actor / Director) =============
export type PersonDetail = {
  id: number;
  name: string;
  slug: string;
  biography: string;
  birthday: string | null;
  deathday: string | null;
  placeOfBirth: string | null;
  knownFor: string;
  profile: string;
  imdbId: string | null;
  filmography: { id: number; title: string; year: number; poster: string; slug: string; job?: string; character?: string; voteAverage: number }[];
};

export function personSlug(name: string) {
  return slugify(name);
}

async function fetchPersonByName(slug: string, role: "actor" | "director"): Promise<PersonDetail> {
  const search = await tmdbFetch<{ results: { id: number; name: string; known_for_department?: string; popularity: number }[] }>(
    "/search/person",
    { query: slug.replace(/-/g, " "), include_adult: "false" },
  );
  const wanted = role === "director" ? "Directing" : "Acting";
  const sorted = [...search.results].sort((a, b) => {
    const am = a.known_for_department === wanted ? 1 : 0;
    const bm = b.known_for_department === wanted ? 1 : 0;
    if (am !== bm) return bm - am;
    return (b.popularity ?? 0) - (a.popularity ?? 0);
  });
  const exact = sorted.find((p) => personSlug(p.name) === slug);
  const hit = exact ?? sorted[0];
  if (!hit) throw new Error("Person not found");
  const [detail, credits] = await Promise.all([
    tmdbFetch<{
      id: number; name: string; biography: string; birthday: string | null; deathday: string | null;
      place_of_birth: string | null; known_for_department: string; profile_path: string | null; imdb_id: string | null;
    }>(`/person/${hit.id}`),
    tmdbFetch<{
      cast: { id: number; title?: string; release_date?: string; poster_path: string | null; character?: string; vote_average: number }[];
      crew: { id: number; title?: string; release_date?: string; poster_path: string | null; job: string; vote_average: number }[];
    }>(`/person/${hit.id}/movie_credits`),
  ]);
  const list = role === "director"
    ? credits.crew.filter((c) => c.job === "Director")
    : credits.cast;
  const seen = new Set<number>();
  const filmography = list
    .filter((m) => m.title && !seen.has(m.id) && (seen.add(m.id), true))
    .sort((a, b) => (new Date(b.release_date || 0).getTime()) - (new Date(a.release_date || 0).getTime()))
    .slice(0, 24)
    .map((m) => ({
      id: m.id,
      title: m.title!,
      year: m.release_date ? new Date(m.release_date).getFullYear() : 0,
      poster: tmdbImg(m.poster_path, "w300"),
      slug: movieSlug(m.title!, m.release_date),
      job: (m as { job?: string }).job,
      character: (m as { character?: string }).character,
      voteAverage: m.vote_average ?? 0,
    }));
  return {
    id: detail.id,
    name: detail.name,
    slug: personSlug(detail.name),
    biography: detail.biography || "",
    birthday: detail.birthday,
    deathday: detail.deathday,
    placeOfBirth: detail.place_of_birth,
    knownFor: detail.known_for_department || (role === "director" ? "Directing" : "Acting"),
    profile: tmdbImg(detail.profile_path, "w500"),
    imdbId: detail.imdb_id,
    filmography,
  };
}

export const personBySlugQuery = (slug: string, role: "actor" | "director") =>
  queryOptions({
    queryKey: ["tmdb", "person", role, slug],
    queryFn: () => fetchPersonByName(slug, role),
    staleTime: 24 * 60 * 60 * 1000,
  });

// ============= Multi-search (movies + people) =============
export type MultiSearchResult =
  | { kind: "movie"; id: number; title: string; year: number; poster: string; slug: string; rating: number; genres: string[] }
  | { kind: "person"; id: number; name: string; slug: string; profile: string; role: "actor" | "director"; knownFor: string };

export const multiSearchQuery = (query: string) =>
  queryOptions({
    queryKey: ["tmdb", "multi-search", query],
    queryFn: async (): Promise<MultiSearchResult[]> => {
      if (!query || query.trim().length < 2) return [];
      const data = await tmdbFetch<{
        results: Array<{
          media_type: "movie" | "person" | "tv";
          id: number;
          title?: string; release_date?: string; poster_path?: string | null; vote_average?: number; genre_ids?: number[];
          name?: string; profile_path?: string | null; known_for_department?: string;
        }>;
      }>("/search/multi", { query: query.trim(), include_adult: "false" });
      const out: MultiSearchResult[] = [];
      for (const r of data.results.slice(0, 16)) {
        if (r.media_type === "movie" && r.title) {
          out.push({
            kind: "movie",
            id: r.id,
            title: r.title,
            year: r.release_date ? new Date(r.release_date).getFullYear() : 0,
            poster: tmdbImg(r.poster_path, "w200"),
            slug: movieSlug(r.title, r.release_date),
            rating: Math.round((r.vote_average ?? 0) * 10) / 10,
            genres: (r.genre_ids ?? []).map((id) => GENRE_ID_TO_NAME[id]).filter(Boolean),
          });
        } else if (r.media_type === "person" && r.name) {
          const role: "actor" | "director" = r.known_for_department === "Directing" ? "director" : "actor";
          out.push({
            kind: "person",
            id: r.id,
            name: r.name,
            slug: personSlug(r.name),
            profile: tmdbImg(r.profile_path, "w200"),
            role,
            knownFor: r.known_for_department || "Acting",
          });
        }
      }
      return out;
    },
    staleTime: 5 * 60 * 1000,
  });
