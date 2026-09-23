"use client"

import { ExternalLink, Play, Plus, Share2 } from "lucide-react"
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
        className="flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-primary-foreground shadow-[0_0_30px_rgba(245,165,36,0.3)] transition hover:brightness-110"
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
      <a
        href={`https://www.imdb.com/title/${movie.imdbId}/`}
        target="_blank"
        rel="noreferrer"
        className="flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-primary-foreground shadow-[0_0_30px_rgba(245,165,36,0.3)] transition hover:brightness-110"
      >
        <ExternalLink className="size-4" />
        Watch Online
      </a>
      <button
        className="flex size-12 items-center justify-center rounded-full border border-border bg-background/50 text-foreground backdrop-blur transition hover:bg-secondary"
        onClick={async () => {
          const url = window.location.href
          if (navigator.share) await navigator.share({ title: movie.title, url })
          else await navigator.clipboard.writeText(url)
        }}
        aria-label="Share movie"
      />
      </>}
    </div>
  )
}
