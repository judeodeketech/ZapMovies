"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useState } from "react"
import { ChevronDown, Clock, Info, Play, Plus, Smartphone, Star } from "lucide-react"
import type { Movie } from "@/lib/movies"
import { useTrailer } from "@/components/trailer-provider"
import { formatRuntime } from "@/lib/movies"

export function Hero({ movie, trending = [] }: { movie: Movie; trending?: Movie[] }) {
  const { open } = useTrailer()
  const candidates = trending.length > 0 ? trending : [movie]
  const [activeIndex, setActiveIndex] = useState(() => Math.max(0, candidates.findIndex((item) => item.slug === movie.slug)))
  const activeMovie = candidates[activeIndex] ?? movie

  useEffect(() => {
    if (candidates.length < 2) return
    const timer = window.setInterval(() => setActiveIndex((index) => (index + 1) % candidates.length), 8000)
    return () => window.clearInterval(timer)
  }, [candidates.length])

  return (
    <section className="relative flex min-h-[92vh] items-end overflow-hidden">
      {activeMovie.trailerId ? (
        <div className="pointer-events-none absolute inset-0 overflow-hidden bg-black" aria-hidden="true">
          <iframe
            key={activeMovie.trailerId}
            src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(activeMovie.trailerId)}?autoplay=1&mute=1&controls=0&loop=1&playlist=${encodeURIComponent(activeMovie.trailerId)}&playsinline=1&rel=0&modestbranding=1`}
            title=""
            tabIndex={-1}
            className="absolute left-1/2 top-1/2 h-[56.25vw] min-h-full w-[177.78vh] min-w-full -translate-x-1/2 -translate-y-1/2 border-0"
            allow="autoplay; encrypted-media; picture-in-picture"
          />
        </div>
      ) : (
        <Image
          src={activeMovie.backdrop || activeMovie.poster}
          alt={`${activeMovie.title} backdrop`}
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-background/20" />
      <div className="absolute inset-0 bg-gradient-to-r from-background via-background/40 to-transparent" />

      <div className="relative z-10 mx-auto w-full max-w-[1600px] px-4 pb-20 pt-28 sm:px-6 lg:px-10">
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            {activeMovie.isNew && (
              <span className="rounded-md bg-secondary px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-foreground">
                New
              </span>
            )}
            {activeMovie.isTrending && (
              <span className="rounded-md bg-trending px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-trending-foreground">
                Trending
              </span>
            )}
            <span className="rounded-md bg-primary px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-primary-foreground">
              {activeMovie.quality}
            </span>
          </div>

          <div role="heading" aria-level={2} className="mt-5 text-balance font-serif text-5xl font-black leading-[0.95] text-foreground sm:text-6xl lg:text-7xl">
            {activeMovie.title}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
            <span className="flex items-center gap-1.5 font-semibold text-primary">
              <Star className="size-4 fill-current" />
              {activeMovie.rating.toFixed(1)} <span className="text-muted-foreground">IMDb</span>
            </span>
            <span className="text-muted-foreground">{activeMovie.year}</span>
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <Clock className="size-4" />
              {formatRuntime(activeMovie.runtime)}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {activeMovie.genres.map((g) => (
                <span
                  key={g}
                  className="rounded-full border border-border bg-background/40 px-3 py-1 text-xs font-medium text-foreground backdrop-blur"
                >
                  {g}
                </span>
              ))}
            </div>
          </div>

          <p className="mt-5 max-w-xl text-pretty text-base leading-relaxed text-muted-foreground">
            {activeMovie.description}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              onClick={() => open(activeMovie)}
              className="flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-primary-foreground shadow-[0_0_30px_rgba(245,165,36,0.3)] transition hover:brightness-110"
            >
              <Play className="size-5 fill-current" />
              Watch Now
            </button>
            <Link
              href={`${activeMovie.mediaType === "tv" ? "/series" : "/movie"}/${activeMovie.slug}`}
              className="flex items-center gap-2 rounded-full border border-border bg-background/50 px-7 py-3.5 text-sm font-semibold text-foreground backdrop-blur transition hover:bg-secondary"
            >
              <Info className="size-5" />
              More Info
            </Link>
            <Link
              href="/download-app"
              className="flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-6 py-3.5 text-sm font-semibold text-primary backdrop-blur transition hover:bg-primary/20"
            >
              <Smartphone className="size-5" />
              Get the App
            </Link>
            <button
              className="flex size-12 items-center justify-center rounded-full border border-border bg-background/50 text-foreground backdrop-blur transition hover:bg-secondary"
              aria-label="Add to watchlist"
            >
              <Plus className="size-5" />
            </button>
          </div>
        </div>
      </div>

      <div className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2 text-muted-foreground">
        <ChevronDown className="size-6 animate-bounce" />
      </div>
    </section>
  )
}
