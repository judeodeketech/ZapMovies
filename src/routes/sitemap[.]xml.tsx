import { createFileRoute } from "@tanstack/react-router";

const BASE_URL = "https://zapmovies.lovable.app";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const today = new Date().toISOString().split("T")[0];
        const children = [
          "/sitemap-static.xml",
          "/sitemap-movies.xml",
          "/sitemap-categories.xml",
          "/sitemap-blog.xml",
          "/sitemap-images.xml",
        ];
        const body =
          `<?xml version="1.0" encoding="UTF-8"?>\n` +
          `<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
          children
            .map(
              (p) =>
                `  <sitemap><loc>${BASE_URL}${p}</loc><lastmod>${today}</lastmod></sitemap>`,
            )
            .join("\n") +
          `\n</sitemapindex>`;
        return new Response(body, {
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=3600, s-maxage=21600",
          },
        });
      },
    },
  },
});
