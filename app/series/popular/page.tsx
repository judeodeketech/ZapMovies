import type { Metadata } from "next"
import { getCatalogPage } from "@/lib/imdb"
import { SeriesBrowseClient } from "@/app/series/series-browse-client"

export const revalidate = 3600
export const metadata: Metadata = { title: "Popular TV Series Online | ZapMovies", description: "Explore popular TV series online on ZapMovies. Browse shows by genre, seasons, episodes, and more.", alternates: { canonical: "/series/popular" } }

export default async function PopularSeriesPage() {
  const data = await getCatalogPage("tv", 1)
  return <main className="mx-auto w-full max-w-[1600px] px-3 pb-12 pt-24 sm:px-6 sm:pb-16 lg:px-10"><SeriesBrowseClient movies={data?.movies ?? []} genres={data?.genres ?? []} /></main>
}
