import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { adapt, tmdbFetch, tmdbImg, type LiveMovie, type TMDBMovie } from "./tmdb-cache.server";

// Streaming discovery: TMDB watch-provider powered listings + per-title providers.
// Everything is cached in the existing `tmdb_cache` table.

const TTL_MS = 6 * 60 * 60 * 1000; // 6h — provider catalogues change slowly

export type SeriesItem = {
  id: number;
  name: string;
  year: number;
  rating: number;
  poster: string;
  overview: string;
  firstAirDate: string;
};

export type ProviderOffer = { providerId: number; name: string; logo: string };
export type WatchProviders = {
  region: string;
  link: string | null;
  flatrate: ProviderOffer[];
  rent: ProviderOffer[];
  buy: ProviderOffer[];
};

async function cacheGet<T>(key: string, ttl = TTL_MS): Promise<T | null> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data } = await supabaseAdmin
    .from("tmdb_cache").select("payload, last_fetched").eq("cache_key", key).maybeSingle();
  if (!data) return null;
  if (Date.now() - new Date(data.last_fetched).getTime() > ttl) return null;
  return data.payload as unknown as T;
}

async function cacheSet(key: string, kind: string, payload: unknown) {
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await supabaseAdmin.from("tmdb_cache").upsert({
      cache_key: key, kind,
      payload: payload as unknown as never,
      last_fetched: new Date().toISOString(),
    });
  } catch (err) {
    console.error("[streaming] cache write failed", key, err);
  }
}

const SORTS = {
  popular: "popularity.desc",
  new: "primary_release_date.desc",
  top_rated: "vote_average.desc",
  upcoming: "primary_release_date.asc",
} as const;

export const getStreamingMovies = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) =>
    z.object({
      providerId: z.number().int().positive(),
      region: z.string().length(2).default("US"),
      kind: z.enum(["popular", "new", "top_rated", "upcoming"]).default("popular"),
      genreId: z.number().int().positive().optional(),
      language: z.string().max(5).optional(),
      originCountry: z.string().length(2).optional(),
      year: z.string().regex(/^\d{4}$/).optional(),
      page: z.number().int().min(1).max(20).default(1),
    }).parse(d)
  )
  .handler(async ({ data }): Promise<{ items: LiveMovie[]; page: number; totalPages: number }> => {
    const today = new Date().toISOString().slice(0, 10);
    const key = [
      "sp", data.providerId, data.region, data.kind, data.genreId ?? "", data.language ?? "",
      data.originCountry ?? "", data.year ?? "", `p${data.page}`,
      data.kind === "new" || data.kind === "upcoming" ? today : "",
    ].join(":");

    const cached = await cacheGet<{ items: LiveMovie[]; page: number; totalPages: number }>(key);
    if (cached) return cached;

    const params: Record<string, string | number> = {
      with_watch_providers: data.providerId,
      watch_region: data.region,
      sort_by: SORTS[data.kind],
      include_adult: "false",
      page: data.page,
      "vote_count.gte": data.kind === "top_rated" ? 200 : 0,
    };
    if (data.genreId) params.with_genres = data.genreId;
    if (data.language) params.with_original_language = data.language;
    if (data.originCountry) params.with_origin_country = data.originCountry;
    if (data.year) params.primary_release_year = data.year;
    if (data.kind === "new") params["primary_release_date.lte"] = today;
    if (data.kind === "upcoming") params["primary_release_date.gte"] = today;

    try {
      const r = await tmdbFetch<{ results: TMDBMovie[]; page: number; total_pages: number }>(
        "/discover/movie", params
      );
      const payload = {
        items: r.results.filter((m) => m.poster_path).map(adapt),
        page: r.page,
        totalPages: Math.min(r.total_pages ?? 1, 20),
      };
      await cacheSet(key, "streaming", payload);
      return payload;
    } catch (err) {
      console.error("[streaming] discover failed", data, err);
      return { items: [], page: data.page, totalPages: 1 };
    }
  });

export const getStreamingSeries = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) =>
    z.object({
      providerId: z.number().int().positive().optional(),
      region: z.string().length(2).default("US"),
      kind: z.enum(["popular", "new", "top_rated"]).default("popular"),
      genreId: z.number().int().positive().optional(),
      page: z.number().int().min(1).max(20).default(1),
    }).parse(d)
  )
  .handler(async ({ data }): Promise<{ items: SeriesItem[]; page: number; totalPages: number }> => {
    const day = new Date().toISOString().slice(0, 10);
    const key = ["stv", data.providerId ?? "all", data.region, data.kind, data.genreId ?? "", `p${data.page}`, data.kind === "new" ? day : ""].join(":");
    const cached = await cacheGet<{ items: SeriesItem[]; page: number; totalPages: number }>(key);
    if (cached) return cached;

    const sort = data.kind === "new" ? "first_air_date.desc" : data.kind === "top_rated" ? "vote_average.desc" : "popularity.desc";
    const params: Record<string, string | number> = {
      sort_by: sort,
      include_adult: "false",
      page: data.page,
      watch_region: data.region,
      "vote_count.gte": data.kind === "top_rated" ? 150 : 0,
    };
    if (data.providerId) params.with_watch_providers = data.providerId;
    if (data.genreId) params.with_genres = data.genreId;
    if (data.kind === "new") params["first_air_date.lte"] = day;

    try {
      const r = await tmdbFetch<{
        results: { id: number; name: string; first_air_date?: string; vote_average: number; poster_path: string | null; overview: string }[];
        page: number; total_pages: number;
      }>("/discover/tv", params);
      const payload = {
        items: r.results.filter((s) => s.poster_path).map((s) => ({
          id: s.id,
          name: s.name,
          year: s.first_air_date ? new Date(s.first_air_date).getFullYear() : 0,
          rating: Math.round(s.vote_average * 10) / 10,
          poster: tmdbImg(s.poster_path, "w500"),
          overview: s.overview ?? "",
          firstAirDate: s.first_air_date ?? "",
        })),
        page: r.page,
        totalPages: Math.min(r.total_pages ?? 1, 20),
      };
      await cacheSet(key, "streaming_tv", payload);
      return payload;
    } catch (err) {
      console.error("[streaming] tv discover failed", data, err);
      return { items: [], page: data.page, totalPages: 1 };
    }
  });

export const getWatchProviders = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) =>
    z.object({ tmdbId: z.number().int().positive(), region: z.string().length(2).default("US") }).parse(d)
  )
  .handler(async ({ data }): Promise<WatchProviders> => {
    const key = `wp:${data.tmdbId}:${data.region}`;
    const cached = await cacheGet<WatchProviders>(key, 24 * 60 * 60 * 1000);
    if (cached) return cached;

    const empty: WatchProviders = { region: data.region, link: null, flatrate: [], rent: [], buy: [] };
    try {
      const r = await tmdbFetch<{
        results: Record<string, {
          link?: string;
          flatrate?: { provider_id: number; provider_name: string; logo_path: string }[];
          rent?: { provider_id: number; provider_name: string; logo_path: string }[];
          buy?: { provider_id: number; provider_name: string; logo_path: string }[];
        }>;
      }>(`/movie/${data.tmdbId}/watch/providers`);
      const region = r.results?.[data.region];
      const map = (list?: { provider_id: number; provider_name: string; logo_path: string }[]) =>
        (list ?? []).map((p) => ({ providerId: p.provider_id, name: p.provider_name, logo: tmdbImg(p.logo_path, "w92") }));
      const payload: WatchProviders = {
        region: data.region,
        link: region?.link ?? null,
        flatrate: map(region?.flatrate),
        rent: map(region?.rent),
        buy: map(region?.buy),
      };
      await cacheSet(key, "watch_providers", payload);
      return payload;
    } catch (err) {
      console.error("[streaming] providers failed", data, err);
      return empty;
    }
  });
