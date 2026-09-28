"use client"

import { useEffect, useMemo, useState } from "react"
import { Search as SearchIcon, X } from "lucide-react"
import { MovieGrid } from "@/components/movie-grid"
import { searchMovies, type Movie } from "@/lib/movies"

const SUGGESTIONS = ["Sci-Fi", "Action", "Drama", "Crime", "2024"]

export function SearchClient({ movies }: { movies: Movie[] }) {
  const [query, setQuery] = useState("")
  const [remoteResults, setRemoteResults] = useState<Movie[]>([])

  useEffect(() => {
    const value = query.trim()
    if (!value) { setRemoteResults([]); return }
    const controller = new AbortController()
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(value)}`, { signal: controller.signal })
        if (response.ok) setRemoteResults((await response.json()).results ?? [])
      } catch (error) {
        if ((error as Error).name !== "AbortError") console.log("[v0] Search request failed", error)
      }
    }, 250)
    return () => { window.clearTimeout(timer); controller.abort() }
  }, [query])

  const localResults = useMemo(() => (query.trim() ? searchMovies(movies, query) : []), [query, movies])
  const results = useMemo(() => {
    const merged = new Map<string, Movie>()
    for (const movie of [...remoteResults, ...localResults]) merged.set(`${movie.mediaType ?? "movie"}-${movie.slug}`, movie)
    return Array.from(merged.values())
  }, [localResults, remoteResults])
  const trending = useMemo(
    () => [...movies].sort((a, b) => b.popularity - a.popularity).slice(0, 6),
    [movies],
  )

  return (
    <div className="mx-auto max-w-[1600px] px-4 pb-16 pt-24 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-center font-serif text-4xl font-black text-foreground sm:text-5xl">
          Find your next film
        </h1>
        <div className="relative mt-8">
          <SearchIcon className="pointer-events-none absolute left-5 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.nativeEvent.isComposing && e.keyCode !== 229) {
                e.currentTarget.blur()
              }
            }}
            placeholder="Search movies, genres, directors, cast..."
            className="w-full rounded-full border border-border bg-card py-4 pl-14 pr-14 text-base text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-ring"
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              className="absolute right-4 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition hover:bg-secondary hover:text-foreground"
              aria-label="Clear search"
            >
              <X className="size-5" />
            </button>
          )}
        </div>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              onClick={() => setQuery(s)}
              className="rounded-full border border-border bg-secondary/50 px-3 py-1.5 text-xs font-medium text-muted-foreground transition hover:border-primary hover:text-foreground"
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-14">
        {query.trim() ? (
          results.length > 0 ? (
            <>
              <h2 className="mb-6 text-lg font-semibold text-foreground">
                {results.length} result{results.length === 1 ? "" : "s"} for{" "}
                <span className="text-primary">&ldquo;{query}&rdquo;</span>
              </h2>
              <MovieGrid movies={results} />
            </>
          ) : (
            <div className="py-16 text-center">
              <p className="text-lg font-semibold text-foreground">No matches found</p>
              <p className="mt-2 text-muted-foreground">
                Try a different title, genre, or year.
              </p>
            </div>
          )
        ) : (
          <>
            <h2 className="mb-6 text-lg font-semibold text-foreground">Trending searches</h2>
            <MovieGrid movies={trending} />
          </>
        )}
      </div>
    </div>
  )
}
