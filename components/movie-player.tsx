"use client"

import { useRef } from "react"
import { Maximize } from "lucide-react"

interface MoviePlayerProps {
  imdbId?: string | null
  tmdbId?: number | null
  vidsrcBaseUrl?: string
}

export function MoviePlayer({ imdbId, tmdbId, vidsrcBaseUrl = "https://vidsrc.sh" }: MoviePlayerProps) {
  const contentId = imdbId?.startsWith("tt") ? imdbId : tmdbId
  const embedUrl = contentId ? `${vidsrcBaseUrl}/embed/movie/${contentId}` : null
  const playerRef = useRef<HTMLDivElement>(null)

  async function toggleFullscreen() {
    const element = playerRef.current
    if (!element) return
    try {
      if (!document.fullscreenElement) {
        await element.requestFullscreen?.()
        const orientation = screen.orientation as ScreenOrientation & { lock?: (mode: "landscape") => Promise<void> }
        try { await orientation?.lock?.("landscape") } catch { /* orientation lock is browser-dependent */ }
      } else {
        await document.exitFullscreen?.()
        try { screen.orientation?.unlock?.() } catch { /* unsupported on some browsers */ }
      }
    } catch {
      // Fullscreen is unavailable; keep normal playback intact.
    }
  }

  if (!embedUrl) {
    return <div className="flex aspect-video w-full items-center justify-center rounded-xl border border-border bg-card text-sm text-muted-foreground">Video unavailable</div>
  }

  return (
    <div ref={playerRef} className="relative aspect-video w-full overflow-hidden bg-slate-950 shadow-2xl">
      <iframe
        src={embedUrl}
        title="Movie stream"
        className="absolute inset-0 size-full border-0"
        allow="autoplay; fullscreen; picture-in-picture"
        allowFullScreen
        referrerPolicy="origin"
      />
      <button type="button" onClick={toggleFullscreen} aria-label="Enter fullscreen landscape mode" className="absolute bottom-3 right-3 z-40 grid size-10 place-items-center rounded-full bg-black/70 text-white transition hover:bg-black" title="Fullscreen"><Maximize className="size-5" /></button>
    </div>
  )
}
