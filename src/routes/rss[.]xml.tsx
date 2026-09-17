import { createFileRoute } from "@tanstack/react-router";
import { rfc822 } from "@/lib/seo-dates";

const BASE_URL = "https://zapmovies.lovable.app";

function esc(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export const Route = createFileRoute("/rss.xml")({
  server: {
    handlers: {
      GET: async () => {
        const { publicSupabase } = await import("@/lib/api/blog.server");
        const sb = publicSupabase();
        const { data } = await sb
          .from("blog_posts")
          .select("slug, title, excerpt, published_at, featured_image_url")
          .eq("status", "published")
          .lte("published_at", new Date().toISOString())
          .order("published_at", { ascending: false })
          .limit(50);

        const items = (data ?? []).map((p) => {
          const link = `${BASE_URL}/blog/${p.slug}`;
          const img = p.featured_image_url
            ? p.featured_image_url.startsWith("http") ? p.featured_image_url : `${BASE_URL}${p.featured_image_url}`
            : null;
          return `    <item>
      <title>${esc(p.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      ${rfc822(p.published_at) ? `<pubDate>${rfc822(p.published_at)}</pubDate>` : ""}
      <description>${esc(p.excerpt ?? "")}</description>
      ${img ? `<enclosure url="${esc(img)}" type="image/jpeg" />` : ""}
    </item>`;
        });

        const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>ZapMovies Blog</title>
    <link>${BASE_URL}/blog</link>
    <atom:link href="${BASE_URL}/rss.xml" rel="self" type="application/rss+xml" />
    <description>Movie reviews, box-office reports, trailer drops and entertainment news from ZapMovies.</description>
    <language>en-us</language>
${items.join("\n")}
  </channel>
</rss>`;

        return new Response(xml, {
          headers: {
            "Content-Type": "application/rss+xml; charset=utf-8",
            "Cache-Control": "public, max-age=1800",
          },
        });
      },
    },
  },
});
