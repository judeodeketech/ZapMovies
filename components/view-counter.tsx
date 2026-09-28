"use client"

import { Eye } from "lucide-react"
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

  const formattedViews = `${Math.floor(views / 1000)}k`

  return <div className="mt-4 flex items-center gap-2 text-lg font-semibold tracking-tight text-foreground" aria-label={`${views.toLocaleString()} views`}><Eye className="size-5 text-primary" aria-hidden="true" />{formattedViews} Views</div>
}
