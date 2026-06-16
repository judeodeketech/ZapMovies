import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ChevronRight } from "lucide-react";
import { SiteLayout } from "@/components/SiteLayout";
import { personBySlugQuery, type PersonDetail } from "@/lib/api/movies-api";
import { Button } from "@/components/ui/button";

const SITE = "https://zapmovies.lovable.app";

export const Route = createFileRoute("/actor/$slug")({
  loader: ({ context, params }) => context.queryClient.ensureQueryData(personBySlugQuery(params.slug, "actor")),
  head: ({ params, loaderData }) => buildHead("actor", params.slug, loaderData),
  component: () => <PersonPage role="actor" />,
  errorComponent: ({ error }) => (
    <SiteLayout>
      <div className="container-page py-32 text-center">
        <h1 className="text-3xl font-black">Actor not found</h1>
        <p className="text-muted-foreground mt-2">{error.message}</p>
        <Button asChild className="mt-6"><Link to="/movies">Browse movies</Link></Button>
      </div>
    </SiteLayout>
  ),
  notFoundComponent: () => (
    <SiteLayout>
      <div className="container-page py-32 text-center">
        <h1 className="text-3xl font-black">Actor not found</h1>
        <Button asChild className="mt-6"><Link to="/">Back home</Link></Button>
      </div>
    </SiteLayout>
  ),
});

export function buildHead(role: "actor" | "director", slug: string, p: PersonDetail | undefined) {
  if (!p) return {};
  const roleLabel = role === "director" ? "Director" : "Actor";
  const title = `${p.name} - ${roleLabel} Biography, Filmography & Movies | ZapMovies`;
  const desc = (p.biography || `Explore ${p.name}'s biography, filmography, top movies and trailers on ZapMovies.`).slice(0, 200);
  const canonical = `${SITE}/${role}/${slug}`;
  return {
    meta: [
      { title },
      { name: "description", content: desc },
      { property: "og:title", content: title },
      { property: "og:description", content: desc },
      { property: "og:type", content: "profile" },
      { property: "og:url", content: canonical },
      ...(p.profile ? [{ property: "og:image", content: p.profile }] : []),
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: desc },
      ...(p.profile ? [{ name: "twitter:image", content: p.profile }] : []),
    ],
    links: [{ rel: "canonical", href: canonical }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Person",
          name: p.name,
          description: p.biography || undefined,
          birthDate: p.birthday || undefined,
          deathDate: p.deathday || undefined,
          birthPlace: p.placeOfBirth || undefined,
          jobTitle: roleLabel,
          image: p.profile || undefined,
          url: canonical,
          sameAs: p.imdbId ? [`https://www.imdb.com/name/${p.imdbId}/`] : undefined,
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
            { "@type": "ListItem", position: 2, name: roleLabel + "s", item: `${SITE}/${role}s` },
            { "@type": "ListItem", position: 3, name: p.name, item: canonical },
          ],
        }),
      },
    ],
  };
}

export function PersonPage({ role }: { role: "actor" | "director" }) {
  const { slug } = Route.useParams();
  const { data: p } = useSuspenseQuery(personBySlugQuery(slug, role));
  const roleLabel = role === "director" ? "Director" : "Actor";
  const otherRolePath = role === "director" ? "/actor/$slug" : "/director/$slug";

  return (
    <SiteLayout>
      <div className="container-page py-10">
        <nav className="flex items-center gap-1.5 text-sm text-muted-foreground mb-6" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-primary">Home</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-foreground">{p.name}</span>
        </nav>

        <div className="grid md:grid-cols-[260px_minmax(0,1fr)] gap-8">
          <div>
            {p.profile ? (
              <img src={p.profile} alt={`${p.name} ${roleLabel} photo`} loading="eager" className="rounded-2xl w-full aspect-[2/3] object-cover shadow-[var(--shadow-card)]" />
            ) : (
              <div className="rounded-2xl w-full aspect-[2/3] bg-muted" />
            )}
          </div>
          <div className="min-w-0">
            <span className="inline-block rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary mb-3">{roleLabel}</span>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight">{p.name}</h1>
            <div className="mt-3 text-sm text-muted-foreground space-x-4">
              {p.birthday && <span>Born: {new Date(p.birthday).toLocaleDateString("en-US", { dateStyle: "long" })}</span>}
              {p.placeOfBirth && <span>· {p.placeOfBirth}</span>}
              {p.knownFor && <span>· Known for {p.knownFor}</span>}
            </div>
            {p.biography && (
              <p className="mt-6 text-base md:text-lg text-foreground/85 leading-relaxed max-w-3xl whitespace-pre-line">
                {p.biography}
              </p>
            )}
            <p className="mt-4 text-sm">
              Also explore <Link to={otherRolePath} params={{ slug: p.slug }} className="text-primary hover:underline">{p.name} as {role === "director" ? "actor" : "director"}</Link>.
            </p>
          </div>
        </div>

        <section className="mt-14">
          <h2 className="text-2xl font-black mb-5">Filmography</h2>
          {p.filmography.length === 0 ? (
            <p className="text-muted-foreground">No movies found.</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {p.filmography.map((m) => (
                <Link key={m.id} to="/movie/$slug" params={{ slug: m.slug }} className="block group">
                  {m.poster ? (
                    <img src={m.poster} alt={`${m.title} ${m.year} poster`} loading="lazy" className="rounded-lg w-full aspect-[2/3] object-cover group-hover:opacity-90" />
                  ) : (
                    <div className="rounded-lg w-full aspect-[2/3] bg-muted" />
                  )}
                  <div className="mt-2 text-sm font-medium line-clamp-2">{m.title}</div>
                  <div className="text-xs text-muted-foreground">{m.year || "—"}{m.character ? ` · ${m.character}` : m.job ? ` · ${m.job}` : ""}</div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </SiteLayout>
  );
}
