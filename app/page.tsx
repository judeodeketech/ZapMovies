import { Hero } from "@/components/hero"
import { HomeSeoSections } from "@/components/home-seo-sections"
import { getCatalogPage, getMoviePool } from "@/lib/imdb"
import { MovieRow } from "@/components/movie-row"
import { Zap } from "lucide-react"
import { pickFeatured } from "@/lib/movies"
import { AdSlot } from "@/components/ad-slot"
import { Download, Smartphone } from "lucide-react"
import { AppDownloadPopup } from "@/components/app-download-popup"
import { socialMetadata } from "@/lib/seo"

const APK_URL = "https://github.com/judeodeketech/zapmoviesapk/releases/download/version2/zapmoviesapk4-release.apk"

export const revalidate = 3600

export const metadata = {
  title: "ZapMovies – Watch Movies Online & Discover TV Series",
  description: "Discover popular movies, new releases, and TV series by genre. Explore cast, ratings, trailers, and viewing details to find your next watch.",
  alternates: { canonical: "/" },
  ...socialMetadata(
    "ZapMovies – Watch Movies Online & Discover TV Series",
    "Discover popular movies, new releases, and TV series by genre. Explore cast, ratings, trailers, and viewing details to find your next watch.",
    "/",
  ),
}

export default async function HomePage() {
  const [pool, upcoming] = await Promise.all([getMoviePool(), getCatalogPage("movie", 1, true)])
  const featured = pickFeatured(pool)

  if (!featured) {
    return (
      <>
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-3 px-4 text-center">
        <h1 className="font-serif text-3xl font-bold text-foreground">Catalog unavailable</h1>
        <p className="max-w-md text-muted-foreground">
          We couldn&apos;t reach the movie service right now. Please refresh in a moment.
        </p>
      </div>
      <AppDownloadPopup />
      </>
    )
  }

  return (
    <>
      <AppDownloadPopup />
      <Hero movie={featured} trending={[...pool.filter((item) => item.isTrending && item.trailerId && item.backdrop), ...pool.filter((item) => !item.isTrending && item.trailerId && item.backdrop)].slice(0, 10)} />
      <div className="relative z-10 -mt-8 pb-10">
        <section className="mx-auto max-w-5xl px-4 pb-4 pt-8 text-center sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-foreground sm:text-4xl">Watch Movies Online &amp; Discover TV Series</h1>
          <p className="mx-auto mt-3 max-w-3xl leading-7 text-muted-foreground">Browse popular films, recent releases, and TV series by genre, with cast, ratings, trailers, and viewing details to help you choose what to watch.</p>
        </section>
        <AdSlot size="banner" adKey={process.env.adstera468 || process.env.key_2 || process.env.key} />
        <section className="mx-auto my-8 max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-5 rounded-2xl border border-primary/25 bg-primary/10 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div className="flex items-start gap-4"><div className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground"><Smartphone className="size-5" /></div><div><h2 className="font-semibold text-foreground">Take ZapMovies with you</h2><p className="mt-1 text-sm text-muted-foreground">Stream movies and download available titles on Android.</p></div></div>
            <a href={APK_URL} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground transition hover:brightness-110"><Download className="size-4" /> Download app</a>
          </div>
        </section>
        <HomeSeoSections movies={pool.filter((movie) => movie.mediaType !== "tv")} series={pool.filter((movie) => movie.mediaType === "tv")} />
        <AdSlot size="banner" adKey={process.env.adstera468 || process.env.key_2 || process.env.key} />
        <MovieRow title="Upcoming Movies" href="/movies/new" icon={<Zap className="size-5" />} movies={upcoming.movies} />
        <AdSlot size="compact" adKey={process.env.adsterra320 || process.env.key} />
        <section className="mx-auto mt-10 max-w-4xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-foreground">Frequently Asked Questions</h2>
          <div className="mt-4 space-y-3">
            {[['What movies can I watch online on ZapMovies?', 'Browse the Movies section to explore popular, latest, new, and genre-based titles.'], ['How can I find popular movies?', 'Use the Popular Movies link or browse the homepage recommendations sorted by popularity.'], ['Where can I find the latest movies?', 'Open Latest Movies to see recently released titles from the catalog.'], ['What genres of movies are available?', 'ZapMovies includes action, comedy, horror, romance, sci-fi, drama, and more when titles are available.'], ['Can I browse movies by genre?', 'Yes. Use the genre links on the Movies page or the homepage category sections.'], ['Where can I find TV series?', 'Visit Popular TV Series or open the TV Series section to browse shows and episodes.'], ['How do I find movies to watch online?', 'Search by title, browse recommendations, or explore a genre to find your next movie.']].map(([question, answer]) => <details key={question} className="rounded-lg border border-border bg-card/40 px-4 py-3"><summary className="cursor-pointer font-medium">{question}</summary><p className="mt-2 text-sm leading-6 text-muted-foreground">{answer}</p></details>)}
          </div>
        </section>
      </div>
    </>
  )
}
