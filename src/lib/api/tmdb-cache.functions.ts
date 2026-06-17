import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

// ============================================================================
// Server-side TMDB cache layer.
// All TMDB/OMDb calls flow through these server functions. We check Supabase
// first; on miss we fetch upstream, persist, and return. RLS allows public
// SELECT on the cache tables; writes use the service-role client.
// ============================================================================

const TMDB_KEY = "87f56df86185e5f758dbbceba2c174e5";
const OMDB_KEY = "c73d768a";
const TMDB = "https://api.themoviedb.org/3";
const IMG = "https://image.tmdb.org/t/p";

const LIST_TTL_MS = 12 * 60 * 60 * 1000;       // 12 hours
const SEARCH_TTL_MS = 6 * 60 * 60 * 1000;      // 6 hours
const DETAIL_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

// ---------- shared types (mirror movies-api.ts) ----------
export type LiveMovie = {
  id: number;
  slug: string;
  title: string;
  year: number;
  rating: number;
  poster: string;
  backdrop: string;
  releaseDate: string;
  overview: string;
  genres: string[];
};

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

type TMDBMovie = {
  id: number;
  title: string;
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
  tagline?: string;
};

const GENRE_NAME_TO_ID: Record<string, number> = {
  action: 28, adventure: 12, animation: 16, comedy: 35, crime: 80,
  documentary: 99, drama: 18, family: 10751, fantasy: 14, history: 36,
  horror: 27, music: 10402, mystery: 9648, romance: 10749, "sci-fi": 878,
  "science fiction": 878, thriller: 53, war: 10752, western: 37,
};
const GENRE_ID_TO_NAME: Record<number, string> = Object.fromEntries(
  Object.entries(GENRE_NAME_TO_ID).map(([k, v]) => [v, k.replace(/\b\w/g, (c) => c.toUpperCase())])
);

const tmdbImg = (path: string | null | undefined, size = "w500") =>
  path ? `${IMG}/${size}${path}` : "";

function slugify(text: string): string {
  return text.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-").replace(/-+/g, "-");
}
function movieSlug(title: string, releaseDate: string | undefined | null): string {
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

async function tmdbFetch<T>(path: string, params: Record<string, string | number> = {}): Promise<T> {
  const url = new URL(`${TMDB}${path}`);
  url.searchParams.set("api_key", TMDB_KEY);
  url.searchParams.set("language", "en-US");
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, String(v));
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`TMDB ${res.status}`);
  return res.json() as Promise<T>;
}

// ============================================================================
// LIST CACHE (trending / popular / upcoming / now_playing / top_rated / genre)
// ============================================================================
export const getCachedList = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) =>
    z.object({
      kind: z.enum(["trending", "popular", "upcoming", "now_playing", "top_rated", "genre"]),
      genre: z.string().optional(),
    }).parse(d)
  )
  .handler(async ({ data }): Promise<LiveMovie[]> => {
    const cacheKey = data.kind === "genre" ? `genre:${data.genre ?? ""}` : `list:${data.kind}`;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: cached } = await supabaseAdmin
      .from("tmdb_cache").select("payload, last_fetched")
      .eq("cache_key", cacheKey).maybeSingle();

    if (cached) {
      const age = Date.now() - new Date(cached.last_fetched).getTime();
      if (age < LIST_TTL_MS) {
        return (cached.payload as { items: LiveMovie[] }).items ?? [];
      }
    }

    let items: LiveMovie[] = [];
    try {
      if (data.kind === "genre") {
        const id = GENRE_NAME_TO_ID[(data.genre ?? "").toLowerCase()];
        if (id) {
          const r = await tmdbFetch<{ results: TMDBMovie[] }>("/discover/movie", {
            with_genres: id, sort_by: "popularity.desc",
          });
          items = r.results.map(adapt);
        }
      } else {
        const path = data.kind === "trending" ? "/trending/movie/week" : `/movie/${data.kind}`;
        const r = await tmdbFetch<{ results: TMDBMovie[] }>(path);
        items = r.results.map(adapt);
      }

      await supabaseAdmin.from("tmdb_cache").upsert({
        cache_key: cacheKey,
        kind: data.kind === "genre" ? "genre" : "list",
        payload: { items },
        last_fetched: new Date().toISOString(),
      });
    } catch (err) {
      console.error("[tmdb-cache] list fetch failed", data, err);
      if (cached) return (cached.payload as { items: LiveMovie[] }).items ?? [];
    }
    return items;
  });

// ============================================================================
// SEARCH CACHE
// ============================================================================
export const getCachedSearch = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => z.object({ query: z.string().min(1).max(120) }).parse(d))
  .handler(async ({ data }): Promise<LiveMovie[]> => {
    const q = data.query.trim().toLowerCase();
    if (q.length < 2) return [];
    const cacheKey = `search:${q}`;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: cached } = await supabaseAdmin
      .from("tmdb_cache").select("payload, last_fetched")
      .eq("cache_key", cacheKey).maybeSingle();
    if (cached) {
      const age = Date.now() - new Date(cached.last_fetched).getTime();
      if (age < SEARCH_TTL_MS) {
        return (cached.payload as { items: LiveMovie[] }).items ?? [];
      }
    }

    let items: LiveMovie[] = [];
    try {
      const r = await tmdbFetch<{ results: TMDBMovie[] }>("/search/movie", {
        query: q, include_adult: "false",
      });
      items = r.results.slice(0, 8).map(adapt);
      await supabaseAdmin.from("tmdb_cache").upsert({
        cache_key: cacheKey, kind: "search",
        payload: { items }, last_fetched: new Date().toISOString(),
      });
    } catch (err) {
      console.error("[tmdb-cache] search failed", q, err);
      if (cached) return (cached.payload as { items: LiveMovie[] }).items ?? [];
    }
    return items;
  });

// ============================================================================
// MOVIE DETAIL CACHE (by TMDB id or by slug)
// ============================================================================
async function fetchOmdb(imdbId: string) {
  try {
    const res = await fetch(`https://www.omdbapi.com/?i=${imdbId}&apikey=${OMDB_KEY}&plot=full`);
    if (!res.ok) return null;
    const data = await res.json() as {
      Response?: string; imdbRating?: string; Metascore?: string;
      Awards?: string; BoxOffice?: string; Rated?: string; Runtime?: string; Plot?: string;
    };
    if (data.Response === "False") return null;
    return data;
  } catch { return null; }
}

async function buildDetail(id: number): Promise<MovieDetail> {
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
    : (omdb?.Runtime ?? "—");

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
    runtime, director, cast,
    youtubeId: trailer?.key ?? "",
    imdbId: detail.imdb_id ?? null,
    imdbRating: omdb?.imdbRating,
    metascore: omdb?.Metascore,
    awards: omdb?.Awards,
    boxOffice: omdb?.Brockize ? undefined : omdb?.BoxOffice,
    rated: omdb?.Rated,
  };
}

async function saveDetail(detail: MovieDetail) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  await supabaseAdmin.from("movies_cache").upsert({
    tmdb_id: detail.id,
    slug: detail.slug,
    title: detail.title,
    payload: detail as unknown as Record<string, unknown>,
    last_fetched: new Date().toISOString(),
  });
}

export const getCachedMovieById = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => z.object({ id: z.union([z.string(), z.number()]) }).parse(d))
  .handler(async ({ data }): Promise<MovieDetail> => {
    const id = Number(data.id);
    if (!Number.isFinite(id)) throw new Error("Invalid id");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: cached } = await supabaseAdmin
      .from("movies_cache").select("payload, last_fetched")
      .eq("tmdb_id", id).maybeSingle();
    if (cached) {
      const age = Date.now() - new Date(cached.last_fetched).getTime();
      if (age < DETAIL_TTL_MS) return cached.payload as unknown as MovieDetail;
    }

    try {
      const detail = await buildDetail(id);
      await saveDetail(detail);
      return detail;
    } catch (err) {
      if (cached) return cached.payload as unknown as MovieDetail;
      throw err;
    }
  });

export const getCachedMovieBySlug = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => z.object({ slug: z.string().min(1).max(200) }).parse(d))
  .handler(async ({ data }): Promise<MovieDetail> => {
    const slug = data.slug.toLowerCase();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    // 1. Cache hit by slug
    const { data: cached } = await supabaseAdmin
      .from("movies_cache").select("tmdb_id, payload, last_fetched")
      .eq("slug", slug).maybeSingle();
    if (cached) {
      const age = Date.now() - new Date(cached.last_fetched).getTime();
      if (age < DETAIL_TTL_MS) return cached.payload as unknown as MovieDetail;
    }

    // 2. Resolve slug -> tmdb id via search
    const m = slug.match(/^(.+)-(\d{4})$/);
    const year = m ? m[2] : undefined;
    const titleQuery = (m ? m[1] : slug).replace(/-/g, " ");
    try {
      const search = await tmdbFetch<{ results: TMDBMovie[] }>("/search/movie", {
        query: titleQuery, include_adult: "false", ...(year ? { year } : {}),
      });
      const exact = search.results.find((r) => movieSlug(r.title, r.release_date) === slug);
      const hit = exact ?? search.results[0];
      if (!hit) {
        if (cached) return cached.payload as unknown as MovieDetail;
        throw new Error("Movie not found");
      }
      const detail = await buildDetail(hit.id);
      await saveDetail(detail);
      return detail;
    } catch (err) {
      if (cached) return cached.payload as unknown as MovieDetail;
      throw err;
    }
  });

// ============================================================================
// ADMIN: refresh / clear cache
// ============================================================================
export const refreshCache = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({ scope: z.enum(["lists", "search", "movies", "all"]) }).parse(d)
  )
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    let cleared = 0;
    if (data.scope === "lists" || data.scope === "all") {
      const { count } = await supabaseAdmin.from("tmdb_cache").delete({ count: "exact" })
        .in("kind", ["list", "genre"]);
      cleared += count ?? 0;
    }
    if (data.scope === "search" || data.scope === "all") {
      const { count } = await supabaseAdmin.from("tmdb_cache").delete({ count: "exact" })
        .eq("kind", "search");
      cleared += count ?? 0;
    }
    if (data.scope === "movies" || data.scope === "all") {
      const { count } = await supabaseAdmin.from("movies_cache").delete({ count: "exact" })
        .neq("tmdb_id", 0);
      cleared += count ?? 0;
    }
    return { cleared };
  });

export const cacheStats = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const [{ count: movies }, { count: lists }] = await Promise.all([
    supabaseAdmin.from("movies_cache").select("tmdb_id", { count: "exact", head: true }),
    supabaseAdmin.from("tmdb_cache").select("cache_key", { count: "exact", head: true }),
  ]);
  return { movies: movies ?? 0, lists: lists ?? 0 };
});
