import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ChevronRight, Star, Calendar, Clock, Share2, Twitter, Facebook, Link as LinkIcon } from "lucide-react";
import { SiteLayout } from "@/components/SiteLayout";
import { MovieCard } from "@/components/MovieCard";
import { TrailerButton } from "@/components/TrailerButton";
import { WatchOnlineButton } from "@/components/WatchOnlineButton";
import { AdBanner } from "@/components/AdBanner";
import { Button } from "@/components/ui/button";
import { getMovieBySlug, getRelatedMovies } from "@/lib/movies-data";
import { toast } from "sonner";

export const Route = createFileRoute("/movies/$slug")({
  loader: ({ params }) => {
    const movie = getMovieBySlug(params.slug);
    if (!movie) throw notFound();
    return movie;
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const m = loaderData;
    return {
      meta: [
        { title: `${m.title} (${m.year}) — Trailer & Details | ZapMovies` },
        { name: "description", content: m.synopsis },
        { property: "og:title", content: `${m.title} — Watch Trailer on ZapMovies` },
        { property: "og:description", content: m.synopsis },
        { property: "og:type", content: "video.movie" },
        { property: "og:image", content: m.backdrop },
        { property: "og:url", content: `/movies/${m.slug}` },
      ],
      links: [{ rel: "canonical", href: `/movies/${m.slug}` }],
      scripts: [{
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Movie",
          name: m.title,
          description: m.synopsis,
          image: m.poster,
          datePublished: m.releaseDate,
          director: { "@type": "Person", name: m.director },
          actor: m.cast.map((c) => ({ "@type": "Person", name: c })),
          genre: m.genre,
          aggregateRating: { "@type": "AggregateRating", ratingValue: m.rating, bestRating: 10, ratingCount: 1000 },
        }),
      }],
    };
  },
  component: MoviePage,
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
  const movie = Route.useLoaderData();
  const related = getRelatedMovies(movie.slug, movie.genre);

  const share = (type: string) => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    if (type === "copy") {
      navigator.clipboard?.writeText(url);
      toast.success("Link copied to clipboard");
    } else if (type === "twitter") {
      window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(movie.title)}&url=${encodeURIComponent(url)}`);
    } else if (type === "facebook") {
      window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`);
    }
  };

  return (
    <SiteLayout>
      {/* Backdrop */}
      <div className="relative -mt-16 h-[60vh] min-h-[420px] overflow-hidden">
        <img src={movie.backdrop} alt="" className="absolute inset-0 h-full w-full object-cover opacity-40" />
        <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, oklch(0.13 0.012 250 / 0.5), oklch(0.13 0.012 250) 90%)" }} />
      </div>

      <div className="container-page -mt-72 relative z-10">
        {/* Breadcrumbs */}
        <nav className="flex items-center gap-1.5 text-sm text-muted-foreground mb-6">
          <Link to="/" className="hover:text-primary">Home</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link to="/category/$slug" params={{ slug: movie.genre[0].toLowerCase() }} className="hover:text-primary">{movie.genre[0]}</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-foreground truncate">{movie.title}</span>
        </nav>

        <div className="grid md:grid-cols-[300px_minmax(0,1fr)] gap-8">
          <div className="mx-auto md:mx-0 w-full max-w-[300px]">
            <img src={movie.poster} alt={movie.title} className="rounded-2xl shadow-[var(--shadow-card)] w-full aspect-[2/3] object-cover" />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap gap-2 mb-3">
              {movie.genre.map((g: string) => (
                <Link key={g} to="/category/$slug" params={{ slug: g.toLowerCase() }} className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary hover:bg-primary/20">
                  {g}
                </Link>
              ))}
            </div>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight">{movie.title}</h1>
            <div className="mt-4 flex flex-wrap items-center gap-5 text-sm">
              <span className="flex items-center gap-1.5 font-semibold">
                <Star className="h-4 w-4 fill-[var(--gold)] text-[var(--gold)]" />
                {movie.rating} <span className="text-muted-foreground font-normal">/ 10 IMDb</span>
              </span>
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <Calendar className="h-4 w-4" /> {new Date(movie.releaseDate).toLocaleDateString("en-US", { dateStyle: "long" })}
              </span>
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <Clock className="h-4 w-4" /> {movie.runtime}
              </span>
            </div>

            <p className="mt-6 text-base md:text-lg text-foreground/85 leading-relaxed max-w-2xl">{movie.synopsis}</p>

            <div className="mt-7 flex flex-wrap gap-3">
              <TrailerButton youtubeId={movie.youtubeId} title={movie.title} size="lg" className="h-12 px-6 font-semibold">
                Watch Trailer
              </TrailerButton>
              <WatchOnlineButton size="lg" className="h-12 px-6 font-semibold" />
              <div className="flex items-center gap-1 rounded-full bg-card border border-border p-1">
                <button onClick={() => share("twitter")} aria-label="Share on Twitter" className="h-10 w-10 grid place-items-center rounded-full hover:bg-primary hover:text-primary-foreground transition-colors"><Twitter className="h-4 w-4" /></button>
                <button onClick={() => share("facebook")} aria-label="Share on Facebook" className="h-10 w-10 grid place-items-center rounded-full hover:bg-primary hover:text-primary-foreground transition-colors"><Facebook className="h-4 w-4" /></button>
                <button onClick={() => share("copy")} aria-label="Copy link" className="h-10 w-10 grid place-items-center rounded-full hover:bg-primary hover:text-primary-foreground transition-colors"><LinkIcon className="h-4 w-4" /></button>
              </div>
            </div>

            {/* Details grid */}
            <div className="mt-10 grid sm:grid-cols-2 gap-x-8 gap-y-4 max-w-2xl">
              <Detail label="Director" value={movie.director} />
              <Detail label="Runtime" value={movie.runtime} />
              <Detail label="Release Date" value={new Date(movie.releaseDate).toLocaleDateString("en-US", { dateStyle: "long" })} />
              <Detail label="Genre" value={movie.genre.join(", ")} />
              <div className="sm:col-span-2">
                <Detail label="Cast" value={movie.cast.join(", ")} />
              </div>
            </div>
          </div>
        </div>

        {/* Embedded Trailer */}
        <section className="mt-16">
          <h2 className="text-2xl font-black mb-5">Official Trailer</h2>
          <div className="aspect-video rounded-2xl overflow-hidden border border-border bg-black">
            <iframe
              className="w-full h-full"
              src={`https://www.youtube.com/embed/${movie.youtubeId}?rel=0`}
              title={`${movie.title} trailer`}
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
              loading="lazy"
            />
          </div>
        </section>

        {/* Ad between details and related */}
        <AdBanner />

        {related.length > 0 && (
          <section className="mt-4 mb-16">
            <h2 className="text-2xl font-black mb-5">Related Movies</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {related.map((m) => <MovieCard key={m.slug} movie={m} />)}
            </div>
          </section>
        )}
      </div>
    </SiteLayout>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="text-sm font-medium mt-1">{value}</div>
    </div>
  );
}
