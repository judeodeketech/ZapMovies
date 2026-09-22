"use client"

import { useMemo, useState } from "react"
import { useSearchParams } from "next/navigation"
import { InfiniteCatalog } from "@/components/infinite-catalog"
import type { Movie } from "@/lib/movies"
import { cn } from "@/lib/utils"

type Sort = "popular" | "rating" | "year"

export function BrowseClient({ movies, genres, initialGenre: routeGenre, heading }: { movies: Movie[]; genres: string[]; initialGenre?: string; heading?: string }) {
  const params = useSearchParams()
  const initialGenre = routeGenre ?? params.get("genre") ?? "All"
  const [genre, setGenre] = useState(initialGenre)
  const [sort, setSort] = useState<Sort>("popular")

  const list = useMemo(() => {
    let result = genre === "All" ? [...movies] : movies.filter((m) => m.genres.includes(genre))
    result = result.sort((a, b) => {
      if (sort === "rating") return b.rating - a.rating
      if (sort === "year") return b.year - a.year
      return b.popularity - a.popularity
    })
    return result
  }, [genre, sort, movies])

  const genreOptions = ["All", ...genres]
  const sorts: { key: Sort; label: string }[] = [
    { key: "popular", label: "Popularity" },
    { key: "rating", label: "Rating" },
    { key: "year", label: "Newest" },
  ]

  return (
    <div className="mx-auto w-full max-w-[1600px] px-3 pb-12 pt-24 sm:px-6 sm:pb-16 lg:px-10">
      <div className="border-b border-border pb-6">
        <p className="text-sm font-medium uppercase tracking-widest text-primary">Browse</p>
        <h1 className="mt-2 font-serif text-4xl font-black text-foreground sm:text-5xl">
          {heading ?? "Explore Movies"}
        </h1>
        <p className="mt-2 text-muted-foreground">
          {list.length} title{list.length === 1 ? "" : "s"} to discover
        </p>
      </div>

      <div className="sticky top-16 z-30 -mx-4 mb-8 mt-2 flex flex-col gap-4 bg-background/80 px-4 py-4 backdrop-blur-xl sm:mx-0 sm:flex-row sm:items-center sm:justify-between sm:rounded-none sm:px-0">
        <div className="no-scrollbar flex gap-2 overflow-x-auto">
          {genreOptions.map((g) => (
            <button
              key={g}
              onClick={() => setGenre(g)}
              className={cn(
                "shrink-0 rounded-full px-4 py-2 text-sm font-medium transition",
                genre === g
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-muted-foreground hover:text-foreground",
              )}
            >
              {g}
            </button>
          ))}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="text-sm text-muted-foreground">Sort</span>
          <div className="flex rounded-full border border-border p-1">
            {sorts.map((s) => (
              <button
                key={s.key}
                onClick={() => setSort(s.key)}
                className={cn(
                  "rounded-full px-3 py-1.5 text-xs font-medium transition",
                  sort === s.key
                    ? "bg-secondary text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {list.length > 0 ? (
        <InfiniteCatalog initial={list} type="movie" genre={genre === "All" ? undefined : genre} />
      ) : (
        <p className="py-20 text-center text-muted-foreground">No movies in this category yet.</p>
      )}
    </div>
  )
}
