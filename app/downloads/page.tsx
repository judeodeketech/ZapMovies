import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "My Downloads | ZapMovies",
  description: "Manage your ZapMovies downloads.",
  robots: { index: false, follow: true },
}

export default function DownloadsPage() {
  return <main className="mx-auto min-h-[70vh] max-w-4xl px-4 pb-20 pt-32 sm:px-6"><div className="rounded-3xl border border-border bg-card/60 p-8 text-center shadow-xl sm:p-12"><h1 className="text-3xl font-bold text-foreground">Your downloads</h1><p className="mx-auto mt-3 max-w-xl text-muted-foreground">Downloads will appear here when an authorized downloadable media source is available. ZapMovies currently uses third-party embedded playback, which does not expose a safe or legal downloadable file URL.</p><p className="mx-auto mt-6 max-w-xl text-sm text-muted-foreground">We do not capture or convert embedded streams. This protects users, content owners, and the security of your device.</p></div></main>
}
