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
import { movieDetailQuery, byGenreQuery, GENRE_NAME_TO_ID } from "@/lib/api/movies-api";
import { toast } from "sonner";

export const Route = createFileRoute("/movies/tmdb/$id")({
  loader: ({ context, params }) => context.queryClient.ensureQueryData(movieDetailQuery(params.id)),
  head: ({ params, loaderData }) => {
    const m = loaderData;
    if (!m) return {};
    const desc = `Watch the official ${m.title} trailer, explore cast details, release dates, ratings, reviews, and the latest movie updates on Zap Movies.`;
    const canonical = `https://zapmovies.lovable.app/movies/tmdb/${params.id}`;
    return {
      meta: [
        { title: `${m.title} (${m.year || ""}) — Official Trailer, Cast & Reviews | ZapMovies` },
        { name: "description", content: desc },
        { name: "keywords", content: `${m.title} trailer, watch ${m.title} online, ${m.title} cast, ${m.title} review, ${m.genreList.join(", ")} movies` },
        { property: "og:title", content: `${m.title} — Watch Trailer on ZapMovies` },
        { property: "og:description", content: desc },
        { property: "og:type", content: "video.movie" },
        { property: "og:image", content: m.backdrop || m.poster },
        { property: "og:url", content: canonical },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: `${m.title} — Official Trailer` },
        { name: "twitter:description", content: desc },
        { name: "twitter:image", content: m.backdrop || m.poster },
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
            aggregateRating: m.imdbRating
              ? { "@type": "AggregateRating", ratingValue: m.imdbRating, bestRating: 10, ratingCount: 1000 }
              : undefined,
          }),
        },
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: "https://zapmovies.lovable.app/" },
              { "@type": "ListItem", position: 2, name: "Movies", item: "https://zapmovies.lovable.app/movies" },
              { "@type": "ListItem", position: 3, name: m.title, item: canonical },
            ],
          }),
        },
      ],
    };
  },
  component: TmdbMoviePage,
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

function TmdbMoviePage() {
  const { id } = Route.useParams();
  const { data: m } = useSuspenseQuery(movieDetailQuery(id));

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

  return (
    <SiteLayout>
      <div className="relative -mt-16 h-[60vh] min-h-[420px] overflow-hidden">
        {m.backdrop && <img src={m.backdrop} alt="" className="absolute inset-0 h-full w-full object-cover opacity-40" />}
        <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, oklch(0.13 0.012 250 / 0.5), oklch(0.13 0.012 250) 90%)" }} />
      </div>

      <div className="container-page -mt-72 relative z-10">
        <nav className="flex items-center gap-1.5 text-sm text-muted-foreground mb-6">
          <Link to="/" className="hover:text-primary">Home</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link to="/movies" className="hover:text-primary">Movies</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-foreground truncate">{m.title}</span>
        </nav>

        <div className="grid md:grid-cols-[300px_minmax(0,1fr)] gap-8">
          <div className="mx-auto md:mx-0 w-full max-w-[300px]">
            {m.poster && <img src={m.poster} alt={m.title} className="rounded-2xl shadow-[var(--shadow-card)] w-full aspect-[2/3] object-cover" />}
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap gap-2 mb-3">
              {m.genreList.map((g) => {
                const slug = g.toLowerCase().replace(/\s+/g, "-");
                const validSlug = GENRE_NAME_TO_ID[slug] ? slug : null;
                return validSlug ? (
                  <Link key={g} to="/category/$slug" params={{ slug: validSlug }} className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary hover:bg-primary/20">{g}</Link>
                ) : (
                  <span key={g} className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">{g}</span>
                );
              })}
            </div>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight">{m.title}</h1>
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
              <Detail label="Director" value={m.director} />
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
              <div className="sm:col-span-2"><Detail label="Cast" value={m.cast.join(", ") || "—"} /></div>
            </div>
          </div>
        </div>

        {m.youtubeId && (
          <section className="mt-16">
            <h2 className="text-2xl font-black mb-5">Official Trailer</h2>
            <div className="aspect-video rounded-2xl overflow-hidden border border-border bg-black">
              <iframe
                className="w-full h-full"
                src={`https://www.youtube.com/embed/${m.youtubeId}?rel=0`}
                title={`${m.title} trailer`}
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
                loading="lazy"
              />
            </div>
          </section>
        )}

        {/* AD between details and related */}
        <AdBanner />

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
      <h2 className="text-2xl font-black mb-5">Related Movies</h2>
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
