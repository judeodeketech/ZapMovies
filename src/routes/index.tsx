import * as React from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Star, Calendar, Flame, Mountain, Sparkles, Laugh, Fingerprint, Drama as DramaIcon, Users, Wand2, Ghost, Search, Heart, Rocket, Zap, Swords, Clapperboard, Mail, TrendingUp, Award, Film as FilmIcon, PlayCircle } from "lucide-react";
import { SiteLayout } from "@/components/SiteLayout";
import { LiveMovieCard } from "@/components/LiveMovieCard";
import { TrailerButton } from "@/components/TrailerButton";
import { WatchOnlineButton } from "@/components/WatchOnlineButton";
import { AdBanner } from "@/components/AdBanner";
import { TopAd } from "@/components/TopAd";
import { Countdown } from "@/components/Countdown";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { movies, categories } from "@/lib/movies-data";
import { listPublishedPosts, type BlogPostSummary } from "@/lib/api/blog.functions";
import {
  trendingQuery, trendingWeekQuery, popularQuery, topRatedQuery,
  upcomingQuery, nowPlayingQuery, thisWeekQuery, movieDetailQuery,
  type LiveMovie,
} from "@/lib/api/movies-api";
import heroBanner from "@/assets/hero-banner.jpg";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Flame, Mountain, Sparkles, Laugh, Fingerprint, Drama: DramaIcon, Users, Wand2, Ghost, Search, Heart, Rocket, Zap, Swords, Clapperboard, Star,
};

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ZapMovies - Watch Latest Movie Trailers 2026 | Official Trailers Free" },
      { name: "description", content: "Watch the latest official movie trailers 2026 free in HD on ZapMovies. Stream trending Hollywood, upcoming, top rated and new movie trailers with cast, IMDb ratings and reviews." },
      { name: "keywords", content: "watch movie trailers, latest official trailers 2026, upcoming movies 2026, new movie trailers, Hollywood trailers, top rated movies, free movie trailers online" },
      { property: "og:title", content: "ZapMovies - Watch Latest Movie Trailers 2026 | Official Trailers Free" },
      { property: "og:description", content: "Stream the newest official movie trailers free in HD. Trending, upcoming and top rated film trailers in one place." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://zapmovies.lovable.app/" },
      { property: "og:image", content: "https://zapmovies.lovable.app/og-default.jpg" },
      { name: "twitter:image", content: "https://zapmovies.lovable.app/og-default.jpg" },
    ],
    links: [{ rel: "canonical", href: "https://zapmovies.lovable.app/" }],
    scripts: [{
      type: "application/ld+json",
      children: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: "ZapMovies",
        url: "https://zapmovies.lovable.app/",
        potentialAction: { "@type": "SearchAction", target: "https://zapmovies.lovable.app/?q={search_term_string}", "query-input": "required name=search_term_string" },
      }),
    }],
  }),
  component: Home,
});

function Section({ title, subtitle, action, children }: { title: string; subtitle?: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="container-page mt-16 md:mt-24">
      <div className="flex items-end justify-between gap-4 mb-6">
        <div className="min-w-0">
          <h2 className="text-2xl md:text-3xl font-black tracking-tight">{title}</h2>
          {subtitle && <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

// Dedupe helper — never show the same movie twice within the same section.
// Cross-section duplicates are allowed (a film can legitimately be Popular + Now Playing).
function dedupById(items: LiveMovie[] | undefined): LiveMovie[] {
  const seen = new Set<number>();
  return (items ?? []).filter((m) => (seen.has(m.id) ? false : (seen.add(m.id), true)));
}

function movieGenres(movie: LiveMovie): string[] {
  return Array.isArray(movie.genres) ? movie.genres : [];
}

function Home() {
  const fallbackFeatured = movies[0];

  // Live queries powering every homepage section
  const trending = useQuery(trendingQuery());          // daily refresh
  const trendingWeek = useQuery(trendingWeekQuery());  // weekly refresh
  const upcoming = useQuery(upcomingQuery());          // future releases only
  const thisWeek = useQuery(thisWeekQuery());          // current calendar week
  const popular = useQuery(popularQuery());
  const topRated = useQuery(topRatedQuery());
  const nowPlaying = useQuery(nowPlayingQuery());

  const trendingItems = dedupById(trending.data).slice(0, 12);
  const upcomingItems = dedupById(upcoming.data).slice(0, 6);
  const thisWeekItems = dedupById(thisWeek.data).slice(0, 10);
  const popularGalleryItems = dedupById(popular.data).slice(0, 6);

  // Rotating featured trailer: pick a random trending pick with a trailer.
  // Re-fetches the detail for the picked movie so we get the correct youtubeId.
  const trendingPool = trendingItems.filter((m) => m.backdrop || m.poster);
  const rotationIndex = React.useMemo(
    () => (trendingPool.length ? Math.floor(Math.random() * Math.min(trendingPool.length, 8)) : 0),
    [trendingPool.length],
  );
  const rotationPick = trendingPool[rotationIndex];
  const featuredDetail = useQuery({
    ...movieDetailQuery(rotationPick?.id ?? 0),
    enabled: !!rotationPick,
  });
  const live = featuredDetail.data;
  const featured = live
    ? {
        title: live.title,
        year: live.year || fallbackFeatured.year,
        rating: live.rating || fallbackFeatured.rating,
        runtime: live.runtime || fallbackFeatured.runtime,
        genre: (live.genreList?.length ? live.genreList : fallbackFeatured.genre).slice(0, 3),
        synopsis: live.overview || fallbackFeatured.synopsis,
        youtubeId: live.youtubeId || fallbackFeatured.youtubeId,
        slug: live.slug,
        backdrop: live.backdrop || live.poster,
      }
    : { ...fallbackFeatured, backdrop: "" as string };

  return (
    <SiteLayout>
      {/* HERO */}
      <section className="relative -mt-16 h-[88vh] min-h-[600px] w-full overflow-hidden">
        <img src={featured.backdrop || heroBanner} alt="" className="absolute inset-0 h-full w-full object-cover opacity-50" width={1920} height={1080} />
        <div
          aria-hidden
          className="absolute inset-0"
          style={{ background: "linear-gradient(180deg, oklch(0.13 0.012 250 / 0.4) 0%, oklch(0.13 0.012 250 / 0.7) 60%, oklch(0.13 0.012 250) 100%)" }}
        />
        {featured.youtubeId && (
          <iframe
            key={featured.youtubeId}
            className="absolute inset-0 w-full h-full object-cover pointer-events-none opacity-30 scale-150"
            src={`https://www.youtube.com/embed/${featured.youtubeId}?autoplay=1&mute=1&controls=0&loop=1&playlist=${featured.youtubeId}&showinfo=0&modestbranding=1`}
            title="Featured trailer preview"
            allow="autoplay; encrypted-media"
          />
        )}
        <div className="relative z-10 h-full container-page flex items-end pb-16 md:pb-24 pt-24">
          <div className="max-w-2xl animate-fade-in">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 backdrop-blur px-3 py-1 text-xs font-semibold text-primary uppercase tracking-wider mb-5">
              <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
              Featured Trailer
            </div>
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-black tracking-tight leading-[1.05]">
              Watch {featured.title} Official Trailer
            </h1>
            <div className="mt-4 flex flex-wrap items-center gap-4 text-sm">
              <span className="flex items-center gap-1.5 font-semibold">
                <Star className="h-4 w-4 fill-[var(--gold)] text-[var(--gold)]" />
                {featured.rating}
              </span>
              <span className="text-muted-foreground">{featured.year}</span>
              <span className="text-muted-foreground">{featured.runtime}</span>
              <div className="flex gap-1.5">
                {featured.genre.map((g) => (
                  <span key={g} className="rounded-full border border-border bg-background/60 backdrop-blur px-2.5 py-0.5 text-xs">{g}</span>
                ))}
              </div>
            </div>
            <p className="mt-5 text-base md:text-lg text-foreground/80 max-w-xl leading-relaxed">
              {featured.synopsis}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <TrailerButton youtubeId={featured.youtubeId} title={featured.title} size="lg" className="h-12 px-6 text-base font-semibold">
                Watch Trailer
              </TrailerButton>
              <WatchOnlineButton size="lg" className="h-12 px-6 text-base font-semibold" />
              <Button asChild size="lg" variant="secondary" className="h-12 px-6 text-base font-semibold bg-secondary/80 backdrop-blur hover:bg-secondary">
                <Link to={live ? "/movie/$slug" : "/movies/$slug"} params={{ slug: featured.slug }}>
                  About {featured.title} <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* TOP AD: appears right before trailer sections */}
      <TopAd />

      {/* TRENDING NOW — live TMDB daily trending */}
      <Section
        title="Trending Now"
        subtitle="The hottest trailers everyone is watching — updated daily"
        action={<Link to="/category/$slug" params={{ slug: "action" }} className="text-sm text-primary hover:underline hidden sm:flex items-center gap-1">View all <ArrowRight className="h-3 w-3" /></Link>}
      >
        {trending.isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {Array.from({ length: 6 }).map((_, i) => <div key={i} className="aspect-[2/3] rounded-xl bg-muted animate-pulse" />)}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {trendingItems.map((m) => <LiveMovieCard key={m.id} movie={m} />)}
          </div>
        )}
      </Section>

      {/* AD */}
      <div className="container-page"><AdBanner /></div>

      {/* COMING SOON — live TMDB upcoming (future releases only, sorted by nearest) */}
      <Section title="Coming Soon" subtitle="Upcoming releases with countdowns" action={<Link to="/upcoming" className="text-sm text-primary hover:underline hidden sm:flex items-center gap-1">All upcoming <ArrowRight className="h-3 w-3" /></Link>}>
        {upcoming.isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 3 }).map((_, i) => <div key={i} className="aspect-video rounded-2xl bg-muted animate-pulse" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {upcomingItems.map((m) => (
              <article key={m.id} className="group relative overflow-hidden rounded-2xl bg-card border border-border card-hover">
                <Link to="/movie/$slug" params={{ slug: m.slug }} className="block">
                  <div className="relative aspect-video overflow-hidden">
                    <img src={m.backdrop || m.poster} alt={m.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-t from-card via-card/40 to-transparent" />
                    <div className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full bg-primary/90 backdrop-blur px-3 py-1 text-xs font-semibold text-primary-foreground">
                      <Calendar className="h-3 w-3" /> {m.releaseDate ? new Date(m.releaseDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "TBA"}
                    </div>
                    {m.rating > 0 && (
                      <div className="absolute top-3 right-3 flex items-center gap-1 rounded-full bg-background/80 backdrop-blur px-2.5 py-1 text-xs font-semibold">
                        <Star className="h-3 w-3 fill-[var(--gold)] text-[var(--gold)]" /> {m.rating}
                      </div>
                    )}
                  </div>
                </Link>
                <div className="p-5">
                  <h3 className="font-bold text-lg">
                    <Link to="/movie/$slug" params={{ slug: m.slug }} className="hover:text-primary">{m.title}</Link>
                  </h3>
                  {movieGenres(m).length > 0 && (
                    <div className="mt-1 text-xs text-muted-foreground">{movieGenres(m).slice(0, 3).join(" · ")}</div>
                  )}
                  <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{m.overview}</p>
                  {m.releaseDate && (
                    <div className="mt-4"><Countdown target={m.releaseDate} /></div>
                  )}
                  <div className="mt-5 flex gap-2">
                    <Button asChild size="sm" variant="ghost">
                      <Link to="/movie/$slug" params={{ slug: m.slug }}><PlayCircle className="h-4 w-4" /> Trailer & Details</Link>
                    </Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </Section>

      {/* THIS WEEK — strictly current calendar week releases */}
      <Section title="This Week's Releases" subtitle="Fresh out this week — automatically updates every Monday">
        {thisWeek.isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {Array.from({ length: 5 }).map((_, i) => <div key={i} className="aspect-[2/3] rounded-xl bg-muted animate-pulse" />)}
          </div>
        ) : thisWeekItems.length === 0 ? (
          <p className="text-sm text-muted-foreground">No wide releases scheduled for this calendar week — check back soon.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {thisWeekItems.map((m) => <LiveMovieCard key={m.id} movie={m} />)}
          </div>
        )}
      </Section>

      {/* LIVE: TRENDING THIS WEEK */}
      <LiveRow title="Trending This Week" subtitle="What everyone is watching right now" icon={<TrendingUp className="h-5 w-5 text-primary" />} data={trendingWeek.data} isLoading={trendingWeek.isLoading} viewAllSlug="action" />

      {/* LIVE: POPULAR */}
      <LiveRow title="Popular Movies" subtitle="Most-watched titles on TMDB" icon={<Flame className="h-5 w-5 text-primary" />} data={popular.data} isLoading={popular.isLoading} />

      <div className="container-page"><AdBanner /></div>

      {/* LIVE: TOP RATED */}
      <LiveRow title="Top Rated" subtitle="Highest scoring films of all time" icon={<Award className="h-5 w-5 text-primary" />} data={topRated.data} isLoading={topRated.isLoading} viewAllHref="/top-rated" />

      {/* LIVE: NOW PLAYING */}
      <LiveRow title="Now Playing" subtitle="In theaters this week" icon={<FilmIcon className="h-5 w-5 text-primary" />} data={nowPlaying.data} isLoading={nowPlaying.isLoading} />

      {/* LIVE: EDITOR'S PICKS — top-rated curated slice */}
      <LiveRow title="Editor's Picks" subtitle="Hand-picked must-watch trailers" icon={<Sparkles className="h-5 w-5 text-primary" />} data={topRated.data} isLoading={topRated.isLoading} skip={3} limit={12} />



      {/* CATEGORIES */}
      <Section title="Browse by Category" subtitle="Find your next favorite by genre">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-8 gap-3">
          {categories.map((c) => {
            const Icon = iconMap[c.icon] ?? Star;
            return (
              <Link
                key={c.slug}
                to="/category/$slug"
                params={{ slug: c.slug }}
                className="group relative overflow-hidden rounded-xl border border-border bg-card aspect-square flex flex-col items-center justify-center gap-2 hover:border-primary hover:bg-primary/5 transition-all"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-primary/0 to-primary/0 group-hover:from-primary/10 group-hover:to-transparent transition-all" />
                <Icon className="h-6 w-6 text-primary relative" />
                <span className="text-sm font-semibold relative">{c.name}</span>
              </Link>
            );
          })}
        </div>
      </Section>

      {/* AD */}
      <div className="container-page"><AdBanner /></div>

      {/* NEWS */}
      <Section
        title="Latest Entertainment News"
        subtitle="Celebrity updates, announcements & industry buzz"
        action={<Link to="/blog" className="text-sm text-primary hover:underline hidden sm:flex items-center gap-1">All news <ArrowRight className="h-3 w-3" /></Link>}
      >
        <LatestPosts />
      </Section>

      {/* POPULAR TRAILERS GALLERY — live TMDB popular */}
      <Section title="Popular Trailers" subtitle="Most viewed trailers right now">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {popularGalleryItems.map((m) => (
            <Link to="/movie/$slug" params={{ slug: m.slug }} key={m.id} className="group relative overflow-hidden rounded-xl border border-border bg-card block">
              <div className="relative aspect-video overflow-hidden">
                <img src={m.backdrop || m.poster} alt={m.title} loading="lazy" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors" />
                <div className="absolute inset-0 grid place-items-center">
                  <div className="h-14 w-14 rounded-full bg-primary text-primary-foreground grid place-items-center shadow-[var(--shadow-glow)]">
                    <PlayCircle className="h-7 w-7" />
                  </div>
                </div>
              </div>
              <div className="p-4 flex items-center justify-between">
                <div className="min-w-0">
                  <h3 className="font-bold truncate">{m.title}</h3>
                  <div className="text-xs text-muted-foreground">{m.year || "—"} · {movieGenres(m).slice(0, 2).join(", ")}</div>
                </div>
                <div className="flex items-center gap-1 text-sm font-semibold shrink-0">
                  <Star className="h-4 w-4 fill-[var(--gold)] text-[var(--gold)]" />
                  {m.rating}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </Section>


      {/* NEWSLETTER */}
      <section className="container-page mt-24">
        <div className="relative overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-primary/20 via-card to-card p-8 md:p-14">
          <div
            aria-hidden
            className="absolute -right-20 -top-20 h-80 w-80 rounded-full blur-3xl"
            style={{ background: "var(--gradient-red)", opacity: 0.25 }}
          />
          <div className="relative grid md:grid-cols-2 gap-8 items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-primary/15 px-3 py-1 text-xs font-semibold text-primary uppercase tracking-wider mb-4">
                <Mail className="h-3 w-3" /> Newsletter
              </div>
              <h2 className="text-3xl md:text-4xl font-black tracking-tight">
                Never miss a <span className="text-primary">trailer</span> drop
              </h2>
              <p className="mt-3 text-muted-foreground max-w-md">
                Get the freshest movie trailers, exclusive previews and weekly box-office insights delivered to your inbox.
              </p>
            </div>
            <form className="flex flex-col sm:flex-row gap-3" onSubmit={(e) => e.preventDefault()}>
              <Input type="email" required placeholder="you@email.com" className="h-12 bg-background/60 backdrop-blur" />
              <Button type="submit" size="lg" className="h-12 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold shadow-[var(--shadow-glow)]">
                Subscribe
              </Button>
            </form>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}

function LiveRow({
  title, subtitle, icon, data, isLoading, viewAllSlug, viewAllHref, skip = 0, limit = 12,
}: {
  title: string; subtitle?: string; icon?: React.ReactNode;
  data: LiveMovie[] | undefined; isLoading: boolean;
  viewAllSlug?: string; viewAllHref?: string;
  skip?: number; limit?: number;
}) {
  const items: LiveMovie[] = dedupById(data).slice(skip, skip + limit);

  const action = viewAllHref ? (
    <Link to={viewAllHref} className="text-sm text-primary hover:underline hidden sm:flex items-center gap-1">
      View all <ArrowRight className="h-3 w-3" />
    </Link>
  ) : viewAllSlug ? (
    <Link to="/category/$slug" params={{ slug: viewAllSlug }} className="text-sm text-primary hover:underline hidden sm:flex items-center gap-1">
      View all <ArrowRight className="h-3 w-3" />
    </Link>
  ) : null;

  if (!isLoading && items.length === 0) return null;

  return (
    <section className="container-page mt-16 md:mt-24">
      <div className="flex items-end justify-between gap-4 mb-6">
        <div className="min-w-0">
          <h2 className="text-2xl md:text-3xl font-black tracking-tight flex items-center gap-2">{icon}{title}</h2>
          {subtitle && <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>}
        </div>
        {action}
      </div>
      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="aspect-[2/3] rounded-xl bg-muted animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {items.map((m) => <LiveMovieCard key={m.id} movie={m} />)}
        </div>
      )}
    </section>
  );
}


function LatestPosts() {
  const { data } = useQuery({
    queryKey: ["blog", "home-latest"],
    queryFn: () => listPublishedPosts({ data: { page: 1, pageSize: 4 } }),
    staleTime: 5 * 60 * 1000,
  });
  const posts = (data?.posts ?? []) as BlogPostSummary[];
  if (!posts.length) {
    return <p className="text-sm text-muted-foreground">No articles published yet — check back soon.</p>;
  }
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
      {posts.map((n) => (
        <Link to="/blog/$slug" params={{ slug: n.slug }} key={n.slug} className="group block rounded-xl overflow-hidden bg-card border border-border card-hover">
          <div className="aspect-[16/10] overflow-hidden bg-muted">
            {n.featured_image_url && (
              <img src={n.featured_image_url} alt={n.featured_image_alt || n.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
            )}
          </div>
          <div className="p-4">
            {n.category && <div className="text-xs font-semibold text-primary uppercase tracking-wider">{n.category.name}</div>}
            <h3 className="font-bold mt-2 line-clamp-2 group-hover:text-primary transition-colors">{n.title}</h3>
            {n.excerpt && <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{n.excerpt}</p>}
            <div className="text-xs text-muted-foreground mt-3">
              {n.published_at ? new Date(n.published_at).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }) : ""}
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
