"use client"

import { useEffect, useState } from "react"
import { Download, Gauge } from "lucide-react"

interface PlayerExtrasProps {
  id: number
  type: "movie" | "tv"
  title: string
  season?: number
  episode?: number
}

const qualities = ["360p", "720p", "1080p"] as const

export function PlayerExtras({ id, type, title, season, episode }: PlayerExtrasProps) {
  const [progress, setProgress] = useState<{ watched: number; duration: number } | null>(null)
  const [selectedQuality, setSelectedQuality] = useState<(typeof qualities)[number]>("720p")

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== "https://vidlink.pro" || event.data?.type !== "MEDIA_DATA") return
      const media = event.data.data
      if (!media || String(media.id) !== String(id)) return
      const next = { watched: Number(media.progress?.watched) || 0, duration: Number(media.progress?.duration) || 0 }
      setProgress(next)
      const stored = JSON.parse(localStorage.getItem("vidLinkProgress") || "{}")
      localStorage.setItem("vidLinkProgress", JSON.stringify({ ...stored, [id]: media }))
    }
    window.addEventListener("message", handleMessage)
    return () => window.removeEventListener("message", handleMessage)
  }, [id])

  const percent = progress?.duration ? Math.min(100, (progress.watched / progress.duration) * 100) : 0
  const episodeLabel = type === "tv" && season && episode ? ` · S${season}E${episode}` : ""

  return (
    <div className="space-y-4 pt-4">
      <div className="space-y-1 text-center sm:text-left">
        <h2 className="text-base font-bold text-foreground">Share CineStream</h2>
        <p className="text-sm text-muted-foreground">Share with friends to gain more exposure &amp; keep high speeds active!</p>
      </div>
      <section className="space-y-3" aria-labelledby="download-heading">
        <div>
          <h2 id="download-heading" className="flex items-center gap-2 text-base font-bold text-foreground"><Download className="size-4 text-primary" />Direct MP4 Downloads</h2>
          <p className="mt-1 text-sm text-muted-foreground">Download links are available only when provided by an authorized content source.</p>
        </div>
        <div className="flex flex-wrap gap-2" aria-label="Video quality">
          {qualities.map((quality) => <button key={quality} type="button" onClick={() => setSelectedQuality(quality)} aria-pressed={selectedQuality === quality} className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${selectedQuality === quality ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground hover:bg-secondary/80"}`}><Gauge className="mr-1 inline size-4" />{quality}</button>)}
        </div>
        <p className="text-xs text-muted-foreground">{title}{episodeLabel}: third-party extractor mirrors are not enabled because they cannot be verified as licensed or safe downloads.</p>
      </section>
      {progress && <div className="space-y-2" aria-live="polite"><div className="flex items-center justify-between text-xs text-muted-foreground"><span>Watch progress</span><span>{Math.round(percent)}%</span></div><div className="h-1.5 overflow-hidden rounded-full bg-secondary"><div className="h-full bg-primary transition-[width]" style={{ width: `${percent}%` }} /></div></div>}
    </div>
  )
}

export function ContinueWatchingCard({ title, progress }: { title: string; progress: number }) {
  return <div className="rounded-xl bg-card p-4"><p className="font-semibold">{title}</p><div className="mt-3 h-1.5 overflow-hidden rounded-full bg-secondary"><div className="h-full bg-primary" style={{ width: `${Math.min(100, progress)}%` }} /></div><p className="mt-2 text-xs text-muted-foreground">{Math.round(progress)}% watched</p></div>
}
