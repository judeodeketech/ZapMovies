import { createFileRoute } from "@tanstack/react-router";
import { BASE_URL, isoDate, movieSlug, xmlResponse } from "@/lib/sitemap-utils";

const TMDB_KEY = "87f56df86185e5f758dbbceba2c174e5";

function esc(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export const Route = createFileRoute("/sitemap-images.xml")({
  server: {
    handlers: {
      GET: async () => {
        type Row = { id: number; title: string; release_date?: string; poster_path?: string | null; backdrop_path?: string | null };
        const lists = ["popular", "top_rated", "upcoming"];
        const reqs: Promise<{ results: Row[] }>[] = [];
        for (const l of lists) for (const p of [1, 2, 3]) {
          reqs.push(
            fetch(`https://api.themoviedb.org/3/movie/${l}?api_key=${TMDB_KEY}&page=${p}`)
              .then((r) => (r.ok ? r.json() : { results: [] }))
              .catch(() => ({ results: [] })),
          );
        }
        const data = await Promise.all(reqs);
        const seen = new Set<string>();
        const today = isoDate();
        const urls: string[] = [];
        for (const d of data) {
          for (const m of d.results ?? []) {
            if (!m.title || !m.poster_path) continue;
            const slug = movieSlug(m.title, m.release_date);
            if (!slug || seen.has(slug)) continue;
            seen.add(slug);
            const poster = `https://image.tmdb.org/t/p/w500${m.poster_path}`;
            const caption = esc(`${m.title} official movie poster`);
            urls.push(
              `  <url><loc>${BASE_URL}/movie/${slug}</loc><lastmod>${today}</lastmod>` +
              `<image:image><image:loc>${poster}</image:loc><image:title>${esc(m.title)}</image:title><image:caption>${caption}</image:caption></image:image>` +
              (m.backdrop_path
                ? `<image:image><image:loc>https://image.tmdb.org/t/p/w1280${m.backdrop_path}</image:loc><image:title>${esc(m.title)} backdrop</image:title></image:image>`
                : "") +
              `</url>`,
            );
          }
        }
        return xmlResponse(
          `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls.join("\n")}\n</urlset>`,
        );
      },
    },
  },
});
