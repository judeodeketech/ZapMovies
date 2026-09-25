"use client"

import { Download, X } from "lucide-react"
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

  return <div className="fixed inset-x-4 bottom-20 z-50 mx-auto flex max-w-md items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-2xl"><div className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/15 text-primary"><Download className="size-5" /></div><div className="min-w-0 flex-1"><p className="font-semibold text-foreground">Install ZapMovies</p><p className="text-xs text-muted-foreground">Add ZapMovies to your home screen for faster access.</p></div><button type="button" onClick={install} className="rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground">Install</button><button type="button" onClick={() => setVisible(false)} aria-label="Dismiss install prompt" className="rounded p-2 text-muted-foreground hover:bg-secondary"><X className="size-4" /></button></div>
}
