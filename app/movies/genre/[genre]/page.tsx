import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Suspense } from "react"
import { getMoviePool } from "@/lib/imdb"
import { getAllGenres } from "@/lib/movies"
import { BrowseClient } from "@/app/movies/browse-client"
import { BreadcrumbJsonLd, Breadcrumbs } from "@/components/seo-content"
import { socialMetadata } from "@/lib/seo"

export const revalidate = 3600

function labelForGenre(value: string) {
  return value.toLowerCase() === "sci-fi" || value.toLowerCase() === "science-fiction" ? "Sci-Fi" : value.replace(/-/g, " ").replace(/\b\w/g, (char) => char.toUpperCase())
}

export async function generateMetadata({ params }: { params: Promise<{ genre: string }> }): Promise<Metadata> {
  const { genre } = await params
  const label = labelForGenre(genre)
  const title = `${label} Movies Online | ZapMovies`
  const description = `Explore ${label.toLowerCase()} movies and find popular films to watch next.`
  return { title, description, alternates: { canonical: `/movies/genre/${genre.toLowerCase()}` }, ...socialMetadata(title, description, `/movies/genre/${genre.toLowerCase()}`) }
}

export default async function GenrePage({ params }: { params: Promise<{ genre: string }> }) {
  const { genre } = await params
  const pool = (await getMoviePool()).filter((movie) => movie.mediaType !== "tv")
  const genres = getAllGenres(pool)
  const label = labelForGenre(genre)
  const actualGenre = genres.find((item) => item.toLowerCase() === label.toLowerCase()) ?? genres.find((item) => item.toLowerCase().replace(/\s+/g, "-") === genre.toLowerCase())
  if (!actualGenre) notFound()
  const siteUrl = "https://zapmovie.vercel.app"
  return <main className="mx-auto w-full max-w-[1600px] px-3 pb-12 pt-24 sm:px-6 sm:pb-16 lg:px-10">
    <BreadcrumbJsonLd items={[{ name: "Home", url: siteUrl }, { name: "Movies", url: `${siteUrl}/movies` }, { name: `${actualGenre} Movies`, url: `${siteUrl}/movies/genre/${genre}` }]} />
    <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Movies", href: "/movies" }, { label: `${actualGenre} Movies` }]} />
    <Suspense fallback={<div className="min-h-screen" />}><BrowseClient movies={pool} genres={genres} initialGenre={actualGenre} heading={`${actualGenre} Movies Online`} /></Suspense>
  </main>
}

export function generateStaticParams() {
  return ["action", "comedy", "horror", "romance", "sci-fi", "drama"].map((genre) => ({ genre }))
}
