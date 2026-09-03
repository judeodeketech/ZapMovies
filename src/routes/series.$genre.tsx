import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { TopAd } from "@/components/TopAd";
import { SeriesGrid } from "@/components/SeriesGrid";
import { TV_GENRES, tvGenreBySlug } from "@/lib/tv-genres";

const BASE = "https://zapmovies.lovable.app";

export const Route = createFileRoute("/series/$genre")({
  loader: ({ params }) => {
    const genre = tvGenreBySlug(params.genre);
    if (!genre) throw notFound();
    return { genre };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Genre not found" }, { name: "robots", content: "noindex" }] };
    }
    const g = loaderData.genre;
    const title = `Best ${g.label} TV Series to Watch (${new Date().getFullYear()})`;
    return {
      meta: [
        { title },
        { name: "description", content: g.description },
        { property: "og:title", content: title },
        { property: "og:description", content: g.description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [{ rel: "canonical", href: `${BASE}/series/${g.slug}` }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: BASE },
              { "@type": "ListItem", position: 2, name: "TV Series", item: `${BASE}/series` },
              { "@type": "ListItem", position: 3, name: g.label, item: `${BASE}/series/${g.slug}` },
            ],
          }),
        },
      ],
    };
  },
  component: SeriesGenrePage,
  notFoundComponent: () => (
    <SiteLayout>
      <div className="container-page py-24 text-center">
        <h1 className="text-3xl font-black">Genre not found</h1>
        <Link to="/series" className="mt-6 inline-block text-primary hover:underline">Browse all series</Link>
      </div>
    </SiteLayout>
  ),
});

function SeriesGenrePage() {
  const { genre } = Route.useLoaderData();

  return (
    <SiteLayout>
      <div className="container-page py-12">
        <nav className="text-sm text-muted-foreground mb-4" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-primary">Home</Link> <span>/</span>{" "}
          <Link to="/series" className="hover:text-primary">TV Series</Link> <span>/</span>{" "}
          <span className="text-foreground">{genre.label}</span>
        </nav>

        <h1 className="text-3xl sm:text-4xl font-black tracking-tight">{genre.label} TV Series</h1>
        <p className="mt-3 max-w-3xl text-muted-foreground">{genre.description}</p>

        <TopAd />

        <div className="mt-8">
          <SeriesGrid genreId={genre.tmdbId} />
        </div>

        <section className="mt-14">
          <h2 className="text-xl font-black mb-4">More series genres</h2>
          <div className="flex flex-wrap gap-2">
            {TV_GENRES.filter((g) => g.slug !== genre.slug).map((g) => (
              <Link
                key={g.slug}
                to="/series/$genre"
                params={{ genre: g.slug }}
                className="rounded-full border border-border px-4 py-2 text-sm hover:border-primary/60 hover:text-primary"
              >
                {g.label} series
              </Link>
            ))}
          </div>
        </section>
      </div>
    </SiteLayout>
  );
}
