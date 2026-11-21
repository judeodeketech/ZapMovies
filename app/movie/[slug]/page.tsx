import Image from "next/image"
import { notFound, redirect } from "next/navigation"
import type { Metadata } from "next"
import { Building2, CalendarDays, Clock, Film, Globe2, Play, Star, Tv, Users } from "lucide-react"
import { MoviePlayer } from "@/components/movie-player"
import { AdSlot } from "@/components/ad-slot"
import { ShareBar } from "@/components/share-bar"
import { PlayerExtras } from "@/components/player-extras"
import { ViewCounter } from "@/components/view-counter"
import { WatchButtons } from "@/components/watch-buttons"
import { MovieRow } from "@/components/movie-row"
import { QualityBadge } from "@/components/quality-badge"
import { BreadcrumbJsonLd, Breadcrumbs, MovieJsonLd, MovieSeoContent } from "@/components/seo-content"
import { getMovieBySlug, getMovieDetail, getMoviePool, getSimilarTitles } from "@/lib/imdb"
import { formatRuntime, getRelated, type Movie } from "@/lib/movies"
import { socialMetadata } from "@/lib/seo"

export const revalidate = 3600

async function resolveMovie(slug: string): Promise<{ movie: Movie; pool: Movie[] } | null> {
  const pool = await getMoviePool()
  const fromPool = pool.find((m) => m.slug === slug && m.mediaType !== "tv")
  if (!fromPool) {
    const searched = await getMovieBySlug(slug)
    return searched ? { movie: searched, pool: [...pool, searched] } : null
  }
  const detail = await getMovieDetail(fromPool.imdbId)
  return { movie: detail ? { ...fromPool, ...detail, slug: fromPool.slug } : fromPool, pool }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const resolved = await resolveMovie(slug)
  if (!resolved) return { title: "Movie not found — ZapMovies", robots: { index: false, follow: true } }
  const title = `${resolved.movie.title} (${resolved.movie.year}) — Watch Online | ZapMovies`
  const description = `Explore ${resolved.movie.title}, the ${resolved.movie.year} ${resolved.movie.genres.slice(0, 2).join(" and ")} movie. Read the story, cast, runtime, and where to watch information on ZapMovies.`
  const path = `/movie/${resolved.movie.slug}`
  return {
    title,
    description,
    alternates: { canonical: path },
    ...socialMetadata(title, description, path),
    openGraph: { type: "website", siteName: "ZapMovies", title: `${resolved.movie.title} — ZapMovies`, description: resolved.movie.description, url: path, images: resolved.movie.backdrop ? [resolved.movie.backdrop] : ["/opengraph-image"] },
  }
}

function Fact({ label, value, icon: Icon }: { label: string; value: string; icon: typeof Clock }) {
  return (
    <div>
      <p className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground">{label}</p>
      <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-foreground"><Icon className="size-3 text-primary" />{value}</p>
    </div>
  )
}

export default async function MovieDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const resolved = await resolveMovie(slug)
  if (!resolved) notFound()
  const { movie, pool } = resolved
  if (movie.mediaType === "tv") redirect(`/series/${movie.slug}`)
  const related = movie.tmdb_id ? await getSimilarTitles(movie.tmdb_id, "movie") : getRelated(pool, movie)
  const people: { id?: number; name: string; image: string }[] = movie.castImages?.length ? movie.castImages : movie.cast.map((name) => ({ name, image: "" }))

  const siteUrl = "https://zapmovie.vercel.app"
  return (
    <main className="relative min-h-screen overflow-hidden bg-transparent pt-24">
      <BreadcrumbJsonLd items={[{ name: "Home", url: siteUrl }, { name: "Movies", url: `${siteUrl}/movies` }, { name: movie.title, url: `${siteUrl}/movie/${movie.slug}` }]} />
      <MovieJsonLd movie={movie} url={`${siteUrl}/movie/${movie.slug}`} />
      <div className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[760px] overflow-hidden bg-black md:h-[820px]">
        {movie.trailerId ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(movie.trailerId)}?autoplay=1&mute=1&controls=0&loop=1&playlist=${encodeURIComponent(movie.trailerId)}&playsinline=1&rel=0&modestbranding=1`}
            title=""
            aria-hidden="true"
            tabIndex={-1}
            allow="autoplay; encrypted-media; picture-in-picture"
            className="absolute left-1/2 top-1/2 h-[56.25vw] min-h-full w-[177.78vh] min-w-full -translate-x-1/2 -translate-y-1/2 border-0 opacity-55"
          />
        ) : (
          <Image
            src={movie.backdrop || movie.poster || "/placeholder.svg"}
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-top opacity-55"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-background/10 via-background/60 to-background" />
        <div className="absolute inset-0 bg-gradient-to-r from-background/60 via-background/45 to-background/90" />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-background" />
      </div>
      <div className="relative z-10 mx-auto w-full max-w-6xl px-3 pb-12 sm:px-5 sm:pb-16 lg:px-8">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Movies", href: "/movies" }, ...movie.genres.slice(0, 1).map((genre) => ({ label: genre, href: `/movies/genre/${genre.toLowerCase().replace(/\\s+/g, "-")}` })), { label: movie.title }]} />
        <section className="grid gap-7 border-b border-border pb-8 lg:grid-cols-[190px_minmax(0,1fr)]">
          <div className="relative mx-auto aspect-[2/3] w-48 overflow-hidden rounded-xl bg-muted shadow-2xl lg:mx-0 lg:w-full">
            <Image src={movie.poster || "/placeholder.svg"} alt={`${movie.title} poster`} fill priority sizes="190px" className="object-cover" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap gap-2 text-[10px] font-semibold">
              <span className="rounded-full border border-primary/40 bg-primary/10 px-2.5 py-1 text-primary">Trailer</span>
              {movie.genres.slice(0, 3).map((genre) => <span key={genre} className="rounded-full border border-border px-2.5 py-1 text-muted-foreground">{genre}</span>)}
              <QualityBadge quality={movie.quality} className="px-2.5 py-1 text-[10px]" />
            </div>
            <h1 className="mt-3 max-w-3xl text-balance text-3xl font-black tracking-tight text-foreground sm:text-4xl">Watch {movie.title} ({movie.year}) Full Movie Online</h1>
            {movie.tagline && <p className="mt-1 text-xs italic text-muted-foreground">{movie.tagline}</p>}
            <div className="mt-3 flex flex-wrap items-center gap-4 text-[10px] text-muted-foreground">
              <span className="flex items-center gap-1 font-bold text-primary"><Star className="size-3 fill-current" /> {movie.rating.toFixed(1)} IMDb</span>
              <span className="flex items-center gap-1"><CalendarDays className="size-3" /> {movie.year}</span>
              <span className="flex items-center gap-1"><Clock className="size-3" /> {formatRuntime(movie.runtime)}</span>
            </div>
            <p className="mt-5 max-w-2xl text-sm leading-6 text-muted-foreground">{movie.description}</p>
            <div className="mt-5"><WatchButtons movie={movie} only="trailer" /></div>
            <div className="mt-7 grid max-w-2xl grid-cols-2 gap-x-8 gap-y-5 border-t border-border pt-5 sm:grid-cols-4">
              <Fact label="Director" value={movie.director || "—"} icon={Film} />
              <Fact label="Runtime" value={formatRuntime(movie.runtime)} icon={Clock} />
              <Fact label="Release year" value={String(movie.year)} icon={CalendarDays} />
              <Fact label="Genres" value={movie.genres.slice(0, 2).join(", ") || "—"} icon={Film} />
            </div>
          </div>
        </section>

        <section className="mt-8 w-full rounded-2xl border border-border bg-card/30 p-1 sm:p-2">
          <MoviePlayer imdbId={movie.imdbId} tmdbId={movie.tmdb_id ?? movie.tmdbId} vidsrcBaseUrl={process.env.VIDSRC_BASE_URL} />
          <ViewCounter mediaKey={`movie-${movie.tmdb_id ?? movie.tmdbId ?? movie.slug}`} />
          <AdSlot size="banner" adKey={process.env.adstera468 || process.env.key_2 || process.env.key} />
          <ShareBar title={movie.title} />
          <PlayerExtras id={movie.tmdb_id ?? movie.tmdbId ?? 0} type="movie" title={movie.title} />
          <div className="mt-5"><WatchButtons movie={movie} only="actions" /></div>
        </section>

        {(movie.whereToWatch?.length ?? 0) > 0 && <section className="mt-8 rounded-xl border border-border bg-card/40 p-5"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="flex items-center gap-2 text-sm font-bold"><Tv className="size-4 text-primary" />Where to Watch {movie.title}</h2><span className="flex items-center gap-1 text-[10px] text-muted-foreground"><Globe2 className="size-3" />United States</span></div><p className="mt-1 text-[11px] text-muted-foreground">Streaming availability may vary by region.</p><div className="mt-4 flex flex-wrap gap-2">{movie.whereToWatch?.map((provider) => <span key={provider} className="rounded-md border border-border bg-background px-3 py-2 text-xs font-medium">{provider}</span>)}</div></section>}

        {people.length > 0 && <section className="mt-10"><h2 className="flex items-center gap-2 text-base font-bold"><Users className="size-4 text-primary" />Cast</h2><div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-5 md:grid-cols-7 lg:grid-cols-9">{people.map((person) => <a key={person.name} href={person.id ? `/person/${person.id}` : `/movies?query=${encodeURIComponent(person.name)}`} className="group min-w-0 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"><div className="relative aspect-[3/4] overflow-hidden rounded-lg bg-muted"><Image src={person.image || "/placeholder.svg"} alt={`${person.name} profile`} fill sizes="120px" className="object-cover transition duration-200 group-hover:scale-105" /></div><p className="mt-2 truncate text-[10px] font-semibold group-hover:text-primary">{person.name}</p><p className="truncate text-[9px] text-muted-foreground">View cast details</p></a>)}</div></section>}

        {(movie.productionCompanies?.length ?? 0) > 0 && <section className="mt-10"><h2 className="flex items-center gap-2 text-base font-bold"><Building2 className="size-4 text-primary" />Production Companies</h2><div className="mt-4 flex flex-wrap gap-3">{movie.productionCompanies?.map((company) => <span key={company} className="rounded-lg border border-border bg-card px-4 py-3 text-xs font-medium">{company}</span>)}</div></section>}

        <MovieSeoContent movie={movie} relatedCount={related.length} />
        {related.length > 0 && <section className="mt-10"><MovieRow title={`More Movies Like ${movie.title}`} href="/movies" icon={<Play className="size-4" />} movies={related} /></section>}
      </div>
    </main>
  )
}
