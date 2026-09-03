import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { TopAd } from "@/components/TopAd";
import { StreamingBrowser } from "@/components/StreamingBrowser";
import { genreBySlug, platformBySlug, STREAMING_GENRES } from "@/lib/streaming-platforms";

const BASE = "https://zapmovies.lovable.app";

export const Route = createFileRoute("/streaming/$platform/$genre")({
  loader: ({ params }) => {
    const platform = platformBySlug(params.platform);
    const genre = genreBySlug(params.genre);
    if (!platform || !genre) throw notFound();
    return { platform, genre };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Page not found" }, { name: "robots", content: "noindex" }] };
    }
    const { platform: p, genre: g } = loaderData;
    const title = `Best ${g.label} Movies on ${p.name} (${new Date().getFullYear()})`;
    const desc = `Browse ${g.label.toLowerCase()} movies streaming on ${p.name} right now — trailers, ratings, release years and new additions, updated from TMDB.`;
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "website" },
        { property: "og:image", content: p.logo },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:image", content: p.logo },
      ],
      links: [{ rel: "canonical", href: `${BASE}/streaming/${p.slug}/${g.slug}` }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: BASE },
              { "@type": "ListItem", position: 2, name: "Streaming", item: `${BASE}/streaming` },
              { "@type": "ListItem", position: 3, name: p.name, item: `${BASE}/streaming/${p.slug}` },
              { "@type": "ListItem", position: 4, name: g.label, item: `${BASE}/streaming/${p.slug}/${g.slug}` },
            ],
          }),
        },
      ],
    };
  },
  component: PlatformGenrePage,
  notFoundComponent: () => (
    <SiteLayout>
      <div className="container-page py-24 text-center">
        <h1 className="text-3xl font-black">Page not found</h1>
        <Link to="/streaming" className="mt-6 inline-block text-primary hover:underline">Browse all services</Link>
      </div>
    </SiteLayout>
  ),
});

function PlatformGenrePage() {
  const { platform, genre } = Route.useLoaderData();

  return (
    <SiteLayout>
      <div className="container-page py-12">
        <nav className="text-sm text-muted-foreground mb-4" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-primary">Home</Link> <span>/</span>{" "}
          <Link to="/streaming" className="hover:text-primary">Streaming</Link> <span>/</span>{" "}
          <Link to="/streaming/$platform" params={{ platform: platform.slug }} className="hover:text-primary">
            {platform.name}
          </Link>{" "}
          <span>/</span> <span className="text-foreground">{genre.label}</span>
        </nav>

        <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
          {genre.label} Movies on {platform.name}
        </h1>
        <p className="mt-3 max-w-3xl text-muted-foreground">
          Every {genre.label.toLowerCase()} title currently streaming on {platform.name}, with trailers, ratings and
          release dates. Switch region to see your local catalogue.
        </p>

        <TopAd />

        <div className="mt-8">
          <StreamingBrowser platform={platform} genreId={genre.tmdbId} genreLabel={genre.label} />
        </div>

        <section className="mt-14">
          <h2 className="text-xl font-black mb-4">More {platform.name} genres</h2>
          <div className="flex flex-wrap gap-2">
            {STREAMING_GENRES.filter((g) => g.slug !== genre.slug).map((g) => (
              <Link
                key={g.slug}
                to="/streaming/$platform/$genre"
                params={{ platform: platform.slug, genre: g.slug }}
                className="rounded-full border border-border px-4 py-2 text-sm hover:border-primary/60 hover:text-primary"
              >
                {g.label} on {platform.name}
              </Link>
            ))}
          </div>
        </section>
      </div>
    </SiteLayout>
  );
}
