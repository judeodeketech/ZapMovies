import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Suspense, useMemo, useState } from "react";
import { SiteLayout } from "@/components/SiteLayout";
import { LiveMovieCard } from "@/components/LiveMovieCard";
import {
  releaseCalendarQuery,
  movieSlug,
  COUNTRIES,
  countryName,
  ORIGINAL_LANGUAGES,
  type LiveMovie,
} from "@/lib/api/movies-api";

const YEAR = 2026;
const SITE = "https://zapmovies.lovable.app";
const URL = `${SITE}/new-movies-2026`;

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export const Route = createFileRoute("/new-movies-2026")({
  head: () => ({
    meta: [
      { title: "New Movies 2026 — Full Release Calendar & Trailers | ZapMovies" },
      {
        name: "description",
        content:
          "Every new movie releasing in 2026, month by month. Release dates, official trailers, ratings and cast for the year's biggest films.",
      },
      { property: "og:title", content: "New Movies 2026 — Full Release Calendar" },
      {
        property: "og:description",
        content: "Month-by-month 2026 movie release schedule with trailers, dates and ratings.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: URL },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "canonical", href: URL },
      {
        rel: "alternate",
        type: "application/rss+xml",
        title: "ZapMovies Release Calendar",
        href: `${SITE}/releases.xml`,
      },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
            { "@type": "ListItem", position: 2, name: "New Movies 2026", item: URL },
          ],
        }),
      },
    ],
  }),
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(releaseCalendarQuery(YEAR)).catch(() => null),
  component: NewMovies2026Page,
});

function NewMovies2026Page() {
  return (
    <SiteLayout>
      <div className="container-page py-10">
        <header className="mb-8">
          <h1 className="text-4xl md:text-5xl font-black tracking-tight">
            <span className="text-gradient-red">New Movies 2026</span> — Release Calendar
          </h1>
          <p className="text-muted-foreground mt-2 max-w-2xl">
            The complete {YEAR} movie release schedule, month by month. Browse every upcoming film with
            official trailers, release dates, ratings and cast — updated daily.
          </p>
          <a
            href="/releases.xml"
            className="mt-3 inline-block text-sm text-primary hover:underline"
          >
            Subscribe to the release calendar RSS feed
          </a>
        </header>
        <Suspense fallback={<GridSkeleton />}>
          <Calendar />
        </Suspense>
      </div>
    </SiteLayout>
  );
}

type MonthBlock = { month: number; movies: LiveMovie[] };

const PER_MONTH_PREVIEW = 18;

function Calendar() {
  const [country, setCountry] = useState("");
  const { data } = useSuspenseQuery(releaseCalendarQuery(YEAR, country));
  const months: MonthBlock[] = Array.isArray(data) ? data : [];

  const [expanded, setExpanded] = useState<Record<number, boolean>>({});
  const [month, setMonth] = useState<number | "all">("all");
  const [genre, setGenre] = useState("all");
  const [lang, setLang] = useState("all");
  const [minRating, setMinRating] = useState(0);
  const [sort, setSort] = useState<"date" | "rating" | "title">("date");

  const genres = useMemo(() => {
    const set = new Set<string>();
    for (const m of months) for (const mv of m.movies) for (const g of mv.genres ?? []) set.add(g);
    return Array.from(set).sort();
  }, [months]);

  const availableLanguages = useMemo(() => {
    const set = new Set<string>();
    for (const m of months) for (const mv of m.movies) if (mv.language) set.add(mv.language);
    const known = ORIGINAL_LANGUAGES.filter((l) => set.has(l.code));
    const extra = Array.from(set)
      .filter((c) => !ORIGINAL_LANGUAGES.some((l) => l.code === c))
      .map((c) => ({ code: c, name: c.toUpperCase() }));
    return [...known, ...extra].sort((a, b) => a.name.localeCompare(b.name));
  }, [months]);

  const filtered = useMemo(() => {
    return months
      .filter((m) => month === "all" || m.month === month)
      .map((m) => ({
        month: m.month,
        movies: m.movies
          .filter((mv) => genre === "all" || (mv.genres ?? []).includes(genre))
          .filter((mv) => lang === "all" || mv.language === lang)
          .filter((mv) => (mv.rating ?? 0) >= minRating)
          .sort((a, b) =>
            sort === "rating"
              ? (b.rating ?? 0) - (a.rating ?? 0)
              : sort === "title"
                ? a.title.localeCompare(b.title)
                : a.releaseDate.localeCompare(b.releaseDate),
          ),
      }))
      .filter((m) => m.movies.length > 0);
  }, [months, month, genre, lang, minRating, sort]);

  const total = filtered.reduce((n, m) => n + m.movies.length, 0);

  if (!months.length) {
    return <p className="text-muted-foreground">No {YEAR} releases found right now. Check back soon.</p>;
  }

  const selectClass =
    "rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary";

  return (
    <div className="space-y-12">
      <CalendarSchema months={filtered} />

      <section aria-label="Filter releases" className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1 text-xs text-muted-foreground">
          Country
          <select
            className={selectClass}
            value={country}
            onChange={(e) => {
              setCountry(e.target.value);
              setExpanded({});
            }}
          >
            <option value="">All countries</option>
            {COUNTRIES.map((c) => (
              <option key={c.code} value={c.code}>{c.name}</option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-xs text-muted-foreground">
          Language
          <select className={selectClass} value={lang} onChange={(e) => setLang(e.target.value)}>
            <option value="all">All languages</option>
            {availableLanguages.map((l) => (
              <option key={l.code} value={l.code}>{l.name}</option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-xs text-muted-foreground">
          Month
          <select
            className={selectClass}
            value={String(month)}
            onChange={(e) => setMonth(e.target.value === "all" ? "all" : Number(e.target.value))}
          >
            <option value="all">All months</option>
            {months.map((m) => (
              <option key={m.month} value={m.month}>{MONTHS[m.month - 1]}</option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-xs text-muted-foreground">
          Genre
          <select className={selectClass} value={genre} onChange={(e) => setGenre(e.target.value)}>
            <option value="all">All genres</option>
            {genres.map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-xs text-muted-foreground">
          Min rating
          <select
            className={selectClass}
            value={String(minRating)}
            onChange={(e) => setMinRating(Number(e.target.value))}
          >
            {[0, 5, 6, 7, 8].map((r) => (
              <option key={r} value={r}>{r === 0 ? "Any" : `${r}+`}</option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-xs text-muted-foreground">
          Sort by
          <select
            className={selectClass}
            value={sort}
            onChange={(e) => setSort(e.target.value as "date" | "rating" | "title")}
          >
            <option value="date">Release date</option>
            <option value="rating">Rating</option>
            <option value="title">Title (A–Z)</option>
          </select>
        </label>

        <p className="ml-auto text-sm text-muted-foreground" aria-live="polite">
          {total} movie{total === 1 ? "" : "s"}
        </p>
      </section>

      {month === "all" && (
        <nav aria-label="Jump to month" className="flex flex-wrap gap-2">
          {filtered.map((m) => (
            <a
              key={m.month}
              href={`#${MONTHS[m.month - 1]?.toLowerCase()}-${YEAR}`}
              className="rounded-full border border-border px-3 py-1 text-sm text-muted-foreground transition-colors hover:text-foreground hover:border-primary"
            >
              {MONTHS[m.month - 1]}
            </a>
          ))}
        </nav>
      )}

      {!filtered.length && (
        <p className="text-muted-foreground">No {YEAR} releases match these filters.</p>
      )}

      {filtered.map((m) => {
        const open = expanded[m.month] ?? false;
        const shown = open ? m.movies : m.movies.slice(0, PER_MONTH_PREVIEW);
        return (
          <section key={m.month} id={`${MONTHS[m.month - 1]?.toLowerCase()}-${YEAR}`} className="scroll-mt-24">
            <h2 className="text-2xl md:text-3xl font-bold mb-1">
              {MONTHS[m.month - 1]} {YEAR} Movie Releases
              {country ? ` in ${countryName(country)}` : ""}
            </h2>
            <p className="text-sm text-muted-foreground mb-4">
              {m.movies.length} release{m.movies.length === 1 ? "" : "s"}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {shown.map((movie) => (
                <LiveMovieCard key={movie.id} movie={movie} />
              ))}
            </div>
            {m.movies.length > PER_MONTH_PREVIEW && (
              <button
                type="button"
                onClick={() => setExpanded((prev) => ({ ...prev, [m.month]: !open }))}
                className="mt-4 rounded-full border border-border px-4 py-2 text-sm font-medium transition-colors hover:border-primary hover:text-primary"
              >
                {open
                  ? "Show less"
                  : `View all ${m.movies.length} ${MONTHS[m.month - 1]} releases`}
              </button>
            )}
          </section>
        );
      })}

      <p className="text-sm text-muted-foreground">
        Looking further ahead? Browse{" "}
        <Link to="/upcoming" className="text-primary hover:underline">
          upcoming movie trailers
        </Link>{" "}
        or the{" "}
        <Link to="/top-rated" className="text-primary hover:underline">
          top rated movies
        </Link>
        . Not sure what to watch? Try the{" "}
        <Link to="/movie-recommender" className="text-primary hover:underline">
          movie recommender
        </Link>
        .
      </p>
    </div>
  );
}

/** ItemList of Movie entities — valid Google rich-result markup for list pages. */
function CalendarSchema({ months }: { months: MonthBlock[] }) {
  const json = useMemo(() => {
    const movies = months.flatMap((m) => m.movies).slice(0, 100);
    if (!movies.length) return null;
    return JSON.stringify({
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: `New Movies ${YEAR} — Release Calendar`,
      numberOfItems: movies.length,
      itemListElement: movies.map((mv, i) => {
        const url = `${SITE}/movie/${movieSlug(mv.title, mv.releaseDate)}`;
        const movie: Record<string, unknown> = {
          "@type": "Movie",
          name: mv.title,
          url,
          ...(mv.poster ? { image: mv.poster } : {}),
          ...(mv.overview ? { description: mv.overview.slice(0, 300) } : {}),
          ...(mv.releaseDate ? { datePublished: mv.releaseDate } : {}),
          ...(mv.genres?.length ? { genre: mv.genres } : {}),
        };
        return { "@type": "ListItem", position: i + 1, item: movie };
      }),
    });
  }, [months]);

  if (!json) return null;
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

function GridSkeleton() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
      {Array.from({ length: 12 }).map((_, i) => (
        <div key={i} className="aspect-[2/3] rounded-xl bg-muted animate-pulse" />
      ))}
    </div>
  );
}
