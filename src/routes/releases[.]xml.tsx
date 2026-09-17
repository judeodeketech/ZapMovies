import { createFileRoute } from "@tanstack/react-router";
import { rfc822 } from "@/lib/seo-dates";

const BASE_URL = "https://zapmovies.lovable.app";

function esc(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export const Route = createFileRoute("/releases.xml")({
  server: {
    handlers: {
      GET: async () => {
        const { getCalendarCached, movieSlug } = await import("@/lib/api/tmdb-cache.server");
        const year = new Date().getUTCFullYear();
        const today = new Date().toISOString().slice(0, 10);

        const [thisYear, nextYear] = await Promise.all([
          getCalendarCached(year),
          getCalendarCached(year + 1),
        ]);

        const movies = [...thisYear, ...nextYear]
          .flatMap((m) => m.movies)
          .filter((m) => m.releaseDate && m.releaseDate >= today)
          .sort((a, b) => a.releaseDate.localeCompare(b.releaseDate))
          .slice(0, 60);

        const items = movies.map((m) => {
          const link = `${BASE_URL}/movie/${movieSlug(m.title, m.releaseDate)}`;
          const desc = `${m.title} releases ${m.releaseDate}. ${m.overview ?? ""}`.trim();
          return `    <item>
      <title>${esc(m.title)} — releasing ${m.releaseDate}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      ${rfc822(m.releaseDate) ? `<pubDate>${rfc822(m.releaseDate)}</pubDate>` : ""}
      <category>${esc(m.genres?.[0] ?? "Movies")}</category>
      <description>${esc(desc.slice(0, 500))}</description>
      ${m.poster ? `<enclosure url="${esc(m.poster)}" type="image/jpeg" />` : ""}
    </item>`;
        });

        const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>ZapMovies Release Calendar</title>
    <link>${BASE_URL}/new-movies-2026</link>
    <atom:link href="${BASE_URL}/releases.xml" rel="self" type="application/rss+xml" />
    <description>Upcoming movie release dates with trailers, ratings and cast — updated daily by ZapMovies.</description>
    <language>en-us</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${items.join("\n")}
  </channel>
</rss>`;

        return new Response(xml, {
          headers: {
            "Content-Type": "application/rss+xml; charset=utf-8",
            "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
          },
        });
      },
    },
  },
});
