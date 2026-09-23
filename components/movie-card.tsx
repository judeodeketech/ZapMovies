"use client"

import Image from "next/image"
import Link from "next/link"
import { Bookmark, Heart, Play, Star } from "lucide-react"
import type { Movie } from "@/lib/movies"
import { useTrailer } from "@/components/trailer-provider"
import { NewBadge, QualityBadge } from "@/components/quality-badge"

export function MovieCard({ movie }: { movie: Movie }) {
  const { open } = useTrailer()

  return (
    <div className="group relative">
      <div className="relative aspect-[2/3] overflow-hidden rounded-xl border border-border bg-card">
        <Link href={`${movie.mediaType === "tv" ? "/series" : "/movie"}/${movie.slug}`} aria-label={`${movie.title}${movie.mediaType === "tv" ? " series" : " movie"}`}>
          <Image
            src={movie.poster || "/placeholder.svg"}
            alt={`${movie.title} poster`}
            fill
            sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 16vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent opacity-0 transition duration-300 group-hover:opacity-100" />
        </Link>

        <div className="pointer-events-none absolute left-2 top-2 flex gap-1.5">
          <QualityBadge quality={movie.quality} />
        </div>
        {movie.isNew && (
          <div className="pointer-events-none absolute right-2 top-2">
            <NewBadge />
          </div>
        )}

        <div className="absolute inset-x-0 bottom-0 flex translate-y-2 items-center justify-between p-3 opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <button
            onClick={() => open(movie)}
            className="flex size-11 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition hover:brightness-110"
            aria-label={`Play ${movie.title} trailer`}
          >
            <Play className="size-5 fill-current" />
          </button>
          <div className="flex gap-1.5">
            <button
              className="flex size-9 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur transition hover:bg-black/80"
              aria-label="Add to favorites"
            >
              <Heart className="size-4" />
            </button>
            <button
              className="flex size-9 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur transition hover:bg-black/80"
              aria-label="Add to watchlist"
            >
              <Bookmark className="size-4" />
            </button>
          </div>
        </div>
      </div>

      <Link href={`${movie.mediaType === "tv" ? "/series" : "/movie"}/${movie.slug}`} className="mt-2.5 block">
        <h3 className="line-clamp-2 text-sm font-semibold leading-5 text-foreground transition group-hover:text-primary">
          {movie.title}
        </h3>
        <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
          <span className="flex items-center gap-1 font-medium text-primary">
            <Star className="size-3 fill-current" />
            {movie.rating.toFixed(1)}
          </span>
          <span>{movie.year}</span>
        </div>
      </Link>
    </div>
  )
}
