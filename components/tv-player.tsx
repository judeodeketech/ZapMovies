"use client"

import { useEffect, useRef, useState } from "react"
import { Maximize, RefreshCw } from "lucide-react"

interface TVPlayerProps {
  imdbId?: string | null
  tmdbId?: number | null
  seasonNumber: number
  episodeNumber: number
  vidsrcBaseUrl?: string
}

export function TVPlayer({ imdbId, tmdbId, seasonNumber, episodeNumber, vidsrcBaseUrl = "https://vidsrc.sh" }: TVPlayerProps) {
  const contentId = imdbId?.startsWith("tt") ? imdbId : tmdbId
  const embedBaseUrl = contentId ? `${vidsrcBaseUrl.replace(/\/$/, "")}/embed/tv/${contentId}/${seasonNumber}/${episodeNumber}` : null
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  const [fallback, setFallback] = useState(false)
  const playerRef = useRef<HTMLDivElement>(null)
  const restoreTimerRef = useRef<number | null>(null)
  const valid = tmdbId && Number.isInteger(tmdbId) && tmdbId > 0 && Number.isInteger(seasonNumber) && seasonNumber > 0 && Number.isInteger(episodeNumber) && episodeNumber > 0

  useEffect(() => {
    setLoaded(false)
    setFailed(false)
  }, [tmdbId, seasonNumber, episodeNumber])

  useEffect(() => {
    const wrapper = playerRef.current
    if (!wrapper) return
    const originalOpen = window.open
    const originalCreateElement = document.createElement
    const createElement = originalCreateElement.bind(document)
    const handleCapturedClick = () => {
      window.open = (() => null) as typeof window.open
      document.createElement = ((tagName: string, options?: ElementCreationOptions) => {
        const element = createElement(tagName, options)
        if (tagName.toLowerCase() === "a") element.setAttribute("target", "_self")
        return element
      }) as typeof document.createElement
      if (restoreTimerRef.current) window.clearTimeout(restoreTimerRef.current)
      restoreTimerRef.current = window.setTimeout(() => {
        window.open = originalOpen
        document.createElement = originalCreateElement
      }, 150)
    }
    wrapper.addEventListener("click", handleCapturedClick, { capture: true })
    return () => {
      wrapper.removeEventListener("click", handleCapturedClick, { capture: true })
      if (restoreTimerRef.current) window.clearTimeout(restoreTimerRef.current)
      window.open = originalOpen
      document.createElement = originalCreateElement
    }
  }, [])

  async function toggleFullscreen() {
    const element = playerRef.current
    if (!element) return
    try {
      if (!document.fullscreenElement) {
        await element.requestFullscreen?.()
        const orientation = screen.orientation as ScreenOrientation & { lock?: (mode: OrientationLockType) => Promise<void> }
        try { await orientation?.lock?.("landscape") } catch {}
      } else {
        await document.exitFullscreen?.()
        try { screen.orientation?.unlock?.() } catch {}
      }
    } catch {}
  }

  if (!valid || !embedBaseUrl) return <div className="flex aspect-video w-full items-center justify-center rounded-xl border border-border bg-card text-sm text-muted-foreground">Video unavailable</div>

  return (
    <div ref={playerRef} className="relative aspect-[16/10] w-full overflow-hidden bg-slate-950 shadow-2xl">
      {!loaded && !failed && <div className="absolute inset-0 z-10 animate-pulse bg-muted/20" aria-label="Loading video" />}
      {failed ? <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-center text-sm text-muted-foreground"><p>Unable to load this episode.</p><button type="button" onClick={() => { setFailed(false); setLoaded(false) }} className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 font-semibold text-foreground hover:bg-secondary"><RefreshCw className="size-4" />Retry</button></div> : <iframe key={`${contentId}-${seasonNumber}-${episodeNumber}-${fallback}`} src={fallback ? `https://vidlink.pro/tv/${tmdbId ?? contentId}/${seasonNumber}/${episodeNumber}` : embedBaseUrl} title={`TV episode ${seasonNumber} episode ${episodeNumber}`} className="absolute inset-0 size-full border-0" allow="autoplay; fullscreen; picture-in-picture" allowFullScreen referrerPolicy="origin" onLoad={() => setLoaded(true)} onError={() => { if (!fallback) { setFallback(true); setLoaded(false) } else setFailed(true) }} />}
      <button type="button" onClick={toggleFullscreen} aria-label="Enter fullscreen landscape mode" className="absolute bottom-3 right-3 z-40 grid size-10 place-items-center rounded-full bg-black/70 text-white transition hover:bg-black" title="Fullscreen"><Maximize className="size-5" /></button>
    </div>
  )
}
