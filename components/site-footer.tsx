import Link from "next/link"
import { Clapperboard, Download, Smartphone } from "lucide-react"

const APK_URL = "https://github.com/judeodeketech/zapmoviesapk/releases/download/version2/zapmoviesapk4-release.apk"

const COLUMNS = [
  {
    title: "Browse",
    links: [
      ["Trending", "/movies?sort=popularity"],
      ["Top Rated", "/movies?sort=rating"],
      ["New Releases", "/movies?sort=newest"],
      ["Genres", "/movies"],
    ],
  },
  {
    title: "Company",
    links: [["About", "/about"], ["Careers", "/careers"], ["Press", "/press"], ["Blog", "/blog"]],
  },
  {
    title: "Support",
    links: [["Help Center", "/help"], ["Devices", "/devices"], ["Account", "/account"], ["Contact", "/contact"]],
  },
  {
    title: "Legal",
    links: [["Privacy", "/privacy"], ["Terms", "/terms"], ["Cookies", "/cookies"], ["DMCA", "/dmca"], ["Disclaimer", "/disclaimer"], ["Licenses", "/licenses"]],
  },
]

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border bg-card/40">
      <div className="mx-auto w-full max-w-[1600px] px-4 py-10 sm:px-6 sm:py-14 lg:px-10">
        <div className="mb-10 flex flex-col gap-4 rounded-2xl border border-primary/25 bg-primary/10 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-start gap-4">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground">
              <Smartphone className="size-5" />
            </span>
            <div>
              <h2 className="font-semibold text-foreground">Download the ZapMovies app</h2>
              <p className="mt-1 text-sm text-muted-foreground">Stream in HD and get faster access from your Android home screen.</p>
            </div>
          </div>
          <a href={APK_URL} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground transition hover:brightness-110">
            <Download className="size-4" /> Download app
          </a>
        </div>
        <div className="grid gap-10 md:grid-cols-[1.4fr_repeat(4,1fr)]">
          <div>
            <Link href="/" className="flex items-center gap-2.5">
              <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Clapperboard className="size-5" />
              </span>
              <span className="text-lg font-bold tracking-tight">
                <span className="text-foreground">ZAP</span>
                <span className="text-primary">MOVIES</span>
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
              Watch movies online and discover TV series on ZapMovies. Explore popular movies, new releases, action, comedy, horror, romance, sci-fi, drama and more.
            </p>
          </div>
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h3 className="text-sm font-semibold text-foreground">{col.title}</h3>
              <ul className="mt-4 space-y-3">
                {col.links.map(([label, href]) => (
                  <li key={label}>
                    <Link
                      href={href}
                      className="text-sm text-muted-foreground transition hover:text-primary"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border pt-6 text-sm text-muted-foreground sm:flex-row">
          <p>© {new Date().getFullYear()} ZapMovies. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
