import type { Metadata } from "next"
import { getCatalogPage } from "@/lib/imdb"
import { SeriesBrowseClient } from "@/app/series/series-browse-client"
import { socialMetadata } from "@/lib/seo"

export const revalidate = 3600
export const metadata: Metadata = {
  title: "Popular TV Series Online | ZapMovies",
  description: "Explore popular TV series online on ZapMovies. Browse shows by genre, seasons, episodes, and more.",
  alternates: { canonical: "/series" },
  ...socialMetadata("Popular TV Series Online | ZapMovies", "Explore popular TV series, browse shows by genre, and find your next series to watch.", "/series"),
}

export default async function PopularSeriesPage() {
  const data = await getCatalogPage("tv", 1)
  return <main className="mx-auto w-full max-w-[1600px] px-3 pb-12 pt-24 sm:px-6 sm:pb-16 lg:px-10"><SeriesBrowseClient movies={data?.movies ?? []} genres={data?.genres ?? []} heading="Popular TV Series" /></main>
}
