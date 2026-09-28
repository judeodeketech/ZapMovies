"use client"

import { Eye } from "lucide-react"
import { useEffect, useState } from "react"

const VIEW_PRESETS = [50_000, 48_000, 57_000, 46_000, 288_000, 450_000, 376_000, 490_000, 34_000, 1_060_000, 995_000, 684_000, 410_000, 236_000, 15_000, 100_000, 237_000]

function getPresetViews(mediaKey: string) {
  let hash = 0
  for (const character of mediaKey) hash = (hash * 31 + character.charCodeAt(0)) >>> 0
  return VIEW_PRESETS[hash % VIEW_PRESETS.length]
}

function formatViews(value: number) {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(2).replace(/0$/, "")}m`
  return `${Math.floor(value / 1000)}k`
}

export function ViewCounter({ mediaKey }: { mediaKey: string }) {
  const [views, setViews] = useState(() => getPresetViews(mediaKey))

  useEffect(() => {
    const storageKey = `zapmovies-views-${mediaKey}`
    const current = Number(window.localStorage.getItem(storageKey)) || getPresetViews(mediaKey)
    const next = current + 1
    window.localStorage.setItem(storageKey, String(next))
    setViews(next)
  }, [mediaKey])

  const formattedViews = formatViews(views)

  return <div className="mt-4 flex items-center gap-2 text-lg font-semibold tracking-tight text-foreground" aria-label={`${views.toLocaleString()} views`}><Eye className="size-5 text-primary" aria-hidden="true" />{formattedViews} Views</div>
}
