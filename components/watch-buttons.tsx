"use client"

import { Play, Plus } from "lucide-react"
import type { Movie } from "@/lib/movies"
import { useTrailer } from "@/components/trailer-provider"

export function WatchButtons({ movie, only }: { movie: Movie; only?: "trailer" | "actions" }) {
  const { open, toggleWatchlist, isWatchlisted } = useTrailer()
  const showTrailer = !only || only === "trailer"
  const showActions = !only || only === "actions"

  return (
    <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center">
      {showTrailer && <button
        onClick={() => open(movie)}
        className="flex items-center gap-2 rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-[0_0_30px_rgba(245,165,36,0.3)] transition hover:brightness-110 sm:px-7 sm:py-3.5"
      >
        <Play className="size-5 fill-current" />
        Watch Trailer
      </button>}
      {showActions && <>
      <button
        onClick={() => toggleWatchlist(movie)}
        className="flex items-center gap-2 rounded-full border border-border bg-background/50 px-7 py-3.5 text-sm font-semibold text-foreground backdrop-blur transition hover:bg-secondary"
      >
        <Plus className="size-5" />
        {isWatchlisted(movie) ? "In Watchlist" : "Watchlist"}
      </button>
      </>}
    </div>
  )
}
