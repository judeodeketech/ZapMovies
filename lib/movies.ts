export type Quality = "4K" | "FHD" | "HD"

export type Movie = {
  /** Stable IMDb identifier used for API lookups and official watch links. */
  imdbId: string
  /** TMDB identifier used by movie/video integrations. */
  tmdbId?: number
  tmdb_id?: number
  slug: string
  title: string
  year: number
  rating: number
  runtime: number
  genres: string[]
  quality: Quality
  isNew?: boolean
  isTrending?: boolean
  /** Rank within the live "most popular" feed; lower = more trending. */
  trendRank?: number
  popularity: number
  tagline: string
  description: string
  director: string
  cast: string[]
  trailerId: string
  poster: string
  backdrop?: string
  mediaType?: "movie" | "tv"
  isUpcoming?: boolean
  castImages?: { id?: number; name: string; image: string }[]
  productionCompanies?: string[]
  whereToWatch?: string[]
}

export type RowKey =
  | "trending"
  | "recent"
  | "top-rated"
  | "popular"
  | "sci-fi"
  | "action"
  | "drama"
  | "horror"

export type MovieRowConfig = {
  key: RowKey
  title: string
  href: string
  movies: Movie[]
}

const byRating = (a: Movie, b: Movie) => b.rating - a.rating
const byPopularity = (a: Movie, b: Movie) => b.popularity - a.popularity
const byYear = (a: Movie, b: Movie) => b.year - a.year
const byTrend = (a: Movie, b: Movie) =>
  (a.trendRank ?? Number.MAX_SAFE_INTEGER) - (b.trendRank ?? Number.MAX_SAFE_INTEGER)

const ROW_SIZE = 18

function inGenre(m: Movie, ...genres: string[]): boolean {
  return genres.some((g) => m.genres.includes(g))
}

export function getAllGenres(pool: Movie[]): string[] {
  return Array.from(new Set(pool.flatMap((m) => m.genres))).filter(Boolean).sort()
}

export function pickFeatured(pool: Movie[]): Movie | undefined {
  if (pool.length === 0) return undefined
  const trending = [...pool].filter((m) => m.isTrending && m.trailerId && m.backdrop).sort(byTrend)
  if (trending.length) return trending[0]
  const rated = [...pool].filter((m) => m.trailerId).sort(byRating)
  return rated[0] ?? pool[0]
}

export function getHomeRows(pool: Movie[]): MovieRowConfig[] {
  const trending = [...pool].filter((m) => m.isTrending).sort(byTrend)
  const recent = [...pool].filter((m) => m.year > 0).sort(byYear)
  const rows: MovieRowConfig[] = [
    {
      key: "trending",
      title: "Trending Now",
      href: "/movies",
      movies: (trending.length >= 6 ? trending : [...pool].sort(byPopularity)).slice(0, ROW_SIZE),
    },
    {
      key: "recent",
      title: "Recently Added",
      href: "/movies",
      movies: recent.slice(0, ROW_SIZE),
    },
    {
      key: "top-rated",
      title: "Top Rated",
      href: "/movies",
      movies: [...pool].sort(byRating).slice(0, ROW_SIZE),
    },
    {
      key: "popular",
      title: "Most Popular",
      href: "/movies",
      movies: [...pool].sort(byPopularity).slice(0, ROW_SIZE),
    },
    {
      key: "sci-fi",
      title: "Science Fiction",
      href: "/movies?genre=Sci-Fi",
      movies: pool.filter((m) => inGenre(m, "Sci-Fi")).sort(byPopularity).slice(0, ROW_SIZE),
    },
    {
      key: "action",
      title: "Action & Adventure",
      href: "/movies?genre=Action",
      movies: pool.filter((m) => inGenre(m, "Action", "Adventure")).sort(byPopularity).slice(0, ROW_SIZE),
    },
    {
      key: "drama",
      title: "Drama",
      href: "/movies?genre=Drama",
      movies: pool.filter((m) => inGenre(m, "Drama")).sort(byRating).slice(0, ROW_SIZE),
    },
    {
      key: "horror",
      title: "Horror & Thriller",
      href: "/movies?genre=Thriller",
      movies: pool.filter((m) => inGenre(m, "Horror", "Thriller", "Mystery")).sort(byPopularity).slice(0, ROW_SIZE),
    },
  ]
  return rows.filter((row) => row.movies.length > 0)
}

export function getRelated(pool: Movie[], movie: Movie, count = 6): Movie[] {
  return pool
    .filter((m) => m.slug !== movie.slug)
    .map((m) => ({ m, score: m.genres.filter((g) => movie.genres.includes(g)).length }))
    .sort((a, b) => b.score - a.score || byRating(a.m, b.m))
    .slice(0, count)
    .map((x) => x.m)
}

export function searchMovies(pool: Movie[], query: string): Movie[] {
  const q = query.trim().toLowerCase()
  if (!q) return []
  return pool.filter((m) => {
    return (
      m.title.toLowerCase().includes(q) ||
      String(m.year).includes(q) ||
      m.genres.some((g) => g.toLowerCase().includes(q)) ||
      m.director.toLowerCase().includes(q) ||
      m.cast.some((c) => c.toLowerCase().includes(q))
    )
  })
}

export function formatRuntime(min: number): string {
  if (!min || min <= 0) return "—"
  const h = Math.floor(min / 60)
  const m = min % 60
  return h > 0 ? `${h}h ${m}m` : `${m}m`
}

