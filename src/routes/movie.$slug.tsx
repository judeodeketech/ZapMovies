import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Suspense } from "react";
import { ChevronRight, Star, Calendar, Clock, Award, DollarSign, Twitter, Facebook, Link as LinkIcon } from "lucide-react";
import { SiteLayout } from "@/components/SiteLayout";
import { LiveMovieCard } from "@/components/LiveMovieCard";
import { TrailerButton } from "@/components/TrailerButton";
import { WatchOnlineButton } from "@/components/WatchOnlineButton";
import { AdBanner } from "@/components/AdBanner";
import { Button } from "@/components/ui/button";
import { movieBySlugQuery, byGenreQuery, GENRE_NAME_TO_ID, personSlug } from "@/lib/api/movies-api";
import { toast } from "sonner";

const SITE = "https://zapmovies.lovable.app";

export const Route = createFileRoute("/movie/$slug")({
  loader: ({ context, params }) => context.queryClient.ensureQueryData(movieBySlugQuery(params.slug)),
  head: ({ params, loaderData }) => {
    const m = loaderData;
    if (!m) return {};
    const yearLabel = m.year || new Date().getFullYear();
    const title = `Watch ${m.title} (${yearLabel}) Official Trailer Free | ZapMovies`;
    const desc = `Watch the official ${m.title} (${yearLabel}) trailer in HD. Explore cast, synopsis, release date, IMDb rating${m.imdbRating ? ` (${m.imdbRating}/10)` : ""}, reviews and related movies on ZapMovies.`;
    const canonical = `${SITE}/movie/${params.slug}`;
    const ogImage = m.backdrop || m.poster;
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { name: "keywords", content: `${m.title} trailer, watch ${m.title} ${yearLabel} trailer, ${m.title} official trailer, ${m.title} full movie trailer, ${m.genreList.join(", ")} movies ${yearLabel}` },
        { property: "og:title", content: `${m.title} (${yearLabel}) — Official Trailer` },
        { property: "og:description", content: desc },
        { property: "og:type", content: "video.movie" },
        { property: "og:image", content: ogImage },
        { property: "og:image:width", content: "1280" },
        { property: "og:image:height", content: "720" },
        { property: "og:url", content: canonical },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: `${m.title} (${yearLabel}) — Official Trailer` },
        { name: "twitter:description", content: desc },
        { name: "twitter:image", content: ogImage },
      ],
      links: [{ rel: "canonical", href: canonical }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Movie",
            name: m.title,
            description: m.overview,
            image: m.poster,
            datePublished: m.releaseDate,
            director: { "@type": "Person", name: m.director },
            actor: m.cast.map((c) => ({ "@type": "Person", name: c })),
            genre: m.genreList,
            duration: m.runtime,
            aggregateRating: m.imdbRating
              ? { "@type": "AggregateRating", ratingValue: m.imdbRating, bestRating: 10, ratingCount: 1000 }
              : undefined,
            trailer: m.youtubeId
              ? {
                  "@type": "VideoObject",
                  name: `${m.title} Official Trailer`,
                  description: `Official trailer for ${m.title}`,
                  thumbnailUrl: m.backdrop || m.poster,
                  uploadDate: m.releaseDate || new Date().toISOString(),
                  embedUrl: `https://www.youtube.com/embed/${m.youtubeId}`,
                  contentUrl: `https://www.youtube.com/watch?v=${m.youtubeId}`,
                }
              : undefined,
          }),
        },
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
              { "@type": "ListItem", position: 2, name: "Movies", item: `${SITE}/movies` },
              { "@type": "ListItem", position: 3, name: m.title, item: canonical },
            ],
          }),
        },
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: [
              {
                "@type": "Question",
                name: `When is ${m.title} released?`,
                acceptedAnswer: { "@type": "Answer", text: m.releaseDate ? `${m.title} was released on ${new Date(m.releaseDate).toLocaleDateString("en-US", { dateStyle: "long" })}.` : `Release date for ${m.title} is to be announced.` },
              },
              {
                "@type": "Question",
                name: `Who directed ${m.title}?`,
                acceptedAnswer: { "@type": "Answer", text: `${m.title} was directed by ${m.director}.` },
              },
              {
                "@type": "Question",
                name: `Who stars in ${m.title}?`,
                acceptedAnswer: { "@type": "Answer", text: m.cast.length ? `${m.title} stars ${m.cast.slice(0, 5).join(", ")}.` : `Cast information for ${m.title} is being updated.` },
              },
              {
                "@type": "Question",
                name: `Where can I watch the ${m.title} trailer?`,
                acceptedAnswer: { "@type": "Answer", text: `You can watch the official ${m.title} trailer in HD on ZapMovies.` },
              },
              {
                "@type": "Question",
                name: `What is the IMDb rating of ${m.title}?`,
                acceptedAnswer: { "@type": "Answer", text: m.imdbRating ? `${m.title} has an IMDb rating of ${m.imdbRating}/10.` : `IMDb ratings for ${m.title} are still being collected.` },
              },
            ],
          }),
        },
      ],
    };
  },
  component: MoviePage,
  errorComponent: ({ error }) => (
    <SiteLayout>
      <div className="container-page py-32 text-center">
        <h1 className="text-3xl font-black">Couldn't load this movie</h1>
        <p className="text-muted-foreground mt-2">{error.message}</p>
        <Button asChild className="mt-6"><Link to="/movies">Browse all movies</Link></Button>
      </div>
    </SiteLayout>
  ),
  notFoundComponent: () => (
    <SiteLayout>
      <div className="container-page py-32 text-center">
        <h1 className="text-4xl font-black">Movie not found</h1>
        <Button asChild className="mt-6"><Link to="/">Back to home</Link></Button>
      </div>
    </SiteLayout>
  ),
});

function MoviePage() {
  const { slug } = Route.useParams();
  const { data: m } = useSuspenseQuery(movieBySlugQuery(slug));

  const share = (type: string) => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    if (type === "copy") {
      navigator.clipboard?.writeText(url);
      toast.success("Link copied to clipboard");
    } else if (type === "twitter") {
      window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(m.title)}&url=${encodeURIComponent(url)}`);
    } else if (type === "facebook") {
      window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`);
    }
  };

  const firstGenreSlug = (m.genreList[0] || "").toLowerCase();
  const relatedGenre = GENRE_NAME_TO_ID[firstGenreSlug] ? firstGenreSlug : "";
  const yearLabel = m.year || "";

  return (
    <SiteLayout>
      <div className="relative -mt-16 h-[60vh] min-h-[420px] overflow-hidden">
        {m.backdrop && <img src={m.backdrop} alt={`Watch ${m.title} Official Trailer ${yearLabel}`} className="absolute inset-0 h-full w-full object-cover opacity-40" />}
        <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, oklch(0.13 0.012 250 / 0.5), oklch(0.13 0.012 250) 90%)" }} />
      </div>

      <div className="container-page -mt-72 relative z-10">
        <nav className="flex items-center gap-1.5 text-sm text-muted-foreground mb-6" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-primary">Home</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link to="/movies" className="hover:text-primary">Movies</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-foreground truncate">{m.title}</span>
        </nav>

        <div className="grid md:grid-cols-[300px_minmax(0,1fr)] gap-8">
          <div className="mx-auto md:mx-0 w-full max-w-[300px]">
            {m.poster && <img src={m.poster} alt={`${m.title} ${yearLabel} movie poster`} className="rounded-2xl shadow-[var(--shadow-card)] w-full aspect-[2/3] object-cover" loading="eager" />}
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap gap-2 mb-3">
              {m.genreList.map((g) => {
                const gslug = g.toLowerCase().replace(/\s+/g, "-");
                const valid = GENRE_NAME_TO_ID[gslug] ? gslug : null;
                return valid ? (
                  <Link key={g} to="/category/$slug" params={{ slug: valid }} className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary hover:bg-primary/20">{g}</Link>
                ) : (
                  <span key={g} className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">{g}</span>
                );
              })}
            </div>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight">
              Watch {m.title} {yearLabel ? `(${yearLabel})` : ""} Official Trailer
            </h1>
            {m.tagline && <p className="mt-2 text-lg italic text-muted-foreground">{m.tagline}</p>}
            <div className="mt-4 flex flex-wrap items-center gap-5 text-sm">
              <span className="flex items-center gap-1.5 font-semibold">
                <Star className="h-4 w-4 fill-[var(--gold)] text-[var(--gold)]" />
                {m.imdbRating ?? m.rating} <span className="text-muted-foreground font-normal">/ 10 IMDb</span>
              </span>
              {m.releaseDate && (
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <Calendar className="h-4 w-4" /> {new Date(m.releaseDate).toLocaleDateString("en-US", { dateStyle: "long" })}
                </span>
              )}
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <Clock className="h-4 w-4" /> {m.runtime}
              </span>
              {m.metascore && m.metascore !== "N/A" && (
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <Award className="h-4 w-4" /> Metascore {m.metascore}
                </span>
              )}
            </div>

            <p className="mt-6 text-base md:text-lg text-foreground/85 leading-relaxed max-w-2xl">{m.overview}</p>

            <div className="mt-7 flex flex-wrap gap-3">
              {m.youtubeId && (
                <TrailerButton youtubeId={m.youtubeId} title={m.title} size="lg" className="h-12 px-6 font-semibold">
                  Watch Trailer
                </TrailerButton>
              )}
              <WatchOnlineButton size="lg" className="h-12 px-6 font-semibold" />
              <div className="flex items-center gap-1 rounded-full bg-card border border-border p-1">
                <button onClick={() => share("twitter")} aria-label="Share on Twitter" className="h-10 w-10 grid place-items-center rounded-full hover:bg-primary hover:text-primary-foreground transition-colors"><Twitter className="h-4 w-4" /></button>
                <button onClick={() => share("facebook")} aria-label="Share on Facebook" className="h-10 w-10 grid place-items-center rounded-full hover:bg-primary hover:text-primary-foreground transition-colors"><Facebook className="h-4 w-4" /></button>
                <button onClick={() => share("copy")} aria-label="Copy link" className="h-10 w-10 grid place-items-center rounded-full hover:bg-primary hover:text-primary-foreground transition-colors"><LinkIcon className="h-4 w-4" /></button>
              </div>
            </div>

            <div className="mt-10 grid sm:grid-cols-2 gap-x-8 gap-y-4 max-w-2xl">
              <div>
                <div className="text-xs uppercase tracking-wider text-muted-foreground">Director</div>
                <div className="text-sm font-medium mt-1">
                  {m.director && m.director !== "—" ? (
                    <Link to="/director/$slug" params={{ slug: personSlug(m.director) }} className="text-primary hover:underline">{m.director}</Link>
                  ) : "—"}
                </div>
              </div>
              <Detail label="Runtime" value={m.runtime} />
              {m.releaseDate && <Detail label="Release Date" value={new Date(m.releaseDate).toLocaleDateString("en-US", { dateStyle: "long" })} />}
              <Detail label="Genre" value={m.genreList.join(", ") || "—"} />
              {m.rated && m.rated !== "N/A" && <Detail label="Rated" value={m.rated} />}
              {m.boxOffice && m.boxOffice !== "N/A" && (
                <Detail label="Box Office" value={m.boxOffice} icon={<DollarSign className="h-3.5 w-3.5" />} />
              )}
              {m.awards && m.awards !== "N/A" && (
                <div className="sm:col-span-2"><Detail label="Awards" value={m.awards} /></div>
              )}
              <div className="sm:col-span-2">
                <div className="text-xs uppercase tracking-wider text-muted-foreground">Cast</div>
                <div className="text-sm font-medium mt-1 flex flex-wrap gap-x-1.5 gap-y-1">
                  {m.cast.length === 0 ? "—" : m.cast.map((name, i) => (
                    <span key={name}>
                      <Link to="/actor/$slug" params={{ slug: personSlug(name) }} className="text-primary hover:underline">{name}</Link>
                      {i < m.cast.length - 1 ? "," : ""}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {m.youtubeId && (
          <section className="mt-16">
            <h2 className="text-2xl font-black mb-5">{m.title} Official Trailer {yearLabel}</h2>
            <div className="aspect-video rounded-2xl overflow-hidden border border-border bg-black">
              <iframe
                className="w-full h-full"
                src={`https://www.youtube.com/embed/${m.youtubeId}?rel=0`}
                title={`Watch ${m.title} Official Trailer ${yearLabel}`}
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
                loading="lazy"
              />
            </div>
          </section>
        )}

        <AdBanner />

        <section className="mt-12 max-w-3xl" aria-label="Frequently asked questions">
          <h2 className="text-2xl font-black mb-5">Frequently Asked Questions about {m.title}</h2>
          <dl className="divide-y divide-border rounded-2xl border border-border bg-card">
            <FAQ q={`When is ${m.title} released?`} a={m.releaseDate ? `${m.title} was released on ${new Date(m.releaseDate).toLocaleDateString("en-US", { dateStyle: "long" })}.` : `Release date for ${m.title} is to be announced.`} />
            <FAQ q={`Who directed ${m.title}?`} a={`${m.title} was directed by ${m.director}.`} />
            <FAQ q={`Who stars in ${m.title}?`} a={m.cast.length ? `${m.title} stars ${m.cast.slice(0, 5).join(", ")}.` : `Cast information for ${m.title} is being updated.`} />
            <FAQ q={`Where can I watch the ${m.title} trailer?`} a={`You can watch the official ${m.title} trailer in HD on ZapMovies, free.`} />
            <FAQ q={`What is the IMDb rating of ${m.title}?`} a={m.imdbRating ? `${m.title} has an IMDb rating of ${m.imdbRating}/10.` : `IMDb ratings for ${m.title} are still being collected.`} />
          </dl>
        </section>


        {relatedGenre && (
          <Suspense fallback={null}>
            <Related slug={relatedGenre} excludeId={m.id} />
          </Suspense>
        )}
      </div>
    </SiteLayout>
  );
}

function Related({ slug, excludeId }: { slug: string; excludeId: number }) {
  const { data } = useSuspenseQuery(byGenreQuery(slug));
  const related = data.filter((d) => d.id !== excludeId).slice(0, 12);
  if (!related.length) return null;
  return (
    <section className="mt-4 mb-16">
      <h2 className="text-2xl font-black mb-5">Related Movies & Trailers</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {related.map((m) => <LiveMovieCard key={m.id} movie={m} />)}
      </div>
    </section>
  );
}

function Detail({ label, value, icon }: { label: string; value: string; icon?: React.ReactNode }) {
  return (
    <div>
      <div className="text-xs uppercase tracking-wider text-muted-foreground flex items-center gap-1">{icon}{label}</div>
      <div className="text-sm font-medium mt-1">{value}</div>
    </div>
  );
}
