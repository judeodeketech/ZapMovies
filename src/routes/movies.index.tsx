import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQueries } from "@tanstack/react-query";
import { Suspense } from "react";
import { SiteLayout } from "@/components/SiteLayout";
import { LiveMovieCard } from "@/components/LiveMovieCard";
import { popularQuery, nowPlayingQuery, trendingQuery } from "@/lib/api/movies-api";
import { categories } from "@/lib/movies-data";

export const Route = createFileRoute("/movies/")({
  head: () => ({
    meta: [
      { title: "All Movies — Latest Trailers, Popular & Now Playing | ZapMovies" },
      { name: "description", content: "Browse the latest movies — popular, trending, and now playing. Watch official movie trailers, see ratings, cast and release dates on ZapMovies." },
      { property: "og:title", content: "All Movies | ZapMovies" },
      { property: "og:description", content: "Latest movie trailers, popular releases and now-playing films in cinemas." },
      { property: "og:url", content: "https://zapmovies.lovable.app/movies" },
    ],
    links: [{ rel: "canonical", href: "https://zapmovies.lovable.app/movies" }],
  }),
  component: MoviesIndex,
});

function MoviesIndex() {
  return (
    <SiteLayout>
      <div className="container-page py-10">
        <header className="mb-8">
          <h1 className="text-4xl md:text-5xl font-black tracking-tight">
            All <span className="text-gradient-red">Movies</span>
          </h1>
          <p className="text-muted-foreground mt-2">Watch official movie trailers online — popular, trending, and now playing.</p>
        </header>

        <div className="flex flex-wrap gap-2 mb-10">
          <Link to="/upcoming" className="rounded-full bg-card border border-border px-4 py-1.5 text-sm hover:border-primary hover:text-primary">Upcoming</Link>
          <Link to="/top-rated" className="rounded-full bg-card border border-border px-4 py-1.5 text-sm hover:border-primary hover:text-primary">Top Rated</Link>
          {categories.slice(0, 8).map((c) => (
            <Link key={c.slug} to="/category/$slug" params={{ slug: c.slug }} className="rounded-full bg-card border border-border px-4 py-1.5 text-sm hover:border-primary hover:text-primary">{c.name}</Link>
          ))}
        </div>

        <Suspense fallback={<Skel />}>
          <Sections />
        </Suspense>
      </div>
    </SiteLayout>
  );
}

function Sections() {
  const [popular, nowPlaying, trending] = useSuspenseQueries({
    queries: [popularQuery(), nowPlayingQuery(), trendingQuery()],
  });
  return (
    <div className="space-y-14">
      <Block title="Popular Movies" movies={popular.data} />
      <Block title="Now Playing" movies={nowPlaying.data} />
      <Block title="Trending This Week" movies={trending.data} />
    </div>
  );
}

function Block({ title, movies }: { title: string; movies: { id: number }[] & any }) {
  return (
    <section>
      <h2 className="text-2xl font-black mb-5">{title}</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {movies.map((m: any) => <LiveMovieCard key={m.id} movie={m} />)}
      </div>
    </section>
  );
}

function Skel() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
      {Array.from({ length: 12 }).map((_, i) => (
        <div key={i} className="aspect-[2/3] rounded-xl bg-muted animate-pulse" />
      ))}
    </div>
  );
}
