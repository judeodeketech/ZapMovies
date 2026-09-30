"use client"

import { createContext, useCallback, useContext, useEffect, useState } from "react"
import { X } from "lucide-react"
import type { Movie } from "@/lib/movies"

type TrailerContextValue = {
  open: (movie: Movie) => void
  close: () => void
  watchlist: Movie[]
  toggleWatchlist: (movie: Movie) => void
  isWatchlisted: (movie: Movie) => boolean
}

const TrailerContext = createContext<TrailerContextValue | null>(null)

export function useTrailer() {
  const ctx = useContext(TrailerContext)
  if (!ctx) throw new Error("useTrailer must be used within TrailerProvider")
  return ctx
}

export function TrailerProvider({ children }: { children: React.ReactNode }) {
  const [movie, setMovie] = useState<Movie | null>(null)
  const [watchlist, setWatchlist] = useState<Movie[]>([])

  const toggleWatchlist = useCallback((item: Movie) => {
    setWatchlist((current) => current.some((m) => m.slug === item.slug) ? current.filter((m) => m.slug !== item.slug) : [...current, item])
  }, [])
  const isWatchlisted = useCallback((item: Movie) => watchlist.some((m) => m.slug === item.slug), [watchlist])

  const open = useCallback((m: Movie) => setMovie(m), [])
  const close = useCallback(() => setMovie(null), [])

  useEffect(() => {
    if (!movie) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close()
    }
    document.addEventListener("keydown", onKey)
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", onKey)
      document.body.style.overflow = ""
    }
  }, [movie, close])

  return (
    <TrailerContext.Provider value={{ open, close, watchlist, toggleWatchlist, isWatchlisted }}>
      {children}
      {movie && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={close}
          role="dialog"
          aria-modal="true"
          aria-label={`${movie.title} trailer`}
        >
          <div
            className="relative w-full max-w-5xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-widest text-primary">
                  Full Movie Online
                </p>
                <h2 className="font-serif text-xl font-bold text-foreground sm:text-2xl">
                  {movie.title}
                </h2>
              </div>
              <button
                onClick={close}
                className="flex size-10 items-center justify-center rounded-full bg-secondary text-secondary-foreground transition hover:bg-accent"
                aria-label="Close trailer"
              >
                <X className="size-5" />
              </button>
            </div>
            <div className="relative aspect-video overflow-hidden rounded-xl border border-border bg-black shadow-2xl">
              {movie.trailerId ? (
                <iframe
                  className="absolute inset-0 size-full"
                  src={`https://www.youtube.com/embed/${movie.trailerId}?autoplay=1&rel=0&modestbranding=1`}
                  title={`${movie.title} trailer`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center">
                  <p className="font-serif text-lg font-semibold text-foreground">
                    No trailer available yet
                  </p>
                  <p className="max-w-sm text-sm text-muted-foreground">
                    This title doesn&apos;t have an official trailer in our catalog right now.
                  </p>
                  <a
                    href={`https://www.youtube.com/results?search_query=${encodeURIComponent(
                      `${movie.title} ${movie.year} trailer`,
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:brightness-110"
                  >
                    Search on YouTube
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </TrailerContext.Provider>
  )
}
