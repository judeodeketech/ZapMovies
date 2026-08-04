import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Suspense } from "react";
import { SiteLayout } from "@/components/SiteLayout";
import { LiveMovieCard } from "@/components/LiveMovieCard";
import { releaseCalendarQuery } from "@/lib/api/movies-api";

const YEAR = 2026;
const URL = "https://zapmovies.lovable.app/new-movies-2026";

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
    links: [{ rel: "canonical", href: URL }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: "https://zapmovies.lovable.app/" },
            { "@type": "ListItem", position: 2, name: "New Movies 2026", item: URL },
          ],
        }),
      },
    ],
  }),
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
        </header>
        <Suspense fallback={<GridSkeleton />}>
          <Calendar />
        </Suspense>
      </div>
    </SiteLayout>
  );
}

function Calendar() {
  const { data } = useSuspenseQuery(releaseCalendarQuery(YEAR));
  const months = Array.isArray(data) ? data : [];

  if (!months.length) {
    return <p className="text-muted-foreground">No {YEAR} releases found right now. Check back soon.</p>;
  }

  return (
    <div className="space-y-12">
      <nav aria-label="Jump to month" className="flex flex-wrap gap-2">
        {months.map((m) => (
          <a
            key={m.month}
            href={`#${MONTHS[m.month - 1]?.toLowerCase()}-${YEAR}`}
            className="rounded-full border border-border px-3 py-1 text-sm text-muted-foreground transition-colors hover:text-foreground hover:border-primary"
          >
            {MONTHS[m.month - 1]}
          </a>
        ))}
      </nav>

      {months.map((m) => (
        <section key={m.month} id={`${MONTHS[m.month - 1]?.toLowerCase()}-${YEAR}`} className="scroll-mt-24">
          <h2 className="text-2xl md:text-3xl font-bold mb-4">
            {MONTHS[m.month - 1]} {YEAR} Movie Releases
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {m.movies.map((movie) => (
              <LiveMovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        </section>
      ))}

      <p className="text-sm text-muted-foreground">
        Looking further ahead? Browse{" "}
        <Link to="/upcoming" className="text-primary hover:underline">
          upcoming movie trailers
        </Link>{" "}
        or the{" "}
        <Link to="/top-rated" className="text-primary hover:underline">
          top rated movies
        </Link>
        .
      </p>
    </div>
  );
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
