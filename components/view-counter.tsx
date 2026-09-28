"use client"

import { useEffect, useState } from "react"

const STARTING_VIEWS = 875_000

export function ViewCounter({ mediaKey }: { mediaKey: string }) {
  const [views, setViews] = useState(STARTING_VIEWS)

  useEffect(() => {
    const storageKey = `zapmovies-views-${mediaKey}`
    const current = Number(window.localStorage.getItem(storageKey)) || STARTING_VIEWS
    const next = current + 1
    window.localStorage.setItem(storageKey, String(next))
    setViews(next)
  }, [mediaKey])

  return <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground" aria-label={`${views.toLocaleString()} views`}><span className="size-1.5 rounded-full bg-primary" />{views.toLocaleString()} views</div>
}
