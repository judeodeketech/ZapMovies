import { Film, Tv, Sparkles } from "lucide-react"
import { MovieRow } from "@/components/movie-row"
import { AdSlot } from "@/components/ad-slot"
import type { Movie } from "@/lib/movies"

const icon = <Film className="size-5" />

export function HomeSeoSections({ movies, series }: { movies: Movie[]; series: Movie[] }) {
  const byPopularity = [...movies].sort((a, b) => b.popularity - a.popularity)
  const byYear = [...movies].sort((a, b) => b.year - a.year)
  const genre = (name: string) => movies.filter((movie) => movie.genres.some((item) => item.toLowerCase() === name.toLowerCase())).slice(0, 18)
  const sections = [
    ["Popular Movies", "/movies/popular", byPopularity],
    ["Latest Movies", "/movies/latest", byYear],
    ["New Movies", "/movies/new", movies.filter((movie) => movie.isNew)],
    ["Movies to Watch Online", "/movies", movies],
    ["Popular TV Series", "/series/popular", series],
    ["Action Movies Online", "/movies/genre/action", genre("Action")],
    ["Comedy Movies Online", "/movies/genre/comedy", genre("Comedy")],
    ["Horror Movies Online", "/movies/genre/horror", genre("Horror")],
    ["Romance Movies Online", "/movies/genre/romance", genre("Romance")],
    ["Sci-Fi Movies Online", "/movies/genre/sci-fi", genre("Science Fiction").length ? genre("Science Fiction") : genre("Sci-Fi")],
    ["Drama Movies Online", "/movies/genre/drama", genre("Drama")],
  ] as const
  return <>
    {sections.filter(([, , items]) => items.length > 0).map(([title, href, items], index) => <div key={title}><MovieRow title={title} href={href} icon={index === 4 ? <Tv className="size-5" /> : index > 4 ? <Sparkles className="size-5" /> : icon} movies={items.slice(0, 18)} /><AdSlot size="compact" adKey={process.env.adsterra320 || process.env.key} /></div>)}
  </>
}
