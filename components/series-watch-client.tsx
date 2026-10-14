"use client"

import { useMemo, useState } from "react"
import Image from "next/image"
import { ChevronDown, ChevronLeft, ChevronRight, Play } from "lucide-react"
import { TVPlayer } from "@/components/tv-player"
import { AdSlot } from "@/components/ad-slot"
import { ShareBar } from "@/components/share-bar"
import { PlayerExtras } from "@/components/player-extras"
import { ViewCounter } from "@/components/view-counter"
import type { Movie } from "@/lib/movies"
import type { SeriesSeason } from "@/lib/imdb"

export function SeriesWatchClient({ series, seasons, vidsrcBaseUrl, adKey }: { series: Movie; seasons: SeriesSeason[]; vidsrcBaseUrl?: string; adKey?: string }) {
  const [seasonNumber, setSeasonNumber] = useState(seasons[0]?.number ?? 0)
  const [episodeNumber, setEpisodeNumber] = useState(1)
  const season = useMemo(() => seasons.find((item) => item.number === seasonNumber), [seasonNumber, seasons])
  const episode = season?.episodes.find((item) => item.episodeNumber === episodeNumber)
  const index = season?.episodes.findIndex((item) => item.episodeNumber === episodeNumber) ?? -1
  const selectEpisode = (number: number) => setEpisodeNumber(number)
  const moveEpisode = (direction: -1 | 1) => {
    const next = season?.episodes[index + direction]
    if (next) setEpisodeNumber(next.episodeNumber)
  }

  return <section className="mt-8 w-full space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="font-serif text-2xl font-bold text-foreground">Watch {series.title}</h2>
      <label className="relative flex items-center gap-2 text-sm text-muted-foreground">
        <span className="sr-only">Season</span>
        <select value={seasonNumber} onChange={(event) => { setSeasonNumber(Number(event.target.value)); setEpisodeNumber(1) }} className="appearance-none rounded-lg border border-border bg-card px-4 py-2 pr-9 text-foreground outline-none focus:border-primary">
          {seasons.map((item) => <option key={item.number} value={item.number}>{item.title || `Season ${item.number}`}</option>)}
        </select>
        <ChevronDown className="pointer-events-none absolute right-2 size-4" />
      </label>
    </div>
    {episode ? <><TVPlayer imdbId={series.imdbId} tmdbId={series.tmdb_id ?? series.tmdbId} seasonNumber={episode.seasonNumber} episodeNumber={episode.episodeNumber} vidsrcBaseUrl={vidsrcBaseUrl} /><ViewCounter mediaKey={`series-${series.tmdb_id ?? series.tmdbId ?? series.slug}-s${episode.seasonNumber}-e${episode.episodeNumber}`} /><AdSlot size="banner" adKey={adKey} /><ShareBar title={`${series.title} Episode ${episode.episodeNumber}`} /><PlayerExtras id={series.tmdb_id ?? series.tmdbId ?? 0} type="tv" title={series.title} season={episode.seasonNumber} episode={episode.episodeNumber} /></> : <div className="flex aspect-video items-center justify-center rounded-xl border border-border bg-card text-sm text-muted-foreground">Episode unavailable</div>}
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0"><p className="text-sm font-semibold leading-5 text-foreground">Episode {episode?.episodeNumber}: {episode?.title ?? "Episode unavailable"}</p><p className="mt-1 max-w-2xl text-sm text-muted-foreground">{episode?.overview}</p></div>
      <div className="flex flex-wrap gap-2"><button type="button" onClick={() => moveEpisode(-1)} disabled={index <= 0} className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-sm text-foreground disabled:opacity-40"><ChevronLeft className="size-4" /> Previous</button><button type="button" onClick={() => moveEpisode(1)} disabled={!season || index < 0 || index >= season.episodes.length - 1} className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-sm text-foreground disabled:opacity-40">Next <ChevronRight className="size-4" /></button></div>
    </div>
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{season?.episodes.map((item) => <button type="button" key={item.id} onClick={() => selectEpisode(item.episodeNumber)} className={`group flex items-center gap-3 rounded-xl border p-3 text-left transition ${item.episodeNumber === episodeNumber ? "border-primary bg-primary/10" : "border-border bg-card hover:border-primary/60"}`}><div className="relative aspect-video w-28 shrink-0 overflow-hidden rounded-lg bg-muted">{item.still ? <Image src={item.still} alt="" fill sizes="112px" className="object-cover" /> : <Play className="absolute inset-0 m-auto size-5 text-muted-foreground" />}</div><span className="min-w-0 text-sm font-medium text-foreground">{item.episodeNumber}. {item.title}</span></button>)}</div>
  </section>
}
