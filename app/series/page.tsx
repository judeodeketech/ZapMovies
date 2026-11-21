import type { Metadata } from "next"
import { Tv } from "lucide-react"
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

export default async function SeriesPage() {
  const data = await getCatalogPage("tv", 1)
  return <main className="mx-auto w-full max-w-[1600px] px-3 pb-12 pt-24 sm:px-6 sm:pb-16 lg:px-10">
    <div className="mb-8 border-b border-border pb-6"><p className="text-sm font-medium uppercase tracking-widest text-primary">Series</p><h1 className="mt-2 flex items-center gap-3 font-serif text-4xl font-black text-foreground sm:text-5xl"><Tv className="size-8 text-primary" /> Popular TV Series</h1><p className="mt-2 text-muted-foreground">Explore action, drama, thriller, comedy, horror, romance, sci-fi, crime, fantasy, mystery, documentary, animation, and more TV series categories.</p></div>
    <SeriesBrowseClient movies={data?.movies ?? []} genres={data?.genres ?? []} />
  </main>
}
