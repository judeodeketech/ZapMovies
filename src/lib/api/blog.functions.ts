import { createServerFn } from "@tanstack/react-start";
import { queryOptions } from "@tanstack/react-query";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { createClient } from "@supabase/supabase-js";

// ---------- Types ----------

export type BlogAuthor = {
  id: string;
  slug: string;
  display_name: string;
  avatar_url: string | null;
  bio: string | null;
  twitter: string | null;
  website: string | null;
};

export type BlogCategory = { id: string; slug: string; name: string; description: string | null };
export type BlogTag = { id: string; slug: string; name: string };

export type BlogPostSummary = {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  excerpt: string | null;
  featured_image_url: string | null;
  featured_image_alt: string | null;
  published_at: string | null;
  reading_time_minutes: number;
  category: BlogCategory | null;
  author: BlogAuthor | null;
  tags: BlogTag[];
};

export type BlogPostDetail = BlogPostSummary & {
  content_html: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  content_json: any;
  seo_title: string | null;
  seo_description: string | null;
  canonical_url: string | null;
  updated_at: string;
  views_count: number;
  status: string;
};

export type AdminBlogPost = BlogPostDetail & {
  scheduled_for: string | null;
  category_id: string | null;
  author_id: string | null;
  word_count: number;
};

// ---------- Public server client (SSR-safe) ----------

function publicSupabase() {
  return createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
  });
}

const POST_SELECT = `
  id, slug, title, subtitle, excerpt, featured_image_url, featured_image_alt,
  published_at, reading_time_minutes, updated_at, views_count, status,
  content_html, content_json, seo_title, seo_description, canonical_url,
  category:blog_categories ( id, slug, name, description ),
  author:blog_authors ( id, slug, display_name, avatar_url, bio, twitter, website ),
  blog_post_tags ( tag:blog_tags ( id, slug, name ) )
`;

type RawPost = {
  id: string; slug: string; title: string; subtitle: string | null; excerpt: string | null;
  featured_image_url: string | null; featured_image_alt: string | null;
  published_at: string | null; reading_time_minutes: number; updated_at: string;
  views_count: number; status: string; content_html: string; content_json: unknown;
  seo_title: string | null; seo_description: string | null; canonical_url: string | null;
  category: BlogCategory | null;
  author: BlogAuthor | null;
  blog_post_tags: Array<{ tag: BlogTag | null }> | null;
};

function shapePost(r: RawPost): BlogPostDetail {
  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    subtitle: r.subtitle,
    excerpt: r.excerpt,
    featured_image_url: r.featured_image_url,
    featured_image_alt: r.featured_image_alt,
    published_at: r.published_at,
    reading_time_minutes: r.reading_time_minutes,
    updated_at: r.updated_at,
    views_count: r.views_count,
    status: r.status,
    content_html: r.content_html,
    content_json: r.content_json,
    seo_title: r.seo_title,
    seo_description: r.seo_description,
    canonical_url: r.canonical_url,
    category: r.category,
    author: r.author,
    tags: (r.blog_post_tags ?? []).map((t) => t.tag).filter((t): t is BlogTag => !!t),
  };
}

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
      .select(POST_SELECT, { count: "exact" })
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
    const { data: row } = await sb.from("blog_posts")
      .select(POST_SELECT)
      .eq("slug", data.slug)
      .eq("status", "published")
      .lte("published_at", new Date().toISOString())
      .maybeSingle();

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
    await sb.rpc("increment_post_views", { _post_id: data.postId }).catch(() => {});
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

async function assertAdmin(context: { supabase: ReturnType<typeof publicSupabase>; userId: string }) {
  const { data } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  if (!data) throw new Error("Forbidden");
}

function slugify(input: string) {
  return input.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-").replace(/-+/g, "-").slice(0, 200);
}

function stripHtml(html: string) {
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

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
    await assertAdmin(context);
    const DOMPurifyMod = await import("isomorphic-dompurify");
    const DOMPurify = (DOMPurifyMod as unknown as { default: typeof DOMPurifyMod }).default ?? DOMPurifyMod;
    const clean = DOMPurify.sanitize(data.content_html, {
      ADD_TAGS: ["iframe"],
      ADD_ATTR: ["allow", "allowfullscreen", "frameborder", "scrolling", "target"],
    });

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
        slug: slugify(`${name}-${context.userId.slice(0, 6)}`),
        display_name: name,
        avatar_url: prof?.avatar_url ?? null,
      });
    }

    let slug = data.slug ? slugify(data.slug) : slugify(data.title);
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
      content_json: data.content_json as object,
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
        content_json: data.content_json as object,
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
    await assertAdmin(context);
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
    await assertAdmin(context);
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
    await assertAdmin(context);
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
    await assertAdmin(context);
    const slug = data.slug ? slugify(data.slug) : slugify(data.name);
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
    await assertAdmin(context);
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
    await assertAdmin(context);
    const slug = data.slug ? slugify(data.slug) : slugify(data.name);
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
    await assertAdmin(context);
    const { error } = await context.supabase.from("blog_tags").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// Analytics
export const getBlogAnalytics = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const [postsRes, viewsRes] = await Promise.all([
      context.supabase.from("blog_posts")
        .select("id, title, slug, views_count, published_at, status")
        .order("views_count", { ascending: false }).limit(10),
      context.supabase.from("blog_post_views").select("id", { count: "exact", head: true }),
    ]);
    return {
      topPosts: postsRes.data ?? [],
      totalViews: viewsRes.count ?? 0,
    };
  });
