import { createFileRoute } from "@tanstack/react-router";

const BASE_URL = "https://zapmovies.lovable.app";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function movieSlug(title: string, releaseDate: string | undefined | null) {
  const year = releaseDate ? new Date(releaseDate).getFullYear() : "";
  const base = slugify(title);
  return year ? `${base}-${year}` : base;
}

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
        const TMDB_KEY = "87f56df86185e5f758dbbceba2c174e5";
        const lists = ["popular", "top_rated", "upcoming", "now_playing"];
        const pages = [1, 2, 3, 4, 5];
        const movieEntries: { slug: string; lastmod?: string }[] = [];
        try {
          const reqs: Promise<{ results: { id: number; title: string; release_date?: string }[] }>[] = [];
          for (const l of lists) for (const p of pages) {
            reqs.push(
              fetch(`https://api.themoviedb.org/3/movie/${l}?api_key=${TMDB_KEY}&page=${p}`)
                .then((r) => r.json())
                .catch(() => ({ results: [] }))
            );
          }
          // Also include weekly trending
          reqs.push(
            fetch(`https://api.themoviedb.org/3/trending/movie/week?api_key=${TMDB_KEY}&page=1`)
              .then((r) => r.json()).catch(() => ({ results: [] }))
          );
          const data = await Promise.all(reqs);
          const seen = new Set<string>();
          for (const d of data) {
            for (const m of d.results ?? []) {
              if (!m.title) continue;
              const slug = movieSlug(m.title, m.release_date);
              if (!slug || seen.has(slug)) continue;
              seen.add(slug);
              movieEntries.push({ slug, lastmod: m.release_date || undefined });
            }
          }
        } catch {
          /* fall through with empty */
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
    <loc>${BASE_URL}/movie/${m.slug}</loc>
    ${m.lastmod ? `<lastmod>${m.lastmod}</lastmod>` : `<lastmod>${today}</lastmod>`}
    <changefreq>weekly</changefreq>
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
            "Cache-Control": "public, max-age=3600, s-maxage=21600",
          },
        });
      },
    },
  },
});
