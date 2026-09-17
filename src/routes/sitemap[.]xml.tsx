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

/** Genre ids used to sweep the full catalogue via TMDB discover. */
const DISCOVER_GENRES: Record<string, number> = {
  action: 28, adventure: 12, animation: 16, comedy: 35, crime: 80,
  documentary: 99, drama: 18, family: 10751, fantasy: 14, history: 36,
  horror: 27, music: 10402, mystery: 9648, romance: 10749, "sci-fi": 878,
  thriller: 53, war: 10752, western: 37, "tv-movie": 10770,
};

/** Runs fetches in bounded batches so the worker never opens hundreds of sockets at once. */
async function inBatches<T>(tasks: (() => Promise<T>)[], size = 20): Promise<T[]> {
  const out: T[] = [];
  for (let i = 0; i < tasks.length; i += size) {
    out.push(...(await Promise.all(tasks.slice(i, i + size).map((t) => t()))));
  }
  return out;
}

const staticPaths = [
  { path: "/", priority: "1.0", changefreq: "daily" },
  { path: "/movies", priority: "0.9", changefreq: "daily" },
  { path: "/upcoming", priority: "0.9", changefreq: "daily" },
  { path: "/new-movies-2026", priority: "0.9", changefreq: "daily" },
  { path: "/movie-recommender", priority: "0.9", changefreq: "weekly" },
  { path: "/streaming", priority: "0.8", changefreq: "daily" },
  { path: "/series", priority: "0.8", changefreq: "daily" },
  { path: "/top-rated", priority: "0.8", changefreq: "weekly" },
  { path: "/blog", priority: "0.7", changefreq: "weekly" },
  { path: "/author/urban-kenya", priority: "0.5", changefreq: "weekly" },
  { path: "/about", priority: "0.4", changefreq: "monthly" },
  { path: "/contact", priority: "0.4", changefreq: "monthly" },
  { path: "/privacy", priority: "0.2", changefreq: "yearly" },
  { path: "/terms", priority: "0.2", changefreq: "yearly" },
  { path: "/dmca", priority: "0.2", changefreq: "yearly" },
  { path: "/cookies", priority: "0.2", changefreq: "yearly" },
];

const categorySlugs = [
  "action","adventure","animation","comedy","crime","documentary",
  "drama","family","fantasy","horror","mystery","romance","sci-fi",
  "thriller","war","k-drama",
];

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const TMDB_KEY = "87f56df86185e5f758dbbceba2c174e5";
        const TMDB = "https://api.themoviedb.org/3";
        type Result = { id: number; title?: string; release_date?: string };
        const getJson = (url: string) => () =>
          fetch(url)
            .then((r) => r.json() as Promise<{ results?: Result[] }>)
            .catch(() => ({ results: [] as Result[] }));

        const movieEntries: { slug: string }[] = [];
        try {
          const urls: string[] = [];
          // Curated lists — deep pagination
          for (const l of ["popular", "top_rated", "upcoming", "now_playing"]) {
            for (let p = 1; p <= 15; p++) urls.push(`${TMDB}/movie/${l}?api_key=${TMDB_KEY}&page=${p}`);
          }
          // Trending (day + week)
          for (let p = 1; p <= 3; p++) {
            urls.push(`${TMDB}/trending/movie/week?api_key=${TMDB_KEY}&page=${p}`);
            urls.push(`${TMDB}/trending/movie/day?api_key=${TMDB_KEY}&page=${p}`);
          }
          // Every genre the site exposes — this is what makes the sitemap exhaustive
          for (const id of Object.values(DISCOVER_GENRES)) {
            for (let p = 1; p <= 12; p++) {
              urls.push(
                `${TMDB}/discover/movie?api_key=${TMDB_KEY}&with_genres=${id}&sort_by=popularity.desc&include_adult=false&page=${p}`,
              );
            }
          }
          // K-Drama / Korean catalogue surfaced under /category/k-drama
          for (let p = 1; p <= 10; p++) {
            urls.push(
              `${TMDB}/discover/movie?api_key=${TMDB_KEY}&with_original_language=ko&sort_by=popularity.desc&include_adult=false&page=${p}`,
            );
          }
          // Recent + upcoming release years, so nothing new is ever missing
          const thisYear = new Date().getUTCFullYear();
          for (const y of [thisYear - 2, thisYear - 1, thisYear, thisYear + 1, thisYear + 2]) {
            for (let p = 1; p <= 10; p++) {
              urls.push(
                `${TMDB}/discover/movie?api_key=${TMDB_KEY}&primary_release_year=${y}&sort_by=popularity.desc&include_adult=false&page=${p}`,
              );
            }
          }

          const data = await inBatches(urls.map(getJson), 25);
          const seen = new Set<string>();
          for (const d of data) {
            for (const m of d.results ?? []) {
              if (!m.title) continue;
              const slug = movieSlug(m.title, m.release_date);
              if (!slug || seen.has(slug)) continue;
              seen.add(slug);
              movieEntries.push({ slug });
            }
          }
        } catch {
          /* fall through with empty */
        }

        // Popular people -> actor pages
        const actorEntries: { slug: string }[] = [];
        try {
          const peopleReqs = [1, 2].map((p) =>
            fetch(`https://api.themoviedb.org/3/person/popular?api_key=${TMDB_KEY}&page=${p}`)
              .then((r) => r.json())
              .catch(() => ({ results: [] })),
          );
          const peopleData = (await Promise.all(peopleReqs)) as {
            results?: { id: number; name: string; known_for_department?: string }[];
          }[];
          const seenPeople = new Set<string>();
          for (const d of peopleData) {
            for (const person of d.results ?? []) {
              if (!person.name || person.known_for_department !== "Acting") continue;
              const slug = `${slugify(person.name)}-${person.id}`;
              if (seenPeople.has(slug)) continue;
              seenPeople.add(slug);
              actorEntries.push({ slug });
            }
          }
        } catch {
          /* actor entries are optional */
        }

        // Blog posts from the CMS
        const blogEntries: { slug: string; lastmod?: string }[] = [];
        try {
          const { publicSupabase } = await import("@/lib/api/blog.server");
          const sb = publicSupabase();
          const { data: rows } = await sb
            .from("blog_posts")
            .select("slug, updated_at, published_at")
            .eq("status", "published")
            .lte("published_at", new Date().toISOString())
            .order("published_at", { ascending: false })
            .limit(1000);
          for (const r of rows ?? []) {
            const stamp = r.updated_at ?? r.published_at;
            blogEntries.push({ slug: r.slug, lastmod: stamp ? new Date(stamp).toISOString().slice(0, 10) : undefined });
          }
        } catch {
          /* blog entries are optional */
        }

        // Streaming platform + series genre pages
        const { activePlatforms, STREAMING_GENRES } = await import("@/lib/streaming-platforms");
        const { TV_GENRES } = await import("@/lib/tv-genres");

        const urls: string[] = [];
        for (const pf of activePlatforms()) {
          urls.push(`  <url>
    <loc>${BASE_URL}/streaming/${pf.slug}</loc>
    <changefreq>daily</changefreq>
    <priority>0.8</priority>
  </url>`);
          for (const g of STREAMING_GENRES) {
            urls.push(`  <url>
    <loc>${BASE_URL}/streaming/${pf.slug}/${g.slug}</loc>
    <changefreq>weekly</changefreq>
    <priority>0.6</priority>
  </url>`);
          }
        }
        for (const g of TV_GENRES) {
          urls.push(`  <url>
    <loc>${BASE_URL}/series/${g.slug}</loc>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>`);
        }
        for (const p of staticPaths) {
          urls.push(`  <url>
    <loc>${BASE_URL}${p.path}</loc>
    <changefreq>${p.changefreq}</changefreq>
    <priority>${p.priority}</priority>
  </url>`);
        }
        for (const slug of categorySlugs) {
          urls.push(`  <url>
    <loc>${BASE_URL}/category/${slug}</loc>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>`);
        }
        for (const b of blogEntries) {
          urls.push(`  <url>
    <loc>${BASE_URL}/blog/${b.slug}</loc>${b.lastmod ? `
    <lastmod>${b.lastmod}</lastmod>` : ""}
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`);
        }
        for (const m of movieEntries) {
          urls.push(`  <url>
    <loc>${BASE_URL}/movie/${m.slug}</loc>${m.lastmod ? `
    <lastmod>${m.lastmod}</lastmod>` : ""}
    <changefreq>weekly</changefreq>
    <priority>0.6</priority>
  </url>`);
        }
        for (const a of actorEntries) {
          urls.push(`  <url>
    <loc>${BASE_URL}/actor/${a.slug}</loc>
    <changefreq>monthly</changefreq>
    <priority>0.5</priority>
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
