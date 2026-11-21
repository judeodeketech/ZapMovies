import type { Metadata } from "next"
import Link from "next/link"
import { Download, Film, PlayCircle, ShieldCheck } from "lucide-react"
import { socialMetadata } from "@/lib/seo"

const APK_URL = "https://github.com/judeodeketech/zapmoviesapk/releases/download/version2/zapmoviesapk4-release.apk"

export const metadata: Metadata = {
  title: "Download the ZapMovies Android App",
  description: "Get the ZapMovies Android app for a convenient way to browse movies and TV series on your device.",
  alternates: { canonical: "/download-app" },
  ...socialMetadata("Download the ZapMovies Android App", "Get the ZapMovies Android app for a convenient way to browse movies and TV series on your device.", "/download-app"),
}

export default function DownloadAppPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-16 pt-28 sm:px-6 lg:px-10">
      <section className="overflow-hidden rounded-3xl border border-primary/20 bg-gradient-to-br from-primary/15 via-card to-card p-6 shadow-2xl sm:p-10 lg:p-14">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-primary"><Download className="size-3.5" /> Android app</span>
          <h1 className="mt-5 font-serif text-4xl font-bold tracking-tight text-foreground sm:text-6xl">Stream and download movies with ZapMovies.</h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">Take your movie nights anywhere. Get the ZapMovies Android app to stream movies and download available titles for watching on your device.</p>
          <a href={APK_URL} className="mt-8 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-bold text-primary-foreground shadow-[0_0_28px_rgba(245,165,36,0.28)] transition hover:brightness-110"><Download className="size-5" /> Download ZapMovies APK</a>
          <p className="mt-3 text-xs text-muted-foreground">Android APK · Free app download · Version 2</p>
        </div>
      </section>
      <section className="grid gap-4 py-12 sm:grid-cols-3">
        {[{ icon: PlayCircle, title: "Stream movies", text: "Watch movies on your Android device when a playable source is available." }, { icon: Download, title: "Download movies", text: "Save titles when an authorized downloadable source is available." }, { icon: Film, title: "Discover what’s next", text: "Browse movies and series quickly from the app." }].map(({ icon: Icon, title, text }) => <article key={title} className="rounded-2xl border border-border bg-card/60 p-5"><Icon className="size-6 text-primary" /><h2 className="mt-4 font-semibold text-foreground">{title}</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">{text}</p></article>)}
      </section>
      <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-card/40 p-5 text-sm text-muted-foreground"><ShieldCheck className="size-5 text-primary" /> Download the APK from the official ZapMovies release link.<Link href="/" className="font-semibold text-primary hover:underline">Back to ZapMovies</Link></div>
    </main>
  )
}

export { APK_URL }
