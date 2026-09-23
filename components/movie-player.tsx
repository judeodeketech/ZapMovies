"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { Maximize, RefreshCw } from "lucide-react"
import { DEFAULT_VIDEO_SERVER, getVideoServer, VIDEO_SERVERS, type VideoServer } from "@/lib/video-servers"

interface MoviePlayerProps {
  tmdbId?: number | null
  vidsrcBaseUrl?: string
}

export function MoviePlayer({ tmdbId, vidsrcBaseUrl = "https://vidsrc.sbs" }: MoviePlayerProps) {
  const [serverId, setServerId] = useState<VideoServer["id"]>(DEFAULT_VIDEO_SERVER.id)
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  const playerRef = useRef<HTMLDivElement>(null)
  const restoreTimerRef = useRef<number | null>(null)
  const server = useMemo(() => getVideoServer(serverId), [serverId])

  useEffect(() => {
    setLoaded(false)
    setFailed(false)
  }, [serverId, tmdbId])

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
        try { await orientation?.lock?.("landscape") } catch { /* orientation lock is browser-dependent */ }
      } else {
        await document.exitFullscreen?.()
        try { screen.orientation?.unlock?.() } catch { /* unsupported on some browsers */ }
      }
    } catch {
      // Fullscreen is unavailable; keep normal playback intact.
    }
  }

  if (!tmdbId || !Number.isInteger(tmdbId) || tmdbId < 1) {
    return <div className="flex aspect-video w-full items-center justify-center rounded-xl border border-border bg-card text-sm text-muted-foreground">Video unavailable</div>
  }

  return (
    <div className="space-y-4">
      <div ref={playerRef} className="relative aspect-video min-w-0 w-full overflow-hidden rounded-xl border border-border bg-slate-950 shadow-2xl">
        {!loaded && !failed && <div className="absolute inset-0 z-10 animate-pulse bg-muted/20" aria-label="Loading video" />}
        {failed ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-center text-sm text-muted-foreground">
            <p>Unable to load this server. Try another server.</p>
            <button type="button" onClick={() => { setFailed(false); setLoaded(false) }} className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 font-semibold text-foreground hover:bg-secondary"><RefreshCw className="size-4" />Retry</button>
          </div>
        ) : (
          <iframe key={`${server.id}-${tmdbId}`} src={server.id === "vidsrc" ? `${vidsrcBaseUrl.replace(/\/$/, "")}/embed/movie/${tmdbId}` : server.movieUrl(tmdbId)} title={`${server.name} movie player`} className="absolute inset-0 size-full border-0" allow="autoplay; fullscreen; picture-in-picture" allowFullScreen referrerPolicy="origin" onLoad={() => setLoaded(true)} onError={() => setFailed(true)} />
        )}
        <button type="button" onClick={toggleFullscreen} aria-label="Enter fullscreen landscape mode" className="absolute bottom-3 right-3 z-40 grid size-10 place-items-center rounded-full bg-black/70 text-white transition hover:bg-black" title="Fullscreen"><Maximize className="size-5" /></button>
      </div>
      <div className="flex flex-wrap items-center gap-2" aria-label="Video servers">
        {VIDEO_SERVERS.map((item) => <button key={item.id} type="button" onClick={() => setServerId(item.id)} aria-pressed={serverId === item.id} className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${serverId === item.id ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground hover:border-primary/60"}`}>{item.name}</button>)}
      </div>
    </div>
  )
}
