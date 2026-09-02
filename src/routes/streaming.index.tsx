import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { TopAd } from "@/components/TopAd";
import { AdBanner } from "@/components/AdBanner";
import { activePlatforms, STREAMING_GENRES } from "@/lib/streaming-platforms";

const BASE = "https://zapmovies.lovable.app";
const TITLE = "What's Streaming Now: Movies on Netflix, Prime, Disney+ & More";
const DESC =
  "Find what to watch tonight. Browse new and popular movies streaming on Netflix, Prime Video, Disney+, Max, Hulu, Apple TV+ and 20+ services by genre and country.";

export const Route = createFileRoute("/streaming/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: `${BASE}/streaming` }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: TITLE,
          description: DESC,
          url: `${BASE}/streaming`,
          hasPart: activePlatforms().map((p) => ({
            "@type": "WebPage",
            name: `${p.name} movies`,
            url: `${BASE}/streaming/${p.slug}`,
          })),
        }),
      },
    ],
  }),
  component: StreamingHub,
});

function StreamingHub() {
  const platforms = activePlatforms();

  return (
    <SiteLayout>
      <div className="container-page py-12">
        <nav className="text-sm text-muted-foreground mb-4" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-primary">Home</Link> <span>/</span>{" "}
          <span className="text-foreground">Streaming</span>
        </nav>

        <h1 className="text-3xl sm:text-5xl font-black tracking-tight">Where to Watch: Streaming Guide</h1>
        <p className="mt-3 max-w-3xl text-muted-foreground">
          Pick a service to see what's new, what's popular and what's coming soon — with trailers, ratings and
          genre filters for every catalogue.
        </p>

        <TopAd />

        <h2 className="mt-10 text-2xl font-black">Streaming services</h2>
        <div className="mt-5 grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
          {platforms.map((p) => (
            <Link
              key={p.slug}
              to="/streaming/$platform"
              params={{ platform: p.slug }}
              className="group rounded-xl border border-border bg-card p-4 hover:border-primary/50 transition-colors"
              aria-label={`${p.name} movies and shows`}
            >
              <div className="flex items-center gap-3">
                <img src={p.logo} alt={`${p.name} logo`} className="h-10 w-10 rounded-lg object-cover" loading="lazy" />
                <span className="font-bold leading-tight">{p.name}</span>
              </div>
              <p className="mt-3 text-xs text-muted-foreground line-clamp-3">{p.description}</p>
            </Link>
          ))}
        </div>

        <AdBanner />

        <h2 className="mt-10 text-2xl font-black">Browse streaming by genre</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {STREAMING_GENRES.map((g) => (
            <Link
              key={g.slug}
              to="/streaming/$platform/$genre"
              params={{ platform: "netflix", genre: g.slug }}
              className="rounded-full border border-border px-4 py-2 text-sm hover:border-primary/60 hover:text-primary transition-colors"
            >
              {g.label} on Netflix
            </Link>
          ))}
        </div>

        <h2 className="mt-10 text-2xl font-black">TV series</h2>
        <p className="mt-2 text-muted-foreground">
          Looking for shows instead?{" "}
          <Link to="/series" className="text-primary hover:underline">Browse popular TV series by genre</Link>.
        </p>
      </div>
    </SiteLayout>
  );
}
