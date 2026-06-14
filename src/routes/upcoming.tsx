import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Suspense } from "react";
import { SiteLayout } from "@/components/SiteLayout";
import { LiveMovieCard } from "@/components/LiveMovieCard";
import { upcomingQuery } from "@/lib/api/movies-api";

export const Route = createFileRoute("/upcoming")({
  head: () => ({
    meta: [
      { title: "Upcoming Movies & Trailers — Releasing Soon | ZapMovies" },
      { name: "description", content: "Discover upcoming movies releasing this month. Watch official trailers, see release dates, ratings and cast for the next big blockbusters on ZapMovies." },
      { property: "og:title", content: "Upcoming Movies — Releasing Soon | ZapMovies" },
      { property: "og:description", content: "The latest upcoming movie trailers, release dates and previews — updated daily." },
      { property: "og:url", content: "https://zapmovies.lovable.app/upcoming" },
    ],
    links: [{ rel: "canonical", href: "https://zapmovies.lovable.app/upcoming" }],
  }),
  component: UpcomingPage,
});

function UpcomingPage() {
  return (
    <SiteLayout>
      <div className="container-page py-10">
        <header className="mb-8">
          <h1 className="text-4xl md:text-5xl font-black tracking-tight">
            <span className="text-gradient-red">Upcoming</span> Movies
          </h1>
          <p className="text-muted-foreground mt-2">Fresh trailers and release dates for movies coming soon.</p>
        </header>
        <Suspense fallback={<GridSkeleton />}>
          <UpcomingGrid />
        </Suspense>
      </div>
    </SiteLayout>
  );
}

function UpcomingGrid() {
  const { data } = useSuspenseQuery(upcomingQuery());
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
      {data.map((m) => <LiveMovieCard key={m.id} movie={m} />)}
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
