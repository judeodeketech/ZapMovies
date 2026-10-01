"use client"

import { useRef } from "react"
import Link from "next/link"
import { ChevronLeft, ChevronRight } from "lucide-react"
import type { Movie } from "@/lib/movies"
import { MovieCard } from "@/components/movie-card"

export function MovieRow({
  title,
  href,
  icon,
  movies,
}: {
  title: string
  href?: string
  icon?: React.ReactNode
  movies: Movie[]
}) {
  const scroller = useRef<HTMLDivElement>(null)

  const scroll = (dir: 1 | -1) => {
    const el = scroller.current
    if (!el) return
    el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: "smooth" })
  }

  return (
    <section className="group/row py-5">
      <div className="mb-4 flex items-center justify-between px-4 sm:px-6 lg:px-10">
        <h2 className="flex items-center gap-2.5 text-xl font-bold text-foreground sm:text-2xl">
          {icon && <span className="text-primary">{icon}</span>}
          {title}
        </h2>
        {href && (
          <div className="flex items-center gap-2">
            <Link
              href={href}
              className="flex items-center gap-1 text-sm font-medium text-primary transition hover:brightness-110"
            >
              View All
              <ChevronRight className="size-4" />
            </Link>
          </div>
        )}
      </div>

      <div className="relative">
        <button
          onClick={() => scroll(-1)}
          className="absolute left-2 top-1/2 z-10 hidden -translate-y-1/2 items-center justify-center rounded-full bg-background/80 p-2 text-foreground opacity-0 shadow-lg backdrop-blur transition hover:bg-background group-hover/row:opacity-100 lg:flex"
          aria-label="Scroll left"
        >
          <ChevronLeft className="size-5" />
        </button>
        <div
          ref={scroller}
          className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-4 sm:px-6 lg:px-10"
        >
          {movies.map((movie) => (
            <div
              key={movie.slug}
              className="w-[42vw] shrink-0 snap-start sm:w-[30vw] md:w-[23vw] lg:w-[17vw] xl:w-[14vw]"
            >
              <MovieCard movie={movie} />
            </div>
          ))}
        </div>
        <button
          onClick={() => scroll(1)}
          className="absolute right-2 top-1/2 z-10 hidden -translate-y-1/2 items-center justify-center rounded-full bg-background/80 p-2 text-foreground opacity-0 shadow-lg backdrop-blur transition hover:bg-background group-hover/row:opacity-100 lg:flex"
          aria-label="Scroll right"
        >
          <ChevronRight className="size-5" />
        </button>
      </div>
    </section>
  )
}
