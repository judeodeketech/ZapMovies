import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Suspense } from "react"
import { getMoviePool } from "@/lib/imdb"
import { BrowseClient } from "@/app/movies/browse-client"
import { socialMetadata } from "@/lib/seo"

const categories = {
  popular: { title: "Popular Movies Online", description: "Explore popular movies online on ZapMovies." },
  latest: { title: "Latest Movies Online", description: "Discover the latest movie releases and recent additions on ZapMovies." },
  new: { title: "New Movies Online", description: "Find new movies online and discover your next film on ZapMovies." },
} as const

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }): Promise<Metadata> {
  const { category } = await params
  const content = categories[category as keyof typeof categories]
  if (!content) return { title: "Movies — ZapMovies", robots: { index: false, follow: true } }
  const title = `${content.title} | ZapMovies`
  return { title, description: content.description, alternates: { canonical: `/movies/${category}` }, ...socialMetadata(title, content.description, `/movies/${category}`) }
}

export default async function MovieCategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params
  const content = categories[category as keyof typeof categories]
  if (!content) notFound()
  const pool = (await getMoviePool()).filter((movie) => movie.mediaType !== "tv")
  const movies = category === "popular" ? [...pool].sort((a, b) => b.popularity - a.popularity) : category === "latest" ? [...pool].sort((a, b) => b.year - a.year) : pool.filter((movie) => movie.isNew)
  return <main className="mx-auto w-full max-w-[1600px] px-3 pb-12 pt-24 sm:px-6 sm:pb-16 lg:px-10"><Suspense fallback={<div className="min-h-screen" />}><BrowseClient movies={movies} genres={[]} heading={content.title} /></Suspense></main>
}

export function generateStaticParams() { return Object.keys(categories).map((category) => ({ category })) }
export const revalidate = 3600
