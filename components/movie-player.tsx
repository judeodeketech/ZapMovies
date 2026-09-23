"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { Maximize, RefreshCw } from "lucide-react"
import { DEFAULT_VIDEO_SERVER, getVideoServer, type VideoServer } from "@/lib/video-servers"

interface MoviePlayerProps {
  tmdbId?: number | null
  vidsrcBaseUrl?: string
}

export function MoviePlayer({ tmdbId, vidsrcBaseUrl = "https://vidsrc.sbs" }: MoviePlayerProps) {
  const [serverId, setServerId] = useState<VideoServer["id"]>(DEFAULT_VIDEO_SERVER.id)
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  const [shieldEnabled, setShieldEnabled] = useState(true)
  const playerRef = useRef<HTMLDivElement>(null)
  const shieldTimerRef = useRef<number | null>(null)
  const shieldClickCountRef = useRef(0)
  const server = useMemo(() => getVideoServer(serverId), [serverId])

  useEffect(() => {
    setLoaded(false)
    setFailed(false)
    setShieldEnabled(true)
  }, [serverId, tmdbId])

  useEffect(() => () => {
    if (shieldTimerRef.current) window.clearTimeout(shieldTimerRef.current)
  }, [])

  function passClickToPlayer() {
    const originalOpen = window.open
    window.open = (() => null) as typeof window.open
    shieldClickCountRef.current += 1
    setShieldEnabled(false)
    if (shieldTimerRef.current) window.clearTimeout(shieldTimerRef.current)
    const timeout = shieldClickCountRef.current <= 3 ? 400 : 200
    shieldTimerRef.current = window.setTimeout(() => {
      window.open = originalOpen
      setShieldEnabled(true)
    }, timeout)
  }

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
        <div aria-hidden="true" onClick={passClickToPlayer} className={`absolute inset-x-0 top-0 z-30 h-[85%] cursor-pointer bg-transparent ${shieldEnabled ? "pointer-events-auto" : "pointer-events-none"}`} />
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

    </div>
  )
}
