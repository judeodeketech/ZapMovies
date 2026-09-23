import { Suspense } from "react"
import { getMoviePool } from "@/lib/imdb"
import { getAllGenres } from "@/lib/movies"
import { BrowseClient } from "./browse-client"

export const revalidate = 3600
export const metadata = { title: "Movies Online – Popular, Latest & New Movies | ZapMovies", description: "Explore movies online on ZapMovies. Discover popular movies, latest releases, new movies and films across action, comedy, horror, romance, sci-fi, drama and more.", alternates: { canonical: "/movies" } }

export default async function MoviesPage() {
  const pool = await getMoviePool()
  const genres = getAllGenres(pool)

  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <BrowseClient movies={pool} genres={genres} />
    </Suspense>
  )
}
