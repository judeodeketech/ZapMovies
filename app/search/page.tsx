import { getMoviePool } from "@/lib/imdb"
import { SearchClient } from "./search-client"

export const revalidate = 3600

export default async function SearchPage() {
  const pool = await getMoviePool()
  return <SearchClient movies={pool} />
}
