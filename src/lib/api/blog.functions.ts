import { createServerFn } from "@tanstack/react-start";
import { queryOptions } from "@tanstack/react-query";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  BLOG_POST_SELECT,
  assertBlogAdmin,
  publicSupabase,
  shapePost,
  slugifyBlog,
  stripHtml,
  type AdminBlogPost,
  type BlogAuthor,
  type BlogCategory,
  type BlogPostDetail,
  type BlogPostSummary,
  type BlogTag,
  type RawPost,
} from "./blog.server";

export type { AdminBlogPost, BlogAuthor, BlogCategory, BlogPostDetail, BlogPostSummary, BlogTag };

// ---------- Public reads ----------

export const listPublishedPosts = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) =>
    z.object({
      page: z.number().int().min(1).max(50).default(1),
      pageSize: z.number().int().min(1).max(50).default(12),
      category: z.string().optional(),
      tag: z.string().optional(),
      author: z.string().optional(),
      q: z.string().max(200).optional(),
    }).parse(d ?? {})
  )
  .handler(async ({ data }) => {
    const sb = publicSupabase();
    const from = (data.page - 1) * data.pageSize;
    const to = from + data.pageSize - 1;

    let query = sb.from("blog_posts")
      .select(BLOG_POST_SELECT, { count: "exact" })
      .eq("status", "published")
      .lte("published_at", new Date().toISOString())
      .order("published_at", { ascending: false })
      .range(from, to);

    if (data.category) {
      const { data: cat } = await sb.from("blog_categories").select("id").eq("slug", data.category).maybeSingle();
      if (cat) query = query.eq("category_id", cat.id);
      else return { posts: [], total: 0 };
    }
    if (data.author) {
      const { data: a } = await sb.from("blog_authors").select("id").eq("slug", data.author).maybeSingle();
      if (a) query = query.eq("author_id", a.id);
      else return { posts: [], total: 0 };
    }
    if (data.q) {
      const q = data.q.replace(/[%_]/g, "");
      query = query.or(`title.ilike.%${q}%,excerpt.ilike.%${q}%`);
    }

    const { data: rows, count, error } = await query;
    if (error) throw new Error(error.message);
    let posts = (rows ?? []).map((r) => shapePost(r as unknown as RawPost)) as BlogPostSummary[];

    if (data.tag) {
      posts = posts.filter((p) => p.tags.some((t) => t.slug === data.tag));
    }

    return { posts, total: count ?? posts.length };
  });

export const getPublishedPostBySlug = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => z.object({ slug: z.string().min(1).max(300) }).parse(d))
  .handler(async ({ data }): Promise<{ post: BlogPostDetail | null; redirectTo: string | null }> => {
    const sb = publicSupabase();
    const { data: row, error } = await sb.from("blog_posts")
      .select(BLOG_POST_SELECT)
      .eq("slug", data.slug)
      .eq("status", "published")
      .lte("published_at", new Date().toISOString())
      .maybeSingle();
    if (error) throw new Error(error.message);

    if (row) return { post: shapePost(row as unknown as RawPost), redirectTo: null };

    const { data: redir } = await sb.from("blog_slug_redirects")
      .select("post_id, blog_posts!inner(slug)")
      .eq("old_slug", data.slug)
      .maybeSingle();
    if (redir) {
      const target = (redir as unknown as { blog_posts: { slug: string } }).blog_posts?.slug;
      if (target) return { post: null, redirectTo: target };
    }
    return { post: null, redirectTo: null };
  });

export const listCategories = createServerFn({ method: "GET" }).handler(async () => {
  const sb = publicSupabase();
  const { data } = await sb.from("blog_categories").select("*").order("name");
  return (data ?? []) as BlogCategory[];
});

export const listTags = createServerFn({ method: "GET" }).handler(async () => {
  const sb = publicSupabase();
  const { data } = await sb.from("blog_tags").select("*").order("name");
  return (data ?? []) as BlogTag[];
});

export const getAuthorBySlug = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => z.object({ slug: z.string().min(1).max(200) }).parse(d))
  .handler(async ({ data }) => {
    const sb = publicSupabase();
    const { data: row } = await sb.from("blog_authors").select("*").eq("slug", data.slug).maybeSingle();
    return (row as BlogAuthor | null);
  });

export const getCategoryBySlug = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => z.object({ slug: z.string().min(1).max(200) }).parse(d))
  .handler(async ({ data }) => {
    const sb = publicSupabase();
    const { data: row } = await sb.from("blog_categories").select("*").eq("slug", data.slug).maybeSingle();
    return (row as BlogCategory | null);
  });

export const getTagBySlug = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => z.object({ slug: z.string().min(1).max(200) }).parse(d))
  .handler(async ({ data }) => {
    const sb = publicSupabase();
    const { data: row } = await sb.from("blog_tags").select("*").eq("slug", data.slug).maybeSingle();
    return (row as BlogTag | null);
  });

export const getRelatedPosts = createServerFn({ method: "GET" })
  .inputValidator((d: unknown) => z.object({ postId: z.string().uuid(), categoryId: z.string().uuid().nullable().optional() }).parse(d))
  .handler(async ({ data }) => {
    const sb = publicSupabase();
    let q = sb.from("blog_posts")
      .select("id, slug, title, excerpt, featured_image_url, published_at, reading_time_minutes")
      .eq("status", "published").lte("published_at", new Date().toISOString())
      .neq("id", data.postId).order("published_at", { ascending: false }).limit(3);
    if (data.categoryId) q = q.eq("category_id", data.categoryId);
    const { data: rows } = await q;
    return rows ?? [];
  });

export const trackPostView = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ postId: z.string().uuid() }).parse(d))
  .handler(async ({ data }) => {
    const sb = publicSupabase();
    await sb.from("blog_post_views").insert({ post_id: data.postId });
    return { ok: true };
  });

// ---------- Query wrappers ----------

export const blogListQuery = (params: {
  page?: number; pageSize?: number; category?: string; tag?: string; author?: string; q?: string;
}) =>
  queryOptions({
    queryKey: ["blog", "list", params],
    queryFn: () => listPublishedPosts({ data: params }),
    staleTime: 60 * 1000,
  });

export const blogPostQuery = (slug: string) =>
  queryOptions({
    queryKey: ["blog", "post", slug],
    queryFn: () => getPublishedPostBySlug({ data: { slug } }),
    staleTime: 5 * 60 * 1000,
  });

export const blogCategoriesQuery = () =>
  queryOptions({
    queryKey: ["blog", "categories"],
    queryFn: () => listCategories(),
    staleTime: 10 * 60 * 1000,
  });

export const blogTagsQuery = () =>
  queryOptions({
    queryKey: ["blog", "tags"],
    queryFn: () => listTags(),
    staleTime: 10 * 60 * 1000,
  });

// ---------- Admin helpers ----------

// ---------- Admin server functions ----------

const upsertSchema = z.object({
  id: z.string().uuid().optional(),
  slug: z.string().min(1).max(200).optional(),
  title: z.string().min(1).max(300),
  subtitle: z.string().max(500).nullable().optional(),
  excerpt: z.string().max(1000).nullable().optional(),
  content_html: z.string().max(500_000),
  content_json: z.unknown(),
  featured_image_url: z.string().max(2000).nullable().optional(),
  featured_image_alt: z.string().max(500).nullable().optional(),
  seo_title: z.string().max(300).nullable().optional(),
  seo_description: z.string().max(500).nullable().optional(),
  canonical_url: z.string().max(500).nullable().optional(),
  category_id: z.string().uuid().nullable().optional(),
  tag_ids: z.array(z.string().uuid()).max(30).optional(),
  status: z.enum(["draft", "scheduled", "published"]).default("draft"),
  scheduled_for: z.string().datetime().nullable().optional(),
});

export const upsertBlogPost = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => upsertSchema.parse(d))
  .handler(async ({ data, context }) => {
    await assertBlogAdmin(context);
    // Minimal sanitization: strip <script> and inline event handlers. Admin-only surface.
    const clean = data.content_html
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
      .replace(/\son\w+\s*=\s*"[^"]*"/gi, "")
      .replace(/\son\w+\s*=\s*'[^']*'/gi, "")
      .replace(/javascript:/gi, "");

    const text = stripHtml(clean);
    const wordCount = text ? text.split(/\s+/).length : 0;
    const readingTime = Math.max(1, Math.round(wordCount / 220));

    // Ensure blog_authors row exists for this user
    const { data: existingAuthor } = await context.supabase
      .from("blog_authors").select("id").eq("id", context.userId).maybeSingle();
    if (!existingAuthor) {
      const { data: prof } = await context.supabase
        .from("profiles").select("display_name, avatar_url").eq("id", context.userId).maybeSingle();
      const name = prof?.display_name || "Editor";
      await context.supabase.from("blog_authors").insert({
        id: context.userId,
        slug: slugifyBlog(`${name}-${context.userId.slice(0, 6)}`),
        display_name: name,
        avatar_url: prof?.avatar_url ?? null,
      });
    }

    let slug = data.slug ? slugifyBlog(data.slug) : slugifyBlog(data.title);
    if (!slug) slug = `post-${Date.now()}`;

    const publishedAt =
      data.status === "published" ? new Date().toISOString() :
      data.status === "scheduled" ? null : null;

    const row = {
      slug,
      title: data.title,
      subtitle: data.subtitle ?? null,
      excerpt: data.excerpt ?? text.slice(0, 200),
      content_html: clean,
      content_json: (data.content_json ?? {}) as never,
      featured_image_url: data.featured_image_url ?? null,
      featured_image_alt: data.featured_image_alt ?? null,
      seo_title: data.seo_title ?? null,
      seo_description: data.seo_description ?? null,
      canonical_url: data.canonical_url ?? null,
      category_id: data.category_id ?? null,
      status: data.status,
      published_at: publishedAt,
      scheduled_for: data.status === "scheduled" ? data.scheduled_for ?? null : null,
      author_id: context.userId,
      reading_time_minutes: readingTime,
      word_count: wordCount,
    };

    let postId = data.id;
    let previousSlug: string | null = null;

    if (postId) {
      const { data: prev } = await context.supabase
        .from("blog_posts").select("slug, published_at").eq("id", postId).maybeSingle();
      previousSlug = prev?.slug ?? null;
      // Preserve original published_at if already published
      if (prev?.published_at && data.status === "published") row.published_at = prev.published_at;

      // Save revision
      await context.supabase.from("blog_post_revisions").insert({
        post_id: postId,
        content_json: (data.content_json ?? {}) as never,
        title: data.title,
        created_by: context.userId,
      });

      const { error } = await context.supabase.from("blog_posts").update(row).eq("id", postId);
      if (error) throw new Error(error.message);

      if (previousSlug && previousSlug !== slug) {
        await context.supabase.from("blog_slug_redirects").upsert({ old_slug: previousSlug, post_id: postId });
      }
    } else {
      const { data: inserted, error } = await context.supabase
        .from("blog_posts").insert(row).select("id").single();
      if (error) throw new Error(error.message);
      postId = inserted.id;
    }

    // Sync tags
    if (data.tag_ids) {
      await context.supabase.from("blog_post_tags").delete().eq("post_id", postId!);
      if (data.tag_ids.length) {
        await context.supabase.from("blog_post_tags").insert(
          data.tag_ids.map((tag_id) => ({ post_id: postId!, tag_id }))
        );
      }
    }

    return { ok: true, id: postId, slug };
  });

export const deleteBlogPost = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertBlogAdmin(context);
    const { error } = await context.supabase.from("blog_posts").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const listAdminPosts = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    status: z.enum(["all", "draft", "scheduled", "published", "archived"]).default("all"),
    q: z.string().max(200).optional(),
  }).parse(d ?? {}))
  .handler(async ({ data, context }) => {
    await assertBlogAdmin(context);
    let query = context.supabase.from("blog_posts")
      .select("id, slug, title, status, published_at, scheduled_for, updated_at, views_count, featured_image_url")
      .order("updated_at", { ascending: false }).limit(200);
    if (data.status !== "all") query = query.eq("status", data.status);
    if (data.q) {
      const q = data.q.replace(/[%_]/g, "");
      query = query.ilike("title", `%${q}%`);
    }
    const { data: rows } = await query;
    return rows ?? [];
  });

export const getAdminPost = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertBlogAdmin(context);
    const { data: row } = await context.supabase.from("blog_posts")
      .select(`
        id, slug, title, subtitle, excerpt, content_html, content_json,
        featured_image_url, featured_image_alt, seo_title, seo_description,
        canonical_url, status, published_at, scheduled_for, category_id,
        author_id, reading_time_minutes, word_count, views_count, updated_at,
        blog_post_tags ( tag_id )
      `)
      .eq("id", data.id).maybeSingle();
    if (!row) throw new Error("Not found");
    return {
      ...row,
      tag_ids: (row.blog_post_tags ?? []).map((t: { tag_id: string }) => t.tag_id),
    };
  });

// Category / tag admin
export const upsertCategory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    id: z.string().uuid().optional(),
    slug: z.string().min(1).max(80).optional(),
    name: z.string().min(1).max(120),
    description: z.string().max(500).nullable().optional(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertBlogAdmin(context);
    const slug = data.slug ? slugifyBlog(data.slug) : slugifyBlog(data.name);
    const row = { slug, name: data.name, description: data.description ?? null };
    if (data.id) {
      const { error } = await context.supabase.from("blog_categories").update(row).eq("id", data.id);
      if (error) throw new Error(error.message);
    } else {
      const { error } = await context.supabase.from("blog_categories").insert(row);
      if (error) throw new Error(error.message);
    }
    return { ok: true };
  });

export const deleteCategory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertBlogAdmin(context);
    const { error } = await context.supabase.from("blog_categories").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const upsertTag = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    id: z.string().uuid().optional(),
    name: z.string().min(1).max(60),
    slug: z.string().min(1).max(60).optional(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await assertBlogAdmin(context);
    const slug = data.slug ? slugifyBlog(data.slug) : slugifyBlog(data.name);
    const row = { name: data.name, slug };
    if (data.id) {
      const { error } = await context.supabase.from("blog_tags").update(row).eq("id", data.id);
      if (error) throw new Error(error.message);
    } else {
      const { error } = await context.supabase.from("blog_tags").insert(row);
      if (error) throw new Error(error.message);
    }
    return { ok: true };
  });

export const deleteTag = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertBlogAdmin(context);
    const { error } = await context.supabase.from("blog_tags").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// Analytics
export const getBlogAnalytics = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({
      range: z.enum(["now", "24h", "7d", "30d", "90d", "365d", "all"]).default("all"),
    }).parse(d ?? {})
  )
  .handler(async ({ data, context }) => {
    await assertBlogAdmin(context);

    const windows: Record<string, number | null> = {
      now: 30 * 60 * 1000,
      "24h": 24 * 60 * 60 * 1000,
      "7d": 7 * 24 * 60 * 60 * 1000,
      "30d": 30 * 24 * 60 * 60 * 1000,
      "90d": 90 * 24 * 60 * 60 * 1000,
      "365d": 365 * 24 * 60 * 60 * 1000,
      all: null,
    };
    const ms = windows[data.range] ?? null;
    const since = ms ? new Date(Date.now() - ms).toISOString() : null;

    const viewsQuery = context.supabase
      .from("blog_post_views")
      .select("post_id, viewed_at")
      .order("viewed_at", { ascending: false })
      .limit(20000);
    if (since) viewsQuery.gte("viewed_at", since);

    const [postsRes, viewsRes] = await Promise.all([
      context.supabase.from("blog_posts").select("id, title, slug, views_count, published_at, status"),
      viewsQuery,
    ]);

    const posts = postsRes.data ?? [];
    const views = (viewsRes.data ?? []) as { post_id: string; viewed_at: string }[];

    const counts = new Map<string, number>();
    for (const v of views) counts.set(v.post_id, (counts.get(v.post_id) ?? 0) + 1);

    const topPosts = posts
      .map((p) => ({
        ...p,
        rangeViews: since ? (counts.get(p.id) ?? 0) : (counts.get(p.id) ?? p.views_count ?? 0),
      }))
      .sort((a, b) => b.rangeViews - a.rangeViews)
      .slice(0, 10);

    // Bucketed series for the chart: hourly for short ranges, daily otherwise.
    const hourly = data.range === "now" || data.range === "24h";
    const series = new Map<string, number>();
    for (const v of views) {
      const key = hourly ? v.viewed_at.slice(0, 13) + ":00" : v.viewed_at.slice(0, 10);
      series.set(key, (series.get(key) ?? 0) + 1);
    }

    return {
      range: data.range,
      totalViews: since ? views.length : (viewsRes.data?.length ?? 0),
      allTimeViews: posts.reduce((n, p) => n + (p.views_count ?? 0), 0),
      publishedCount: posts.filter((p) => p.status === "published").length,
      draftCount: posts.filter((p) => p.status !== "published").length,
      topPosts,
      series: Array.from(series.entries()).sort((a, b) => a[0].localeCompare(b[0])).map(([bucket, count]) => ({ bucket, count })),
      generatedAt: new Date().toISOString(),
    };
  });
