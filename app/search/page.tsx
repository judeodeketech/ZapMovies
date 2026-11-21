import type { Metadata } from "next"
import { getMoviePool } from "@/lib/imdb"
import { SearchClient } from "./search-client"

export const metadata: Metadata = {
  title: "Search Movies & TV Series | ZapMovies",
  description: "Search the ZapMovies catalog for movies and TV series.",
  robots: { index: false, follow: true },
}

export const revalidate = 3600

export default async function SearchPage() {
  const pool = await getMoviePool()
  return <SearchClient movies={pool} />
}
