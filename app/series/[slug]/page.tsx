import type { Metadata } from "next"
import Image from "next/image"
import { notFound } from "next/navigation"
import { SeriesWatchClient } from "@/components/series-watch-client"
import { BreadcrumbJsonLd, Breadcrumbs, SeriesJsonLd } from "@/components/seo-content"
import { getSeriesBySlug, getSimilarTitles } from "@/lib/imdb"
import { MovieRow } from "@/components/movie-row"
import { socialMetadata } from "@/lib/seo"

export const revalidate = 3600

function genreSlug(value: string) {
  return value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/&/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const data = await getSeriesBySlug(slug)
  if (!data) return { title: "Series not found — ZapMovies", robots: { index: false, follow: true } }
  const title = `${data.series.title} — Watch TV Series Online | ZapMovies`
  const description = `${data.series.title} is a ${data.series.genres.slice(0, 2).join(" and ")} TV series. Explore its story, seasons, episodes, cast, and viewing information on ZapMovies.`
  const path = `/series/${data.series.slug}`
  return {
    title,
    description,
    alternates: { canonical: path },
    ...socialMetadata(title, description, path),
    openGraph: { type: "website", siteName: "ZapMovies", title: `${data.series.title} — ZapMovies`, description: data.series.description, url: path, images: data.series.backdrop ? [data.series.backdrop] : ["/opengraph-image"] },
  }
}

export default async function SeriesDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const data = await getSeriesBySlug(slug)
  if (!data) notFound()
  const { series, seasons } = data
  const related = series.tmdb_id ? await getSimilarTitles(series.tmdb_id, "tv") : []
  const siteUrl = "https://zapmovie.vercel.app"
  return <main className="mx-auto w-full max-w-6xl px-3 pb-12 pt-24 sm:px-5 sm:pb-16 lg:px-8">
    <BreadcrumbJsonLd items={[{ name: "Home", url: siteUrl }, { name: "TV Series", url: `${siteUrl}/series` }, { name: series.title, url: `${siteUrl}/series/${series.slug}` }]} />
    <SeriesJsonLd series={series} url={`${siteUrl}/series/${series.slug}`} />
    <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "TV Series", href: "/series" }, ...series.genres.slice(0, 1).map((genre) => ({ label: genre, href: `/series/genre/${genreSlug(genre)}` })), { label: series.title }]} />
    <section className="grid gap-7 border-b border-border pb-8 lg:grid-cols-[190px_minmax(0,1fr)]">
      <div className="relative mx-auto aspect-[2/3] w-48 overflow-hidden rounded-xl border border-border bg-card lg:mx-0 lg:w-full">{series.poster && <Image src={series.poster} alt={`${series.title} poster`} fill sizes="190px" className="object-cover" priority />}</div>
      <div className="self-center"><p className="text-sm font-medium uppercase tracking-widest text-primary">TV Series</p><h1 className="mt-2 text-balance font-serif text-4xl font-black text-foreground sm:text-6xl">{series.title}</h1><p className="mt-4 max-w-3xl leading-relaxed text-muted-foreground">{series.description}</p><div className="mt-4 flex flex-wrap gap-2">{series.genres.map((genre) => <span key={genre} className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground">{genre}</span>)}</div></div>
    </section>
    <section className="mt-8 max-w-3xl"><h2 className="text-xl font-bold">Overview</h2><p className="mt-3 leading-7 text-muted-foreground">Watch {series.title} online and explore its story, genres, rating, and seasons.</p></section>
    <h2 className="mt-8 text-xl font-bold">Seasons &amp; Episodes</h2>
    {seasons.length > 0 ? <SeriesWatchClient series={series} seasons={seasons} vidsrcBaseUrl={process.env.VIDSRC_BASE_URL} adKey={process.env.adstera468 || process.env.key_2 || process.env.key} /> : <div className="mt-8 rounded-xl border border-border bg-card p-6 text-muted-foreground">Episodes unavailable for this series.</div>}
    {related.length > 0 && <MovieRow title="More Series Like This" href="/series" movies={related} />}
  </main>
}
