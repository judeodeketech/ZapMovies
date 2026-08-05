import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { SiteLayout } from "@/components/SiteLayout";
import { LiveMovieCard } from "@/components/LiveMovieCard";
import {
  recommendationsQuery,
  COUNTRIES,
  GENRE_NAME_TO_ID,
  movieSlug,
  type RecommendFilters,
} from "@/lib/api/movies-api";

const SITE = "https://zapmovies.lovable.app";
const URL = `${SITE}/movie-recommender`;
const CURRENT_YEAR = new Date().getFullYear();

const GENRES = Object.keys(GENRE_NAME_TO_ID)
  .filter((g) => g !== "science fiction")
  .sort();

const SORTS: { value: string; label: string }[] = [
  { value: "vote_average.desc", label: "Highest rated" },
  { value: "popularity.desc", label: "Most popular" },
  { value: "primary_release_date.desc", label: "Newest first" },
  { value: "revenue.desc", label: "Biggest box office" },
];

const LANGUAGES: { code: string; label: string }[] = [
  { code: "", label: "Any language" },
  { code: "en", label: "English" },
  { code: "ko", label: "Korean" },
  { code: "ja", label: "Japanese" },
  { code: "es", label: "Spanish" },
  { code: "fr", label: "French" },
  { code: "hi", label: "Hindi" },
  { code: "de", label: "German" },
  { code: "it", label: "Italian" },
  { code: "zh", label: "Chinese" },
  { code: "pt", label: "Portuguese" },
];

const FAQ = [
  {
    q: "How does the ZapMovies movie recommender work?",
    a: "Pick your genres, years, minimum rating, country, language and runtime. The recommender queries a live movie database and returns films that match, ranked by rating, popularity or release date — each with an official trailer.",
  },
  {
    q: "What are hidden gem movies?",
    a: "Hidden gems are highly rated films that relatively few people have voted on. Turning on hidden gems mode filters out blockbusters and surfaces well-reviewed but under-watched movies.",
  },
  {
    q: "Is the movie recommender free?",
    a: "Yes. ZapMovies is completely free — no account is needed to get recommendations or watch official trailers.",
  },
];

export const Route = createFileRoute("/movie-recommender")({
  head: () => ({
    meta: [
      { title: "Movie Recommender — Find Hidden Gems to Watch | ZapMovies" },
      {
        name: "description",
        content:
          "Free movie recommender: filter by genre, year, rating, country, language and runtime to find hidden gem movies worth watching, with official trailers.",
      },
      { property: "og:title", content: "Movie Recommender — Find Hidden Gems to Watch" },
      {
        property: "og:description",
        content:
          "Tell us what you're in the mood for and get instant movie recommendations, including highly rated hidden gems.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: URL },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: URL }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
                { "@type": "ListItem", position: 2, name: "Movie Recommender", item: URL },
              ],
            },
            {
              "@type": "FAQPage",
              mainEntity: FAQ.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: { "@type": "Answer", text: f.a },
              })),
            },
            {
              "@type": "WebApplication",
              name: "ZapMovies Movie Recommender",
              url: URL,
              applicationCategory: "EntertainmentApplication",
              operatingSystem: "Any",
              offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
            },
          ],
        }),
      },
    ],
  }),
  component: RecommenderPage,
});

const selectClass =
  "rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary";

function RecommenderPage() {
  const [filters, setFilters] = useState<RecommendFilters>({
    genres: [],
    yearFrom: 1990,
    yearTo: CURRENT_YEAR,
    minRating: 7,
    country: "",
    language: "",
    maxRuntime: 0,
    hiddenGems: true,
    sort: "vote_average.desc",
    page: 1,
  });

  const set = <K extends keyof RecommendFilters>(key: K, value: RecommendFilters[K]) =>
    setFilters((f) => ({ ...f, [key]: value, ...(key === "page" ? {} : { page: 1 }) }));

  const toggleGenre = (g: string) =>
    setFilters((f) => ({
      ...f,
      page: 1,
      genres: f.genres.includes(g) ? f.genres.filter((x) => x !== g) : [...f.genres, g],
    }));

  const { data, isFetching } = useQuery(recommendationsQuery(filters));
  const movies = data?.movies ?? [];

  const listJson = useMemo(() => {
    if (!movies.length) return null;
    return JSON.stringify({
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: "Recommended movies",
      numberOfItems: movies.length,
      itemListElement: movies.map((mv, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "Movie",
          name: mv.title,
          url: `${SITE}/movie/${movieSlug(mv.title, mv.releaseDate)}`,
          ...(mv.poster ? { image: mv.poster } : {}),
          ...(mv.releaseDate ? { datePublished: mv.releaseDate } : {}),
          ...(mv.genres?.length ? { genre: mv.genres } : {}),
        },
      })),
    });
  }, [movies]);

  return (
    <SiteLayout>
      <div className="container-page py-10">
        <header className="mb-8">
          <h1 className="text-4xl md:text-5xl font-black tracking-tight">
            <span className="text-gradient-red">Movie Recommender</span>
          </h1>
          <p className="text-muted-foreground mt-2 max-w-2xl">
            Tell us what you're in the mood for and we'll find movies worth your evening —
            including highly rated hidden gems most people have never heard of. Every result
            links to an official trailer.
          </p>
        </header>

        <section aria-label="Recommendation filters" className="space-y-4 mb-10">
          <div className="flex flex-wrap gap-2">
            {GENRES.map((g) => {
              const active = filters.genres.includes(g);
              return (
                <button
                  key={g}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleGenre(g)}
                  className={`rounded-full border px-3 py-1 text-sm capitalize transition-colors ${
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border text-muted-foreground hover:text-foreground hover:border-primary"
                  }`}
                >
                  {g}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-end gap-3">
            <label className="flex flex-col gap-1 text-xs text-muted-foreground">
              From year
              <select
                className={selectClass}
                value={filters.yearFrom}
                onChange={(e) => set("yearFrom", Number(e.target.value))}
              >
                {years().map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1 text-xs text-muted-foreground">
              To year
              <select
                className={selectClass}
                value={filters.yearTo}
                onChange={(e) => set("yearTo", Number(e.target.value))}
              >
                {years().map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1 text-xs text-muted-foreground">
              Min rating
              <select
                className={selectClass}
                value={filters.minRating}
                onChange={(e) => set("minRating", Number(e.target.value))}
              >
                {[0, 5, 6, 7, 7.5, 8, 8.5].map((r) => (
                  <option key={r} value={r}>{r === 0 ? "Any" : `${r}+`}</option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1 text-xs text-muted-foreground">
              Country
              <select
                className={selectClass}
                value={filters.country}
                onChange={(e) => set("country", e.target.value)}
              >
                <option value="">All countries</option>
                {COUNTRIES.map((c) => (
                  <option key={c.code} value={c.code}>{c.name}</option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1 text-xs text-muted-foreground">
              Language
              <select
                className={selectClass}
                value={filters.language}
                onChange={(e) => set("language", e.target.value)}
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>{l.label}</option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1 text-xs text-muted-foreground">
              Max runtime
              <select
                className={selectClass}
                value={filters.maxRuntime}
                onChange={(e) => set("maxRuntime", Number(e.target.value))}
              >
                <option value={0}>Any length</option>
                <option value={90}>Under 90 min</option>
                <option value={120}>Under 2 hours</option>
                <option value={150}>Under 2.5 hours</option>
              </select>
            </label>

            <label className="flex flex-col gap-1 text-xs text-muted-foreground">
              Sort by
              <select
                className={selectClass}
                value={filters.sort}
                onChange={(e) => set("sort", e.target.value)}
              >
                {SORTS.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </label>

            <label className="flex items-center gap-2 text-sm pb-2">
              <input
                type="checkbox"
                checked={filters.hiddenGems}
                onChange={(e) => set("hiddenGems", e.target.checked)}
                className="h-4 w-4 accent-[var(--color-primary)]"
              />
              Hidden gems only
            </label>
          </div>
        </section>

        {listJson && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: listJson }} />}

        <h2 className="text-2xl font-bold mb-4">
          {filters.hiddenGems ? "Hidden gem recommendations" : "Recommended movies"}
        </h2>

        {isFetching && !movies.length ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="aspect-[2/3] rounded-xl bg-muted animate-pulse" />
            ))}
          </div>
        ) : movies.length ? (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {movies.map((m) => (
                <LiveMovieCard key={m.id} movie={m} />
              ))}
            </div>
            {(data?.totalPages ?? 1) > filters.page && (
              <button
                type="button"
                onClick={() => set("page", filters.page + 1)}
                className="mt-6 rounded-full border border-border px-4 py-2 text-sm font-medium transition-colors hover:border-primary hover:text-primary"
              >
                {isFetching ? "Loading…" : "View more recommendations"}
              </button>
            )}
          </>
        ) : (
          <p className="text-muted-foreground">
            No movies match these filters. Try lowering the minimum rating or widening the years.
          </p>
        )}

        <section className="mt-14 max-w-3xl">
          <h2 className="text-2xl font-bold mb-4">Movie recommender FAQ</h2>
          <dl className="space-y-5">
            {FAQ.map((f) => (
              <div key={f.q}>
                <dt className="font-semibold">{f.q}</dt>
                <dd className="text-muted-foreground mt-1">{f.a}</dd>
              </div>
            ))}
          </dl>
          <p className="text-sm text-muted-foreground mt-8">
            Looking for what's next instead? Check the{" "}
            <Link to="/new-movies-2026" className="text-primary hover:underline">
              2026 release calendar
            </Link>{" "}
            or{" "}
            <Link to="/top-rated" className="text-primary hover:underline">
              top rated movies
            </Link>
            .
          </p>
        </section>
      </div>
    </SiteLayout>
  );
}

function years() {
  return Array.from({ length: CURRENT_YEAR - 1949 }, (_, i) => CURRENT_YEAR - i);
}
