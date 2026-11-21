import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getCatalogPage } from "@/lib/imdb"
import { SeriesBrowseClient } from "@/app/series/series-browse-client"
import { socialMetadata } from "@/lib/seo"

export const revalidate = 3600

function genreSlug(value: string) {
  return value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/&/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
}

export async function generateMetadata({ params }: { params: Promise<{ genre: string }> }): Promise<Metadata> {
  const { genre } = await params
  const data = await getCatalogPage("tv", 1)
  const actual = data.genres.find((item) => genreSlug(item) === genreSlug(genre))
  if (!actual) return { title: "TV Series Genre | ZapMovies", robots: { index: false, follow: true } }
  const title = `${actual} TV Series Online | ZapMovies`
  const description = `Explore ${actual} TV series, discover popular shows, and find your next series to watch.`
  const path = `/series/genre/${genreSlug(actual)}`
  return { title, description, alternates: { canonical: path }, ...socialMetadata(title, description, path) }
}

export default async function SeriesGenrePage({ params }: { params: Promise<{ genre: string }> }) {
  const { genre } = await params
  const data = await getCatalogPage("tv", 1)
  const actual = data.genres.find((item) => genreSlug(item) === genreSlug(genre))
  if (!actual) notFound()
  const movies = data.movies.filter((movie) => movie.genres.some((item) => item.toLowerCase() === actual.toLowerCase()))
  return <main className="mx-auto w-full max-w-[1600px] px-3 pb-12 pt-24 sm:px-6 sm:pb-16 lg:px-10"><SeriesBrowseClient movies={movies} genres={data.genres} initialGenre={actual} heading={`${actual} TV Series Online`} /></main>
}

export async function generateStaticParams() {
  const data = await getCatalogPage("tv", 1)
  return data.genres.map((genre) => ({ genre: genreSlug(genre) }))
}
