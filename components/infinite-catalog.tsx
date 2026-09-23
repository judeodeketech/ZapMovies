"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Loader2 } from "lucide-react"
import { MovieGrid } from "@/components/movie-grid"
import type { Movie } from "@/lib/movies"

export function InfiniteCatalog({ initial, type, genre }: { initial: Movie[]; type: "movie" | "tv"; genre?: string }) {
  const [items, setItems] = useState(initial)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [loading, setLoading] = useState(false)
  const sentinel = useRef<HTMLDivElement>(null)
  const loadMore = useCallback(async () => {
    if (loading || !hasMore) return
    setLoading(true)
    try {
      const next = page + 1
      const response = await fetch(`/api/catalog?type=${type}&page=${next}`)
      const data = await response.json()
      const filtered = (data.movies ?? []).filter((m: Movie) => !genre || m.genres.includes(genre))
      setItems((current) => [...current, ...filtered.filter((m: Movie) => !current.some((x) => x.slug === m.slug))])
      setPage(next)
      setHasMore(next < (data.totalPages ?? next))
    } finally { setLoading(false) }
  }, [hasMore, loading, page, type, genre])

  useEffect(() => {
    const node = sentinel.current
    if (!node) return
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) loadMore() }, { rootMargin: "800px" })
    observer.observe(node)
    return () => observer.disconnect()
  }, [loadMore])

  const visible = genre ? items.filter((m) => m.genres.includes(genre)) : items
  return <>
    {visible.length ? <MovieGrid movies={visible} /> : <p className="py-20 text-center text-muted-foreground">No titles in this category yet.</p>}
    <div ref={sentinel} className="flex min-h-20 items-center justify-center" aria-live="polite">
      {loading && <Loader2 className="size-5 animate-spin text-primary" />}
      {!hasMore && <span className="text-sm text-muted-foreground">You&apos;ve reached the end of this catalog.</span>}
    </div>
  </>
}
