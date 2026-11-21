"use client"

import { useMemo, useState } from "react"
import { InfiniteCatalog } from "@/components/infinite-catalog"
import type { Movie } from "@/lib/movies"
import { cn } from "@/lib/utils"

const SERIES_GENRES = [
  "Action", "Adventure", "Animation", "Comedy", "Crime", "Documentary", "Drama",
  "Family", "Fantasy", "History", "Horror", "Mystery", "News", "Reality",
  "Romance", "Science Fiction", "Thriller", "War", "Western",
]

export function SeriesBrowseClient({ movies = [], genres = [], initialGenre = "All", heading }: { movies?: Movie[]; genres?: string[]; initialGenre?: string; heading?: string }) {
  const [genre, setGenre] = useState(initialGenre)
  const options = ["All", ...Array.from(new Set([...SERIES_GENRES, ...genres]))]
  const filtered = useMemo(() => genre === "All" ? movies : movies.filter((movie) => movie.genres.includes(genre)), [genre, movies])

  return <>
    {heading && <h1 className="mb-6 font-serif text-3xl font-black text-foreground sm:text-4xl">{heading}</h1>}
    <section aria-labelledby="series-genres-heading" className="mb-8 rounded-2xl border border-border bg-card/30 p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <h2 id="series-genres-heading" className="text-lg font-bold text-foreground">Browse TV Series by Genre</h2>
          <p className="mt-1 text-sm text-muted-foreground">Explore shows by action, drama, thriller, comedy, horror, and more.</p>
        </div>
        <span className="hidden text-xs text-muted-foreground sm:inline">{options.length - 1} genres</span>
      </div>
      <nav aria-label="TV series genres" className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1 sm:flex-wrap">
        {options.map((option) => <button key={option} type="button" onClick={() => setGenre(option)} aria-pressed={genre === option} className={cn("shrink-0 rounded-full px-4 py-2 text-sm font-medium transition", genre === option ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground")}>{option}</button>)}
      </nav>
    </section>
    <InfiniteCatalog initial={filtered} type="tv" genre={genre === "All" ? undefined : genre} />
  </>
}
