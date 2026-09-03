import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { TopAd } from "@/components/TopAd";
import { SeriesGrid } from "@/components/SeriesGrid";
import { TV_GENRES } from "@/lib/tv-genres";

const BASE = "https://zapmovies.lovable.app";
const TITLE = "TV Series Guide: Popular, New & Top Rated Shows by Genre";
const DESC =
  "Discover TV series worth watching — popular shows, new episodes and top rated series across drama, comedy, crime, sci-fi, anime and documentary genres.";

export const Route = createFileRoute("/series/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: `${BASE}/series` }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: TITLE,
          description: DESC,
          url: `${BASE}/series`,
          hasPart: TV_GENRES.map((g) => ({
            "@type": "WebPage",
            name: `${g.label} TV series`,
            url: `${BASE}/series/${g.slug}`,
          })),
        }),
      },
    ],
  }),
  component: SeriesHub,
});

function SeriesHub() {
  return (
    <SiteLayout>
      <div className="container-page py-12">
        <nav className="text-sm text-muted-foreground mb-4" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-primary">Home</Link> <span>/</span>{" "}
          <span className="text-foreground">TV Series</span>
        </nav>

        <h1 className="text-3xl sm:text-5xl font-black tracking-tight">TV Series & Shows</h1>
        <p className="mt-3 max-w-3xl text-muted-foreground">
          Browse the most popular, newest and highest rated TV series across every genre, updated live from TMDB.
        </p>

        <TopAd />

        <div className="mt-8 flex flex-wrap gap-2">
          {TV_GENRES.map((g) => (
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

        <h2 className="mt-10 text-2xl font-black mb-5">Trending series right now</h2>
        <SeriesGrid />

        <p className="mt-12 text-muted-foreground">
          Want to know where a title streams?{" "}
          <Link to="/streaming" className="text-primary hover:underline">Check the streaming guide</Link>.
        </p>
      </div>
    </SiteLayout>
  );
}
