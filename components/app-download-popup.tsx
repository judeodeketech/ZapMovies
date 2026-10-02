"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { Download, Smartphone, X } from "lucide-react"
import { Button } from "@/components/ui/button"

const APK_URL = "https://github.com/judeodeketech/zapmoviesapk/releases/download/version2/zapmoviesapk4-release.apk"
const DISMISSED_KEY = "zapmovies-app-download-dismissed"

export function AppDownloadPopup() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (window.sessionStorage.getItem(DISMISSED_KEY)) return
    const timer = window.setTimeout(() => setVisible(true), 2200)
    return () => window.clearTimeout(timer)
  }, [])

  if (!visible) return null

  const dismiss = () => {
    window.sessionStorage.setItem(DISMISSED_KEY, "1")
    setVisible(false)
  }

  return (
    <aside aria-label="Download the ZapMovies app" className="fixed bottom-24 left-4 right-4 z-40 mx-auto max-w-sm border border-primary/30 bg-card p-5 shadow-2xl sm:bottom-24 sm:left-auto sm:right-6 sm:mx-0">
      <Button variant="ghost" size="icon" onClick={dismiss} aria-label="Dismiss app download" className="absolute right-2 top-2 text-muted-foreground">
        <X className="size-4" />
      </Button>
      <div className="flex items-start gap-3 pr-7">
        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/15 text-primary"><Smartphone className="size-5" /></span>
        <div>
          <h2 className="font-semibold text-foreground">Movies on the move</h2>
          <p className="mt-1 text-sm leading-5 text-muted-foreground">Stream movies and download available titles with the ZapMovies Android app.</p>
        </div>
      </div>
      <div className="mt-4 flex items-center gap-4">
        <a href={APK_URL} onClick={dismiss} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:brightness-110"><Download className="size-4" /> Download app</a>
        <Link href="/download-app" onClick={dismiss} className="text-sm font-medium text-primary hover:underline">Learn more</Link>
      </div>
    </aside>
  )
}