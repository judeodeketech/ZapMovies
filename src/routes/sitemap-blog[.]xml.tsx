import { createFileRoute } from "@tanstack/react-router";
import { BASE_URL, isoDate, xmlResponse } from "@/lib/sitemap-utils";
import { blogPosts } from "@/lib/movies-data";

export const Route = createFileRoute("/sitemap-blog.xml")({
  server: {
    handlers: {
      GET: async () => {
        const today = isoDate();
        const entries: { path: string; lastmod: string }[] = [
          { path: "/blog", lastmod: today },
        ];
        try {
          for (const p of (blogPosts ?? []) as Array<{ slug: string; date?: string }>) {
            entries.push({ path: `/blog/${p.slug}`, lastmod: isoDate(p.date) });
          }
        } catch {
          /* no posts */
        }
        const urls = entries
          .map(
            (e) =>
              `  <url><loc>${BASE_URL}${e.path}</loc><lastmod>${e.lastmod}</lastmod><changefreq>weekly</changefreq><priority>0.6</priority></url>`,
          )
          .join("\n");
        return xmlResponse(
          `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`,
        );
      },
    },
  },
});
