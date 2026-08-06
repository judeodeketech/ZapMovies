import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  GENRE_NAME_TO_ID,
  adapt,
  buildDetail,
  buildPerson,
  movieSlug,
  personIdFromSlug,
  tmdbFetch,
  type LiveMovie,
  type MovieDetail,
  type PersonDetail,
  type TMDBMovie,
} from "./tmdb-cache.server";

// All TMDB/OMDb traffic flows through these server functions.
// Supabase tables `movies_cache` and `tmdb_cache` back the cache.

const LIST_TTL_MS = 12 * 60 * 60 * 1000;        // 12h
const SEARCH_TTL_MS = 6 * 60 * 60 * 1000;       // 6h
const DETAIL_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30d

export const getCachedList = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) =>
    z.object({
      kind: z.enum(["trending", "trending_day", "popular", "upcoming", "now_playing", "top_rated", "this_week", "genre"]),
      genre: z.string().optional(),
      lang: z.string().max(10).optional(),
    }).parse(d)
  )
  .handler(async ({ data }): Promise<LiveMovie[]> => {
    // Vary cache key by day for daily-refresh sections, by week for weekly ones
    const today = new Date();
    const dayKey = today.toISOString().slice(0, 10);
    const weekStart = new Date(today);
    weekStart.setUTCDate(today.getUTCDate() - today.getUTCDay()); // Sunday
    const weekKey = weekStart.toISOString().slice(0, 10);

    let cacheKey: string;
    if (data.kind === "genre") cacheKey = `genre:${data.genre ?? ""}`;
    else if (data.kind === "trending" || data.kind === "trending_day") cacheKey = `list:${data.kind}:${dayKey}`;
    else if (data.kind === "this_week") cacheKey = `list:this_week:${weekKey}`;
    else if (data.kind === "now_playing") cacheKey = `list:now_playing:${dayKey}`;
    else if (data.kind === "upcoming") cacheKey = `list:upcoming:${dayKey}`;
    else cacheKey = `list:${data.kind}`;
    const lang = data.lang && data.lang !== "en-US" ? data.lang : null;
    if (lang) cacheKey = `${cacheKey}:${lang}`;
    const langParam: Record<string, string> = lang ? { language: lang } : {};

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: cached } = await supabaseAdmin
      .from("tmdb_cache").select("payload, last_fetched")
      .eq("cache_key", cacheKey).maybeSingle();
    if (cached) {
      const age = Date.now() - new Date(cached.last_fetched).getTime();
      if (age < LIST_TTL_MS) return ((cached.payload as { items?: LiveMovie[] }).items) ?? [];
    }

    let items: LiveMovie[] = [];
    try {
      if (data.kind === "genre") {
        const id = GENRE_NAME_TO_ID[(data.genre ?? "").toLowerCase()];
        if (id) {
          const r = await tmdbFetch<{ results: TMDBMovie[] }>("/discover/movie", {
            with_genres: id, sort_by: "popularity.desc", ...langParam,
          });
          items = r.results.map(adapt);
        }
      } else if (data.kind === "this_week") {
        // Calculate current calendar week (Sunday–Saturday, UTC)
        const start = new Date(weekStart);
        const end = new Date(start);
        end.setUTCDate(start.getUTCDate() + 6);
        const gte = start.toISOString().slice(0, 10);
        const lte = end.toISOString().slice(0, 10);
        const r = await tmdbFetch<{ results: TMDBMovie[] }>("/discover/movie", {
          "primary_release_date.gte": gte,
          "primary_release_date.lte": lte,
          sort_by: "popularity.desc",
          include_adult: "false",
          with_release_type: "2|3",
          ...langParam,
        });
        items = r.results.filter((m) => m.release_date >= gte && m.release_date <= lte).map(adapt);
      } else if (data.kind === "upcoming") {
        // Pull several pages so "Coming Soon" is a deep, indexable list rather
        // than the ~20 rows a single TMDB page returns.
        const pages = [1, 2, 3, 4, 5];
        const results = await Promise.all(
          pages.map((page) =>
            tmdbFetch<{ results: TMDBMovie[] }>(`/movie/upcoming`, { page, ...langParam })
              .catch(() => ({ results: [] as TMDBMovie[] })),
          ),
        );
        // Discover fills in wide-release titles TMDB's /upcoming endpoint misses.
        const horizon = new Date();
        horizon.setUTCMonth(horizon.getUTCMonth() + 8);
        const discover = await Promise.all(
          [1, 2, 3].map((page) =>
            tmdbFetch<{ results: TMDBMovie[] }>("/discover/movie", {
              "primary_release_date.gte": dayKey,
              "primary_release_date.lte": horizon.toISOString().slice(0, 10),
              sort_by: "popularity.desc",
              include_adult: "false",
              with_release_type: "2|3",
              page,
              ...langParam,
            }).catch(() => ({ results: [] as TMDBMovie[] })),
          ),
        );
        const seen = new Set<number>();
        items = [...results, ...discover]
          .flatMap((r) => r.results)
          .filter((m) => {
            if (!m.release_date || m.release_date <= dayKey) return false;
            if (seen.has(m.id)) return false;
            seen.add(m.id);
            return true;
          })
          .sort((a, b) => a.release_date.localeCompare(b.release_date))
          .map(adapt);
      } else if (data.kind === "trending" || data.kind === "trending_day") {
        const window = data.kind === "trending_day" ? "day" : "week";
        const r = await tmdbFetch<{ results: TMDBMovie[] }>(`/trending/movie/${window}`, langParam);
        items = r.results.map(adapt);
      } else {
        const r = await tmdbFetch<{ results: TMDBMovie[] }>(`/movie/${data.kind}`, langParam);
        items = r.results.map(adapt);
      }
      await supabaseAdmin.from("tmdb_cache").upsert({
        cache_key: cacheKey,
        kind: data.kind === "genre" ? "genre" : "list",
        payload: { items } as unknown as never,
        last_fetched: new Date().toISOString(),
      });
    } catch (err) {
      console.error("[tmdb-cache] list fetch failed", data, err);
      if (cached) return ((cached.payload as { items?: LiveMovie[] }).items) ?? [];
    }
    return items;
  });

// Paginated discover-by-genre for infinite scroll on category pages
export const getCachedDiscoverByGenre = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) =>
    z.object({
      genre: z.string().min(1).max(50),
      page: z.number().int().min(1).max(50).default(1),
    }).parse(d)
  )
  .handler(async ({ data }): Promise<{ items: LiveMovie[]; page: number; totalPages: number }> => {
    const genre = data.genre.toLowerCase();
    const isKDrama = genre === "k-drama" || genre === "kdrama" || genre === "korean";
    const id = GENRE_NAME_TO_ID[genre];
    if (!id && !isKDrama) return { items: [], page: data.page, totalPages: 1 };
    // K-Drama refreshes hourly so new Korean releases and trailers appear fast.
    const ttl = isKDrama ? 60 * 60 * 1000 : LIST_TTL_MS;
    const hourKey = new Date().toISOString().slice(0, 13);
    const cacheKey = isKDrama
      ? `discover:k-drama:${hourKey}:p${data.page}`
      : `discover:${genre}:p${data.page}`;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: cached } = await supabaseAdmin
      .from("tmdb_cache").select("payload, last_fetched")
      .eq("cache_key", cacheKey).maybeSingle();
    if (cached) {
      const age = Date.now() - new Date(cached.last_fetched).getTime();
      if (age < ttl) return cached.payload as unknown as { items: LiveMovie[]; page: number; totalPages: number };
    }

    try {
      const r = await tmdbFetch<{ results: TMDBMovie[]; page: number; total_pages: number }>(
        "/discover/movie",
        isKDrama
          ? {
              with_original_language: "ko",
              sort_by: "primary_release_date.desc",
              "primary_release_date.lte": new Date().toISOString().slice(0, 10),
              "vote_count.gte": 5,
              page: data.page,
              include_adult: "false",
            }
          : { with_genres: id, sort_by: "popularity.desc", page: data.page, include_adult: "false" },
      );
      const payload = {
        items: r.results.map(adapt),
        page: r.page,
        totalPages: Math.min(r.total_pages, 50),
      };
      await supabaseAdmin.from("tmdb_cache").upsert({
        cache_key: cacheKey, kind: "discover",
        payload: payload as unknown as never,
        last_fetched: new Date().toISOString(),
      });
      return payload;
    } catch (err) {
      console.error("[tmdb-cache] discover failed", data, err);
      if (cached) return cached.payload as unknown as { items: LiveMovie[]; page: number; totalPages: number };
      return { items: [], page: data.page, totalPages: 1 };
    }
  });

export const getCachedSearch = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => z.object({ query: z.string().min(1).max(120), lang: z.string().max(10).optional() }).parse(d))
  .handler(async ({ data }): Promise<LiveMovie[]> => {
    const q = data.query.trim().toLowerCase();
    if (q.length < 2) return [];
    const searchLang = data.lang && data.lang !== "en-US" ? data.lang : null;
    const cacheKey = searchLang ? `search:${q}:${searchLang}` : `search:${q}`;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: cached } = await supabaseAdmin
      .from("tmdb_cache").select("payload, last_fetched")
      .eq("cache_key", cacheKey).maybeSingle();
    if (cached) {
      const age = Date.now() - new Date(cached.last_fetched).getTime();
      if (age < SEARCH_TTL_MS) return ((cached.payload as { items?: LiveMovie[] }).items) ?? [];
    }

    let items: LiveMovie[] = [];
    try {
      const r = await tmdbFetch<{ results: TMDBMovie[] }>("/search/movie", {
        query: q, include_adult: "false", ...(searchLang ? { language: searchLang } : {}),
      });
      items = r.results.slice(0, 8).map(adapt);
      await supabaseAdmin.from("tmdb_cache").upsert({
        cache_key: cacheKey, kind: "search",
        payload: { items } as unknown as never,
        last_fetched: new Date().toISOString(),
      });
    } catch (err) {
      console.error("[tmdb-cache] search failed", q, err);
      if (cached) return ((cached.payload as { items?: LiveMovie[] }).items) ?? [];
    }
    return items;
  });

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
      const payload = cached.payload as unknown as MovieDetail;
      const complete = Array.isArray(payload?.castDetailed) && payload.castDetailed.length > 0;
      if (age < DETAIL_TTL_MS && complete) return payload;
    }

    try {
      const detail = await buildDetail(id);
      await supabaseAdmin.from("movies_cache").upsert({
        tmdb_id: detail.id,
        slug: detail.slug,
        title: detail.title,
        payload: detail as unknown as never,
        last_fetched: new Date().toISOString(),
      });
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

    const { data: cached } = await supabaseAdmin
      .from("movies_cache").select("payload, last_fetched")
      .eq("slug", slug).maybeSingle();
    if (cached) {
      const age = Date.now() - new Date(cached.last_fetched).getTime();
      const payload = cached.payload as unknown as MovieDetail;
      const complete = Array.isArray(payload?.castDetailed) && payload.castDetailed.length > 0;
      if (age < DETAIL_TTL_MS && complete) return payload;
    }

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
      await supabaseAdmin.from("movies_cache").upsert({
        tmdb_id: detail.id,
        slug: detail.slug,
        title: detail.title,
        payload: detail as unknown as never,
        last_fetched: new Date().toISOString(),
      });
      return detail;
    } catch (err) {
      if (cached) return cached.payload as unknown as MovieDetail;
      throw err;
    }
  });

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

// PERSON (actor / director) — cached in tmdb_cache under key `person:<id>`
export const getCachedPerson = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => z.object({ slug: z.string().min(1).max(200) }).parse(d))
  .handler(async ({ data }): Promise<PersonDetail> => {
    const id = personIdFromSlug(data.slug);
    if (!id) throw new Error("Invalid person slug");
    const cacheKey = `person:${id}`;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: cached } = await supabaseAdmin
      .from("tmdb_cache").select("payload, last_fetched")
      .eq("cache_key", cacheKey).maybeSingle();
    if (cached) {
      const age = Date.now() - new Date(cached.last_fetched).getTime();
      if (age < DETAIL_TTL_MS) return cached.payload as unknown as PersonDetail;
    }
    try {
      const person = await buildPerson(id);
      await supabaseAdmin.from("tmdb_cache").upsert({
        cache_key: cacheKey, kind: "person",
        payload: person as unknown as never,
        last_fetched: new Date().toISOString(),
      });
      return person;
    } catch (err) {
      if (cached) return cached.payload as unknown as PersonDetail;
      throw err;
    }
  });

// RELEASE CALENDAR — movies grouped by month for a given year
export const getReleaseCalendar = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) =>
    z.object({
      year: z.number().int().min(1900).max(2100),
      country: z.string().max(2).optional(),
    }).parse(d)
  )
  .handler(async ({ data }): Promise<{ month: number; movies: LiveMovie[] }[]> => {
    const { getCalendarCached } = await import("./tmdb-cache.server");
    return getCalendarCached(data.year, data.country || undefined);
  });

// MOVIE RECOMMENDER — filtered discovery incl. a hidden-gems mode
export const getRecommendations = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) =>
    z.object({
      genres: z.array(z.string().max(40)).max(6).default([]),
      yearFrom: z.number().int().min(1900).max(2100).default(1990),
      yearTo: z.number().int().min(1900).max(2100).default(2026),
      minRating: z.number().min(0).max(10).default(0),
      country: z.string().max(2).default(""),
      language: z.string().max(5).default(""),
      maxRuntime: z.number().int().min(0).max(400).default(0),
      hiddenGems: z.boolean().default(false),
      sort: z.string().max(40).default("vote_average.desc"),
      page: z.number().int().min(1).max(500).default(1),
    }).parse(d)
  )
  .handler(async ({ data }): Promise<{ movies: LiveMovie[]; totalPages: number }> => {
    const { getRecommendationsCached } = await import("./tmdb-cache.server");
    return getRecommendationsCached(data);
  });


