import { createFileRoute } from "@tanstack/react-router";
import { BASE_URL, isoDate, movieSlug, xmlResponse } from "@/lib/sitemap-utils";

const TMDB_KEY = "87f56df86185e5f758dbbceba2c174e5";

async function fetchList(path: string, page: number) {
  try {
    const r = await fetch(
      `https://api.themoviedb.org/3/movie/${path}?api_key=${TMDB_KEY}&page=${page}`,
    );
    if (!r.ok) return { results: [] };
    return (await r.json()) as {
      results: { id: number; title: string; release_date?: string }[];
    };
  } catch {
    return { results: [] };
  }
}

export const Route = createFileRoute("/sitemap-movies.xml")({
  server: {
    handlers: {
      GET: async () => {
        const lists = ["popular", "top_rated", "upcoming", "now_playing"];
        const pages = [1, 2, 3, 4, 5];
        const reqs: Promise<{ results: { id: number; title: string; release_date?: string }[] }>[] = [];
        for (const l of lists) for (const p of pages) reqs.push(fetchList(l, p));
        const data = await Promise.all(reqs);
        const seen = new Set<string>();
        const items: { slug: string; lastmod: string }[] = [];
        for (const d of data) {
          for (const m of d.results ?? []) {
            if (!m.title) continue;
            const slug = movieSlug(m.title, m.release_date);
            if (!slug || seen.has(slug)) continue;
            seen.add(slug);
            items.push({ slug, lastmod: isoDate(m.release_date) });
          }
        }
        const urls = items
          .map(
            (m) =>
              `  <url><loc>${BASE_URL}/movie/${m.slug}</loc><lastmod>${m.lastmod}</lastmod><changefreq>weekly</changefreq><priority>0.7</priority></url>`,
          )
          .join("\n");
        return xmlResponse(
          `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`,
        );
      },
    },
  },
});
