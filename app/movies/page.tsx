import { Suspense } from "react"
import { getMoviePool } from "@/lib/imdb"
import { getAllGenres } from "@/lib/movies"
import { BrowseClient } from "./browse-client"
import { socialMetadata } from "@/lib/seo"

export const revalidate = 3600
export const metadata = {
  title: "Movies Online – Popular, Latest & New Movies | ZapMovies",
  description: "Explore movies online on ZapMovies. Discover popular movies, latest releases, new movies and films across action, comedy, horror, romance, sci-fi, drama and more.",
  alternates: { canonical: "/movies" },
  ...socialMetadata("Movies Online – Popular, Latest & New Movies | ZapMovies", "Explore popular movies, recent releases, and films across action, comedy, horror, romance, sci-fi, and more genres.", "/movies"),
}

export default async function MoviesPage() {
  const pool = await getMoviePool()
  const movies = pool.filter((movie) => movie.mediaType !== "tv")
  const genres = getAllGenres(movies)

  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <BrowseClient movies={movies} genres={genres} />
    </Suspense>
  )
}
