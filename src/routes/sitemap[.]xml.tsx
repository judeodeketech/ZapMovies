import { createFileRoute } from "@tanstack/react-router";

const BASE_URL = "https://zapmovies.lovable.app";

const staticPaths = [
  { path: "/", priority: "1.0", changefreq: "daily" },
  { path: "/movies", priority: "0.9", changefreq: "daily" },
  { path: "/upcoming", priority: "0.9", changefreq: "daily" },
  { path: "/top-rated", priority: "0.8", changefreq: "weekly" },
  { path: "/blog", priority: "0.7", changefreq: "weekly" },
  { path: "/about", priority: "0.4", changefreq: "monthly" },
  { path: "/contact", priority: "0.4", changefreq: "monthly" },
  { path: "/privacy", priority: "0.2", changefreq: "yearly" },
  { path: "/terms", priority: "0.2", changefreq: "yearly" },
  { path: "/dmca", priority: "0.2", changefreq: "yearly" },
];

const categorySlugs = [
  "action","adventure","animation","comedy","crime","documentary",
  "drama","family","fantasy","horror","mystery","romance","sci-fi",
  "thriller","war",
];

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        // Fetch top TMDB movies for movie sitemap entries
        let movieEntries: { id: number; lastmod?: string }[] = [];
        try {
          const TMDB_KEY = "87f56df86185e5f758dbbceba2c174e5";
          const lists = await Promise.all(
            ["popular", "top_rated", "upcoming", "now_playing"].map((l) =>
              fetch(`https://api.themoviedb.org/3/movie/${l}?api_key=${TMDB_KEY}&page=1`).then((r) => r.json()).catch(() => ({ results: [] }))
            )
          );
          const seen = new Set<number>();
          for (const data of lists) {
            for (const m of data.results ?? []) {
              if (!seen.has(m.id)) {
                seen.add(m.id);
                movieEntries.push({ id: m.id, lastmod: m.release_date || undefined });
              }
            }
          }
        } catch {
          movieEntries = [];
        }

        const today = new Date().toISOString().split("T")[0];

        const urls: string[] = [];
        for (const p of staticPaths) {
          urls.push(`  <url>
    <loc>${BASE_URL}${p.path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${p.changefreq}</changefreq>
    <priority>${p.priority}</priority>
  </url>`);
        }
        for (const slug of categorySlugs) {
          urls.push(`  <url>
    <loc>${BASE_URL}/category/${slug}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>`);
        }
        for (const m of movieEntries) {
          urls.push(`  <url>
    <loc>${BASE_URL}/movies/tmdb/${m.id}</loc>
    ${m.lastmod ? `<lastmod>${m.lastmod}</lastmod>` : ""}
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>`);
        }

        const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>`;

        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
