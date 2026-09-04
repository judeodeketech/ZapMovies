import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ChevronRight, Calendar, MapPin, Star } from "lucide-react";
import { SiteLayout } from "@/components/SiteLayout";
import { LiveMovieCard } from "@/components/LiveMovieCard";
import { Button } from "@/components/ui/button";
import { AdBanner } from "@/components/AdBanner";
import { personBySlugQuery } from "@/lib/api/movies-api";

const SITE = "https://zapmovies.lovable.app";

export const Route = createFileRoute("/actor/$slug")({
  loader: ({ context, params }) => context.queryClient.ensureQueryData(personBySlugQuery(params.slug)),
  head: ({ params, loaderData }) => {
    const p = loaderData;
    if (!p) return {};
    const title = `${p.name} — Biography, Filmography & Upcoming Movies | ZapMovies`;
    const desc = `${p.name} biography, complete filmography, upcoming movie releases and photos. ${p.biography ? p.biography.slice(0, 140) : ""}`.trim();
    const canonical = `${SITE}/actor/${params.slug}`;
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:image", content: p.profile },
        { property: "og:url", content: canonical },
      ],
      links: [{ rel: "canonical", href: canonical }],
      scripts: [{
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Person",
          name: p.name,
          image: p.profile,
          birthDate: p.birthday ?? undefined,
          deathDate: p.deathday ?? undefined,
          birthPlace: p.placeOfBirth ?? undefined,
          description: p.biography,
          url: canonical,
        }),
      }],
    };
  },
  component: ActorPage,
  errorComponent: ({ error }) => (
    <SiteLayout>
      <div className="container-page py-32 text-center">
        <h1 className="text-3xl font-black">Couldn't load this person</h1>
        <p className="text-muted-foreground mt-2">{error.message}</p>
        <Button asChild className="mt-6"><Link to="/">Back to home</Link></Button>
      </div>
    </SiteLayout>
  ),
});

function ActorPage() {
  const { slug } = Route.useParams();
  const { data: p } = useSuspenseQuery(personBySlugQuery(slug));

  return (
    <SiteLayout>
      <div className="container-page pt-8">
        <nav className="flex items-center gap-1.5 text-sm text-muted-foreground mb-6" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-primary">Home</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-foreground truncate">{p.name}</span>
        </nav>

        <AdBanner className="mb-8" />

        <div className="grid md:grid-cols-[280px_minmax(0,1fr)] gap-8">
          <div className="mx-auto md:mx-0 w-full max-w-[280px]">
            {p.profile ? (
              <img src={p.profile} alt={p.name} className="rounded-2xl shadow-[var(--shadow-card)] w-full aspect-[2/3] object-cover" loading="eager" />
            ) : (
              <div className="w-full aspect-[2/3] rounded-2xl bg-muted grid place-items-center text-muted-foreground">No photo</div>
            )}
          </div>

          <div className="min-w-0">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 text-primary px-3 py-1 text-xs font-semibold uppercase tracking-wider mb-3">
              <Star className="h-3 w-3" /> {p.knownFor}
            </div>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight">{p.name}</h1>
            <div className="mt-4 flex flex-wrap items-center gap-5 text-sm text-muted-foreground">
              {p.birthday && (
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-4 w-4" /> Born {new Date(p.birthday).toLocaleDateString("en-US", { dateStyle: "long" })}
                </span>
              )}
              {p.deathday && (
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-4 w-4" /> Died {new Date(p.deathday).toLocaleDateString("en-US", { dateStyle: "long" })}
                </span>
              )}
              {p.placeOfBirth && (
                <span className="flex items-center gap-1.5">
                  <MapPin className="h-4 w-4" /> {p.placeOfBirth}
                </span>
              )}
            </div>

            {p.biography && (
              <div className="mt-6 max-w-3xl">
                <h2 className="text-xl font-black mb-2">Biography</h2>
                <p className="text-foreground/85 leading-relaxed whitespace-pre-line">{p.biography}</p>
              </div>
            )}
          </div>
        </div>

        {p.upcoming.length > 0 && (
          <section className="mt-14">
            <h2 className="text-2xl font-black mb-5">Upcoming Movies</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {p.upcoming.map((m) => <LiveMovieCard key={m.id} movie={m} />)}
            </div>
          </section>
        )}

        {p.filmography.length > 0 && (
          <section className="mt-14 mb-16">
            <h2 className="text-2xl font-black mb-5">Filmography</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {p.filmography.map((m) => <LiveMovieCard key={m.id} movie={m} />)}
            </div>
          </section>
        )}
      </div>
    </SiteLayout>
  );
}
