import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { ChevronRight, Loader2 } from "lucide-react";
import { SiteLayout } from "@/components/SiteLayout";
import { MovieCard } from "@/components/MovieCard";
import { LiveMovieCard } from "@/components/LiveMovieCard";
import { categories, getMoviesByCategory } from "@/lib/movies-data";
import { GENRE_NAME_TO_ID } from "@/lib/api/movies-api";
import { getCachedDiscoverByGenre } from "@/lib/api/tmdb-cache.functions";

export const Route = createFileRoute("/category/$slug")({
  loader: ({ params }) => {
    const cat = categories.find((c) => c.slug === params.slug);
    if (!cat) throw notFound();
    return { cat, staticMovies: getMoviesByCategory(cat.name) };
  },
  head: ({ params, loaderData }) => {
    const name = loaderData?.cat.name ?? "Movies";
    const canonical = `https://zapmovies.lovable.app/category/${params.slug}`;
    const desc = params.slug === "k-drama"
      ? "Watch the newest Korean movie and K-Drama trailers, updated every hour — fresh releases, ratings, cast and where to watch on ZapMovies."
      : `Discover the latest ${name} movies, official trailers, release dates, reviews, ratings, and upcoming blockbuster films on Zap Movies.`;
    return {
      meta: [
        { title: `${name} Movies & Trailers — Latest Releases | ZapMovies` },
        { name: "description", content: desc },
        { name: "keywords", content: `${name.toLowerCase()} movies, ${name.toLowerCase()} trailers, latest ${name.toLowerCase()} films, watch ${name.toLowerCase()} movies online` },
        { property: "og:title", content: `${name} Movies on ZapMovies` },
        { property: "og:description", content: desc },
        { property: "og:url", content: canonical },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: `${name} Movies | ZapMovies` },
        { name: "twitter:description", content: desc },
      ],
      links: [{ rel: "canonical", href: canonical }],
      scripts: [{
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: `${name} Movies`,
          description: desc,
          url: canonical,
        }),
      }],
    };
  },
  component: CategoryPage,
  notFoundComponent: () => (
    <SiteLayout>
      <div className="container-page py-32 text-center">
        <h1 className="text-3xl font-black">Category not found</h1>
      </div>
    </SiteLayout>
  ),
});

function CategoryPage() {
  const { cat, staticMovies } = Route.useLoaderData();
  const hasLive = !!GENRE_NAME_TO_ID[cat.slug] || cat.slug === "k-drama";

  return (
    <SiteLayout>
      <div className="container-page pt-10">
        <nav className="flex items-center gap-1.5 text-sm text-muted-foreground mb-5">
          <Link to="/" className="hover:text-primary">Home</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link to="/movies" className="hover:text-primary">Movies</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-foreground">{cat.name}</span>
        </nav>

        <header className="mb-10">
          <h1 className="text-4xl md:text-5xl font-black tracking-tight">
            <span className="text-gradient-red">{cat.name}</span> Movies
          </h1>
          <p className="text-muted-foreground mt-2">
            {cat.slug === "k-drama"
              ? "Fresh Korean movie and K-Drama trailers, refreshed every hour."
              : `Latest ${cat.name.toLowerCase()} movie trailers, ratings and release dates.`}
          </p>
        </header>

        <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-4 mb-6">
          {categories.map((c) => (
            <Link
              key={c.slug}
              to="/category/$slug"
              params={{ slug: c.slug }}
              className={`shrink-0 rounded-full px-4 py-1.5 text-sm border transition-colors ${
                c.slug === cat.slug
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card border-border hover:border-primary hover:text-primary"
              }`}
            >
              {c.name}
            </Link>
          ))}
        </div>

        {staticMovies.length > 0 && (
          <section className="mb-12">
            <h2 className="text-xl font-bold mb-4">Featured {cat.name}</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {staticMovies.map((m: import("@/lib/movies-data").Movie) => <MovieCard key={m.slug} movie={m} />)}
            </div>
          </section>
        )}

        {hasLive ? (
          <LiveSection slug={cat.slug} name={cat.name} />
        ) : staticMovies.length === 0 ? (
          <div className="py-20 text-center text-muted-foreground">No trailers in this category yet — check back soon.</div>
        ) : null}
      </div>
    </SiteLayout>
  );
}

function LiveSection({ slug, name }: { slug: string; name: string }) {
  const q = useInfiniteQuery({
    queryKey: ["tmdb", "discover", slug],
    initialPageParam: 1,
    queryFn: ({ pageParam }) => getCachedDiscoverByGenre({ data: { genre: slug, page: pageParam as number } }),
    getNextPageParam: (last) => (last.page < last.totalPages ? last.page + 1 : undefined),
    staleTime: slug === "k-drama" ? 30 * 60 * 1000 : 60 * 60 * 1000,
  });

  const sentinel = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!sentinel.current) return;
    const obs = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && q.hasNextPage && !q.isFetchingNextPage) {
        q.fetchNextPage();
      }
    }, { rootMargin: "400px" });
    obs.observe(sentinel.current);
    return () => obs.disconnect();
  }, [q]);

  const all = q.data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <section className="mb-12">
      <h2 className="text-xl font-bold mb-4">{slug === "k-drama" ? "Newest K-Drama & Korean Releases" : `Popular ${name} Movies`}</h2>
      {q.isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="aspect-[2/3] rounded-xl bg-muted animate-pulse" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {all.map((m) => <LiveMovieCard key={`${m.id}`} movie={m} />)}
          </div>
          <div ref={sentinel} className="h-12 mt-8 grid place-items-center">
            {q.isFetchingNextPage && <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />}
            {!q.hasNextPage && all.length > 0 && (
              <p className="text-xs text-muted-foreground">You've reached the end.</p>
            )}
          </div>
        </>
      )}
    </section>
  );
}
