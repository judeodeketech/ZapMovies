import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { TopAd } from "@/components/TopAd";
import { StreamingBrowser } from "@/components/StreamingBrowser";
import { activePlatforms, platformBySlug, STREAMING_GENRES } from "@/lib/streaming-platforms";

const BASE = "https://zapmovies.lovable.app";

export const Route = createFileRoute("/streaming/$platform/")({
  loader: ({ params }) => {
    const platform = platformBySlug(params.platform);
    if (!platform) throw notFound();
    return { platform };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Streaming service not found" }, { name: "robots", content: "noindex" }] };
    }
    const p = loaderData.platform;
    return {
      meta: [
        { title: p.seoTitle },
        { name: "description", content: p.seoDescription },
        { property: "og:title", content: p.seoTitle },
        { property: "og:description", content: p.seoDescription },
        { property: "og:type", content: "website" },
        { property: "og:image", content: p.logo },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:image", content: p.logo },
      ],
      links: [{ rel: "canonical", href: `${BASE}/streaming/${p.slug}` }],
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
            ],
          }),
        },
      ],
    };
  },
  component: PlatformPage,
  notFoundComponent: () => (
    <SiteLayout>
      <div className="container-page py-24 text-center">
        <h1 className="text-3xl font-black">Streaming service not found</h1>
        <Link to="/streaming" className="mt-6 inline-block text-primary hover:underline">Browse all services</Link>
      </div>
    </SiteLayout>
  ),
});

function PlatformPage() {
  const { platform } = Route.useLoaderData();
  const others = activePlatforms().filter((p) => p.slug !== platform.slug).slice(0, 8);

  return (
    <SiteLayout>
      <div className="container-page py-12">
        <nav className="text-sm text-muted-foreground mb-4" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-primary">Home</Link> <span>/</span>{" "}
          <Link to="/streaming" className="hover:text-primary">Streaming</Link> <span>/</span>{" "}
          <span className="text-foreground">{platform.name}</span>
        </nav>

        <div className="flex items-center gap-4">
          <img src={platform.logo} alt={`${platform.name} logo`} className="h-14 w-14 rounded-xl object-cover" />
          <div>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight">{platform.name} Movies & Shows</h1>
            <p className="text-sm text-muted-foreground mt-1">{platform.description}</p>
          </div>
        </div>

        <TopAd />

        <div className="mt-8">
          <StreamingBrowser platform={platform} />
        </div>

        <section className="mt-14">
          <h2 className="text-xl font-black mb-4">{platform.name} movies by genre</h2>
          <div className="flex flex-wrap gap-2">
            {STREAMING_GENRES.map((g) => (
              <Link
                key={g.slug}
                to="/streaming/$platform/$genre"
                params={{ platform: platform.slug, genre: g.slug }}
                className="rounded-full border border-border px-4 py-2 text-sm hover:border-primary/60 hover:text-primary"
              >
                {g.label} movies on {platform.name}
              </Link>
            ))}
          </div>
        </section>

        <section className="mt-12">
          <h2 className="text-xl font-black mb-4">Other streaming services</h2>
          <div className="flex flex-wrap gap-2">
            {others.map((p) => (
              <Link
                key={p.slug}
                to="/streaming/$platform"
                params={{ platform: p.slug }}
                className="rounded-full border border-border px-4 py-2 text-sm hover:border-primary/60 hover:text-primary"
              >
                {p.name}
              </Link>
            ))}
          </div>
        </section>
      </div>
    </SiteLayout>
  );
}
