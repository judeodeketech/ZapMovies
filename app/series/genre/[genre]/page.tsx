import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getCatalogPage } from "@/lib/imdb"
import { SeriesBrowseClient } from "@/app/series/series-browse-client"

export const revalidate = 3600

export async function generateMetadata({ params }: { params: Promise<{ genre: string }> }): Promise<Metadata> {
  const { genre } = await params
  const label = genre.replace(/-/g, " ").replace(/\b\w/g, (char) => char.toUpperCase())
  return { title: `${label} TV Series Online | ZapMovies`, description: `Explore ${label.toLowerCase()} TV series online on ZapMovies.`, alternates: { canonical: `/series/genre/${genre}` } }
}

export default async function SeriesGenrePage({ params }: { params: Promise<{ genre: string }> }) {
  const { genre } = await params
  const data = await getCatalogPage("tv", 1)
  const label = genre.replace(/-/g, " ").replace(/\b\w/g, (char) => char.toUpperCase())
  const actual = data?.genres?.find((item: string) => item.toLowerCase() === label.toLowerCase())
  if (!actual) notFound()
  const movies = (data.movies ?? []).filter((movie) => movie.genres.some((item) => item.toLowerCase() === actual.toLowerCase()))
  return <main className="mx-auto w-full max-w-[1600px] px-3 pb-12 pt-24 sm:px-6 sm:pb-16 lg:px-10"><SeriesBrowseClient movies={movies} genres={data.genres ?? []} initialGenre={actual} heading={`${actual} TV Series Online`} /></main>
}

export function generateStaticParams() { return ["action", "comedy", "drama", "horror", "romance", "science-fiction"].map((genre) => ({ genre })) }
