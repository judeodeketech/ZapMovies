import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { SiteLayout } from "@/components/SiteLayout";
import { MovieCard } from "@/components/MovieCard";
import { categories, getMoviesByCategory } from "@/lib/movies-data";

export const Route = createFileRoute("/category/$slug")({
  loader: ({ params }) => {
    const cat = categories.find((c) => c.slug === params.slug);
    if (!cat) throw notFound();
    return { cat, movies: getMoviesByCategory(cat.name) };
  },
  head: ({ loaderData }) => {
    const name = loaderData?.cat.name ?? "Movies";
    return {
      meta: [
        { title: `${name} Movies & Trailers | ZapMovies` },
        { name: "description", content: `Browse the best ${name.toLowerCase()} movie trailers, ratings and release dates on ZapMovies.` },
        { property: "og:title", content: `${name} Movies on ZapMovies` },
        { property: "og:description", content: `Discover top ${name.toLowerCase()} movie trailers.` },
      ],
      links: [{ rel: "canonical", href: `/category/${loaderData?.cat.slug ?? ""}` }],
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
  const { cat, movies } = Route.useLoaderData();
  return (
    <SiteLayout>
      <div className="container-page pt-10">
        <nav className="flex items-center gap-1.5 text-sm text-muted-foreground mb-5">
          <Link to="/" className="hover:text-primary">Home</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span>Category</span>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-foreground">{cat.name}</span>
        </nav>

        <header className="mb-10">
          <h1 className="text-4xl md:text-5xl font-black tracking-tight">
            <span className="text-gradient-red">{cat.name}</span> Movies
          </h1>
          <p className="text-muted-foreground mt-2">{movies.length} trailers in this category</p>
        </header>

        {/* Filter pills */}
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

        {movies.length === 0 ? (
          <div className="py-20 text-center text-muted-foreground">No trailers in this category yet — check back soon.</div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {movies.map((m: import("@/lib/movies-data").Movie) => <MovieCard key={m.slug} movie={m} />)}
          </div>
        )}
      </div>
    </SiteLayout>
  );
}
