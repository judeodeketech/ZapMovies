import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Suspense, useEffect } from "react";
import { ChevronRight, Star, Calendar, Clock, Award, DollarSign, TrendingUp, Globe, Building2, Languages, Twitter, Facebook, Link as LinkIcon, ExternalLink } from "lucide-react";
import { SiteLayout } from "@/components/SiteLayout";
import { LiveMovieCard } from "@/components/LiveMovieCard";
import { TrailerButton } from "@/components/TrailerButton";
import { WatchOnlineButton } from "@/components/WatchOnlineButton";
import { WatchlistButton } from "@/components/WatchlistButton";
import { ReviewsSection } from "@/components/ReviewsSection";
import { AdBanner } from "@/components/AdBanner";
import { CastAd } from "@/components/CastAd";
import { WhereToWatch } from "@/components/WhereToWatch";

import { Button } from "@/components/ui/button";
import { movieBySlugQuery, byGenreQuery, GENRE_NAME_TO_ID } from "@/lib/api/movies-api";
import { recordRecentlyViewed } from "@/lib/api/user.functions";
import { isoDate, isoDateTime } from "@/lib/seo-dates";
import { useAuth } from "@/hooks/use-auth";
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
    const ogImage = m.youtubeId
      ? `https://img.youtube.com/vi/${m.youtubeId}/maxresdefault.jpg`
      : (m.backdrop || m.poster);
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
            datePublished: isoDate(m.releaseDate),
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
                  uploadDate: isoDateTime(m.releaseDate) ?? isoDateTime(new Date()),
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
  const { user } = useAuth();

  // Record recently viewed for signed-in users (fire-and-forget)
  useEffect(() => {
    if (!user || !m) return;
    recordRecentlyViewed({
      data: {
        tmdb_id: m.id, movie_slug: m.slug, title: m.title,
        poster_path: m.poster || null,
        release_date: m.releaseDate || null,
        rating: m.rating || null,
      },
    }).catch(() => {});
  }, [user, m]);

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
              <WatchlistButton
                size="lg"
                className="h-12 px-6 font-semibold"
                movie={{ tmdb_id: m.id, movie_slug: m.slug, title: m.title, poster_path: m.poster || null, release_date: m.releaseDate || null, rating: m.rating || null }}
              />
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
                  {m.directorSlug ? (
                    <Link to="/director/$slug" params={{ slug: m.directorSlug }} className="hover:text-primary">{m.director}</Link>
                  ) : m.director}
                </div>
              </div>
              <Detail label="Runtime" value={m.runtime} />
              {m.releaseDate && <Detail label="Release Date" value={new Date(m.releaseDate).toLocaleDateString("en-US", { dateStyle: "long" })} />}
              <Detail label="Genre" value={m.genreList.join(", ") || "—"} />
              {m.status && <Detail label="Status" value={m.status} />}
              {m.rated && m.rated !== "N/A" && <Detail label="Rated" value={m.rated} />}
              {m.budget && m.budget > 0 && (
                <Detail label="Budget" value={`$${m.budget.toLocaleString()}`} icon={<DollarSign className="h-3.5 w-3.5" />} />
              )}
              {m.revenue && m.revenue > 0 && (
                <Detail label="Revenue" value={`$${m.revenue.toLocaleString()}`} icon={<TrendingUp className="h-3.5 w-3.5" />} />
              )}
              {(!m.revenue || m.revenue === 0) && m.boxOffice && m.boxOffice !== "N/A" && (
                <Detail label="Box Office" value={m.boxOffice} icon={<DollarSign className="h-3.5 w-3.5" />} />
              )}
              {m.spokenLanguages.length > 0 && (
                <Detail label="Languages" value={m.spokenLanguages.map((l) => l.english_name || l.name).join(", ")} icon={<Languages className="h-3.5 w-3.5" />} />
              )}
              {m.productionCountries.length > 0 && (
                <Detail label="Country" value={m.productionCountries.map((c) => c.name).join(", ")} icon={<Globe className="h-3.5 w-3.5" />} />
              )}
              {m.writers.length > 0 && (
                <div className="sm:col-span-2">
                  <div className="text-xs uppercase tracking-wider text-muted-foreground">Writers</div>
                  <div className="text-sm font-medium mt-1 flex flex-wrap gap-x-3 gap-y-1">
                    {m.writers.map((w) => (
                      <Link key={`${w.id}-${w.job}`} to="/director/$slug" params={{ slug: w.slug }} className="hover:text-primary">
                        {w.name} <span className="text-muted-foreground font-normal">({w.job})</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
              {m.producers.length > 0 && (
                <div className="sm:col-span-2">
                  <div className="text-xs uppercase tracking-wider text-muted-foreground">Producers</div>
                  <div className="text-sm font-medium mt-1 flex flex-wrap gap-x-3 gap-y-1">
                    {m.producers.map((p) => (
                      <Link key={p.id} to="/director/$slug" params={{ slug: p.slug }} className="hover:text-primary">{p.name}</Link>
                    ))}
                  </div>
                </div>
              )}
              {m.awards && m.awards !== "N/A" && (
                <div className="sm:col-span-2"><Detail label="Awards" value={m.awards} icon={<Award className="h-3.5 w-3.5" />} /></div>
              )}
            </div>
          </div>
        </div>

        <WhereToWatch tmdbId={m.id} title={m.title} />

        {/* Ad — right before Cast */}
        <CastAd />


        {/* CAST — clickable grid with photos */}
        {m.castDetailed.length > 0 && (
          <section className="mt-14">
            <h2 className="text-2xl font-black mb-5">Cast</h2>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-4">
              {m.castDetailed.map((c) => (
                <Link key={c.id} to="/actor/$slug" params={{ slug: c.slug }} className="group text-center">
                  <div className="aspect-[2/3] rounded-xl overflow-hidden bg-muted mb-2">
                    {c.profile ? (
                      <img src={c.profile} alt={c.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
                    ) : (
                      <div className="h-full w-full grid place-items-center text-muted-foreground text-xs">No photo</div>
                    )}
                  </div>
                  <div className="text-sm font-semibold truncate group-hover:text-primary">{c.name}</div>
                  {c.character && <div className="text-xs text-muted-foreground truncate">as {c.character}</div>}
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* PRODUCTION COMPANIES */}
        {m.productionCompanies.length > 0 && (
          <section className="mt-14">
            <h2 className="text-2xl font-black mb-5 flex items-center gap-2"><Building2 className="h-5 w-5 text-primary" /> Production Companies</h2>
            <div className="flex flex-wrap items-center gap-6">
              {m.productionCompanies.map((p) => (
                <div key={p.id} className="flex items-center gap-3 rounded-lg border border-border bg-card px-4 py-3">
                  {p.logo ? (
                    <img src={p.logo} alt={p.name} loading="lazy" className="h-8 max-w-[120px] object-contain" />
                  ) : (
                    <Building2 className="h-6 w-6 text-muted-foreground" />
                  )}
                  <span className="text-sm font-medium">{p.name}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {m.homepage && (
          <div className="mt-8">
            <a href={m.homepage} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline">
              Official website <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        )}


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

        <ReviewsSection
          tmdb_id={m.id}
          movie_slug={m.slug}
          title={m.title}
          poster_path={m.poster || null}
        />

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
