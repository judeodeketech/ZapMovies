"use client"

import { useEffect, useRef, useState } from "react"

interface TVPlayerProps {
  tmdbId?: number | null
  seasonNumber: number
  episodeNumber: number
  vidsrcBaseUrl?: string
}

export function TVPlayer({ tmdbId, seasonNumber, episodeNumber, vidsrcBaseUrl = "https://vidsrc.sbs" }: TVPlayerProps) {
  const [loaded, setLoaded] = useState(false)
  const [shieldEnabled, setShieldEnabled] = useState(true)
  const shieldTimerRef = useRef<number | null>(null)
  const shieldClickCountRef = useRef(0)
  const valid = tmdbId && Number.isInteger(tmdbId) && tmdbId > 0 && Number.isInteger(seasonNumber) && seasonNumber > 0 && Number.isInteger(episodeNumber) && episodeNumber > 0

  useEffect(() => () => { if (shieldTimerRef.current) window.clearTimeout(shieldTimerRef.current) }, [])

  function passClickToPlayer() {
    const originalOpen = window.open
    window.open = (() => null) as typeof window.open
    shieldClickCountRef.current += 1
    setShieldEnabled(false)
    if (shieldTimerRef.current) window.clearTimeout(shieldTimerRef.current)
    const timeout = shieldClickCountRef.current <= 3 ? 400 : 200
    shieldTimerRef.current = window.setTimeout(() => { window.open = originalOpen; setShieldEnabled(true) }, timeout)
  }

  if (!valid) {
    return (
      <div className="flex aspect-video w-full items-center justify-center rounded-xl border border-border bg-card text-sm text-muted-foreground">
        Video unavailable
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-border bg-slate-950 shadow-2xl">
        <div aria-hidden="true" onClick={passClickToPlayer} className={`absolute inset-x-0 top-0 z-30 h-[85%] cursor-pointer bg-transparent ${shieldEnabled ? "pointer-events-auto" : "pointer-events-none"}`} />
      {!loaded && <div className="absolute inset-0 animate-pulse bg-muted/20" aria-label="Loading video" />}
      <iframe
        src={`${vidsrcBaseUrl.replace(/\/$/, "")}/embed/tv/${tmdbId}/${seasonNumber}/${episodeNumber}`}
        title={`TV episode ${seasonNumber} episode ${episodeNumber}`}
        className="absolute inset-0 size-full border-0"
        allow="autoplay; fullscreen; picture-in-picture"
        allowFullScreen
        referrerPolicy="origin"
        onLoad={() => setLoaded(true)}
      />
      </div>
    </div>
  )
}
