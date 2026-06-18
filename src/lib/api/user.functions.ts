import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const movieRefSchema = z.object({
  tmdb_id: z.number().int().positive(),
  movie_slug: z.string().min(1).max(200),
  title: z.string().min(1).max(300),
  poster_path: z.string().max(500).nullable().optional(),
  release_date: z.string().max(50).nullable().optional(),
  rating: z.number().nullable().optional(),
});

// ---------- Reviews (public read) ----------

export const getMovieReviews = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) =>
    z.object({ tmdb_id: z.number().int().positive(), page: z.number().int().min(1).max(50).default(1) }).parse(d)
  )
  .handler(async ({ data }) => {
    const { createClient } = await import("@supabase/supabase-js");
    const sb = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, {
      auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    });
    const pageSize = 10;
    const from = (data.page - 1) * pageSize;
    const to = from + pageSize - 1;

    const [{ data: rows, count }, summary] = await Promise.all([
      sb.from("reviews")
        .select("id, user_id, rating, body, created_at, updated_at", { count: "exact" })
        .eq("tmdb_id", data.tmdb_id)
        .order("created_at", { ascending: false })
        .range(from, to),
      sb.from("reviews").select("rating").eq("tmdb_id", data.tmdb_id),
    ]);

    const ratings = summary.data?.map((r) => r.rating) ?? [];
    const avg = ratings.length ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0;

    // Fetch profile display names in a second query
    const userIds = Array.from(new Set((rows ?? []).map((r) => r.user_id)));
    const profilesRes = userIds.length
      ? await sb.from("profiles").select("id, display_name, avatar_url").in("id", userIds)
      : { data: [] as Array<{ id: string; display_name: string | null; avatar_url: string | null }> };
    const profMap = new Map((profilesRes.data ?? []).map((p) => [p.id, p]));

    return {
      reviews: (rows ?? []).map((r) => ({
        ...r,
        display_name: profMap.get(r.user_id)?.display_name ?? "Anonymous",
        avatar_url: profMap.get(r.user_id)?.avatar_url ?? null,
      })),
      total: count ?? 0,
      average: Math.round(avg * 10) / 10,
      count: ratings.length,
    };
  });

export const upsertReview = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    movieRefSchema.extend({
      rating: z.number().int().min(1).max(10),
      body: z.string().max(4000).nullable().optional(),
    }).parse(d)
  )
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("reviews").upsert({
      user_id: context.userId,
      tmdb_id: data.tmdb_id,
      movie_slug: data.movie_slug,
      movie_title: data.title,
      poster_path: data.poster_path ?? null,
      rating: data.rating,
      body: data.body ?? null,
    }, { onConflict: "user_id,tmdb_id" });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const deleteReview = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ tmdb_id: z.number().int().positive() }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("reviews")
      .delete().eq("user_id", context.userId).eq("tmdb_id", data.tmdb_id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const getMyReview = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ tmdb_id: z.number().int().positive() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: row } = await context.supabase.from("reviews")
      .select("rating, body").eq("user_id", context.userId).eq("tmdb_id", data.tmdb_id).maybeSingle();
    return row ?? null;
  });

// ---------- Watchlist ----------

export const getWatchlist = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase.from("watchlist")
      .select("*").eq("user_id", context.userId).order("added_at", { ascending: false });
    return data ?? [];
  });

export const addToWatchlist = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => movieRefSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("watchlist").upsert({
      user_id: context.userId,
      tmdb_id: data.tmdb_id,
      movie_slug: data.movie_slug,
      title: data.title,
      poster_path: data.poster_path ?? null,
      release_date: data.release_date ?? null,
      rating: data.rating ?? null,
    }, { onConflict: "user_id,tmdb_id" });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const removeFromWatchlist = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ tmdb_id: z.number().int().positive() }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("watchlist")
      .delete().eq("user_id", context.userId).eq("tmdb_id", data.tmdb_id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const isInWatchlist = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ tmdb_id: z.number().int().positive() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: row } = await context.supabase.from("watchlist")
      .select("id").eq("user_id", context.userId).eq("tmdb_id", data.tmdb_id).maybeSingle();
    return { inList: !!row };
  });

// ---------- Recently viewed ----------

export const recordRecentlyViewed = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => movieRefSchema.parse(d))
  .handler(async ({ data, context }) => {
    await context.supabase.from("recently_viewed").upsert({
      user_id: context.userId,
      tmdb_id: data.tmdb_id,
      movie_slug: data.movie_slug,
      title: data.title,
      poster_path: data.poster_path ?? null,
      release_date: data.release_date ?? null,
      rating: data.rating ?? null,
      viewed_at: new Date().toISOString(),
    }, { onConflict: "user_id,tmdb_id" });
    return { ok: true };
  });

export const getRecentlyViewed = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase.from("recently_viewed")
      .select("*").eq("user_id", context.userId)
      .order("viewed_at", { ascending: false }).limit(48);
    return data ?? [];
  });

export const getMyReviewsList = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase.from("reviews")
      .select("*").eq("user_id", context.userId).order("created_at", { ascending: false });
    return data ?? [];
  });

// ---------- Profile ----------

export const getMyProfile = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase.from("profiles")
      .select("id, email, display_name, avatar_url").eq("id", context.userId).maybeSingle();
    return data;
  });

export const updateMyProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({
      display_name: z.string().trim().min(1).max(80),
      avatar_url: z.string().trim().max(500).nullable().optional(),
    }).parse(d)
  )
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("profiles").update({
      display_name: data.display_name,
      avatar_url: data.avatar_url ?? null,
    }).eq("id", context.userId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
