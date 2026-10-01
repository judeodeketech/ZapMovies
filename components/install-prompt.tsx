"use client"

import { Download, ExternalLink, X } from "lucide-react"

const APK_URL = "https://github.com/judeodeketech/zapmoviesapk/releases/download/version2/zapmoviesapk4-release.apk"
import { useEffect, useState } from "react"

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> }

export function InstallPrompt() {
  const [installEvent, setInstallEvent] = useState<InstallEvent | null>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const handleBeforeInstall = (event: Event) => {
      event.preventDefault()
      setInstallEvent(event as InstallEvent)
      setVisible(true)
    }
    window.addEventListener("beforeinstallprompt", handleBeforeInstall)
    return () => window.removeEventListener("beforeinstallprompt", handleBeforeInstall)
  }, [])

  if (!visible || !installEvent) return null

  async function install() {
    await installEvent?.prompt()
    const choice = await installEvent?.userChoice
    if (choice?.outcome === "accepted") setVisible(false)
  }

  return <div className="fixed inset-x-3 bottom-4 z-50 mx-auto max-w-md rounded-2xl border border-border bg-card p-4 shadow-2xl sm:inset-x-4 sm:bottom-20"><div className="flex items-start gap-3"><div className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/15 text-primary"><Download className="size-5" /></div><div className="min-w-0 flex-1 pr-8"><p className="font-semibold text-foreground">Install ZapMovies</p><p className="text-xs leading-5 text-muted-foreground">Add ZapMovies to your home screen for faster access.</p></div><button type="button" onClick={() => setVisible(false)} aria-label="Dismiss install prompt" className="absolute right-3 top-3 rounded p-2 text-muted-foreground hover:bg-secondary"><X className="size-4" /></button></div><div className="mt-4 grid grid-cols-2 gap-2"><a href={APK_URL} className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground"><ExternalLink className="size-3.5" />Download APK</a><button type="button" onClick={install} className="min-h-10 rounded-lg border border-border px-3 py-2 text-sm font-semibold text-foreground">Install</button></div></div>
}
