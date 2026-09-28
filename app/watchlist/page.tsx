"use client"

import { MovieRow } from "@/components/movie-row"
import { useTrailer } from "@/components/trailer-provider"

export default function WatchlistPage() {
  const { watchlist } = useTrailer()

  return (
    <main className="mx-auto w-full max-w-[1600px] px-3 pb-12 pt-24 sm:px-6 lg:px-10">
      <h1 className="text-3xl font-bold text-foreground">My Watchlist</h1>
      <p className="mt-2 text-muted-foreground">Titles you saved to watch later.</p>
      {watchlist.length ? <MovieRow title="Saved Titles" movies={watchlist} /> : <div className="mt-8 rounded-2xl bg-card/50 p-8 text-center text-muted-foreground">Your watchlist is empty.</div>}
    </main>
  )
}
