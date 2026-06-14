import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Suspense } from "react";
import { SiteLayout } from "@/components/SiteLayout";
import { LiveMovieCard } from "@/components/LiveMovieCard";
import { topRatedQuery } from "@/lib/api/movies-api";

export const Route = createFileRoute("/top-rated")({
  head: () => ({
    meta: [
      { title: "Top Rated Movies — Best Films to Watch | ZapMovies" },
      { name: "description", content: "Browse the top rated movies of all time. The highest IMDb-rated films with official trailers, ratings, cast and reviews on ZapMovies." },
      { property: "og:title", content: "Top Rated Movies | ZapMovies" },
      { property: "og:description", content: "The best movies ever made — top rated trailers, ratings, and reviews." },
      { property: "og:url", content: "https://zapmovies.lovable.app/top-rated" },
    ],
    links: [{ rel: "canonical", href: "https://zapmovies.lovable.app/top-rated" }],
  }),
  component: TopRatedPage,
});

function TopRatedPage() {
  return (
    <SiteLayout>
      <div className="container-page py-10">
        <header className="mb-8">
          <h1 className="text-4xl md:text-5xl font-black tracking-tight">
            <span className="text-gradient-red">Top Rated</span> Movies
          </h1>
          <p className="text-muted-foreground mt-2">The highest-rated films of all time.</p>
        </header>
        <Suspense fallback={<div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">{Array.from({length:12}).map((_,i)=><div key={i} className="aspect-[2/3] rounded-xl bg-muted animate-pulse" />)}</div>}>
          <Grid />
        </Suspense>
      </div>
    </SiteLayout>
  );
}

function Grid() {
  const { data } = useSuspenseQuery(topRatedQuery());
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
      {data.map((m) => <LiveMovieCard key={m.id} movie={m} />)}
    </div>
  );
}
