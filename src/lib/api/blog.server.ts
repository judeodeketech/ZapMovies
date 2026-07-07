import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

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

export const BLOG_POST_SELECT = `
  id, slug, title, subtitle, excerpt, featured_image_url, featured_image_alt,
  published_at, reading_time_minutes, updated_at, views_count, status,
  content_html, content_json, seo_title, seo_description, canonical_url,
  category:blog_categories ( id, slug, name, description ),
  author:blog_authors ( id, slug, display_name, avatar_url, bio, twitter, website ),
  blog_post_tags ( tag:blog_tags ( id, slug, name ) )
`;

export type RawPost = {
  id: string; slug: string; title: string; subtitle: string | null; excerpt: string | null;
  featured_image_url: string | null; featured_image_alt: string | null;
  published_at: string | null; reading_time_minutes: number; updated_at: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  views_count: number; status: string; content_html: string; content_json: any;
  seo_title: string | null; seo_description: string | null; canonical_url: string | null;
  category: BlogCategory | null;
  author: BlogAuthor | null;
  blog_post_tags: Array<{ tag: BlogTag | null }> | null;
};

export function publicSupabase() {
  return createClient<Database>(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
  });
}

export function shapePost(r: RawPost): BlogPostDetail {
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

export async function assertBlogAdmin(context: { supabase: SupabaseClient<Database>; userId: string }) {
  const { data } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  if (!data) throw new Error("Forbidden");
}

export function slugifyBlog(input: string) {
  return input.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-").replace(/-+/g, "-").slice(0, 200);
}

export function stripHtml(html: string) {
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}