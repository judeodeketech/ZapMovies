"use client"

import { useRef } from "react"
import { Maximize } from "lucide-react"

interface TVPlayerProps {
  imdbId?: string | null
  tmdbId?: number | null
  seasonNumber: number
  episodeNumber: number
  vidsrcBaseUrl?: string
}

export function TVPlayer({ tmdbId, seasonNumber, episodeNumber, vidsrcBaseUrl = "https://vidsrc.sh" }: TVPlayerProps) {
  const embedUrl = tmdbId ? `${vidsrcBaseUrl}/embed/tv/${tmdbId}/${seasonNumber}/${episodeNumber}` : null
  const playerRef = useRef<HTMLDivElement>(null)
  const valid = tmdbId && Number.isInteger(tmdbId) && tmdbId > 0 && Number.isInteger(seasonNumber) && seasonNumber > 0 && Number.isInteger(episodeNumber) && episodeNumber > 0

  async function toggleFullscreen() {
    const element = playerRef.current
    if (!element) return
    try {
      if (!document.fullscreenElement) {
        await element.requestFullscreen?.()
        const orientation = screen.orientation as ScreenOrientation & { lock?: (mode: "landscape") => Promise<void> }
        try { await orientation?.lock?.("landscape") } catch {}
      } else {
        await document.exitFullscreen?.()
        try { screen.orientation?.unlock?.() } catch {}
      }
    } catch {}
  }

  if (!valid || !embedUrl) return <div className="flex aspect-video w-full items-center justify-center rounded-xl border border-border bg-card text-sm text-muted-foreground">Video unavailable</div>

  return (
    <div ref={playerRef} className="relative aspect-video w-full overflow-hidden bg-slate-950 shadow-2xl">
      <iframe
        src={embedUrl}
        title={`TV episode ${seasonNumber} episode ${episodeNumber}`}
        className="absolute inset-0 size-full border-0"
        allow="autoplay; fullscreen; picture-in-picture"
        allowFullScreen
        referrerPolicy="origin"
      />
      <button type="button" onClick={toggleFullscreen} aria-label="Enter fullscreen landscape mode" className="absolute bottom-3 right-3 z-40 grid size-10 place-items-center rounded-full bg-black/70 text-white transition hover:bg-black" title="Fullscreen"><Maximize className="size-5" /></button>
    </div>
  )
}
