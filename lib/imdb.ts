import "server-only"

import type { Movie, Quality } from "@/lib/movies"

const HOST = "imdb236.p.rapidapi.com"
const BASE = `https://${HOST}/api/imdb`

// Cache live IMDb data for an hour so we stay well within RapidAPI rate limits.
const REVALIDATE_SECONDS = 60 * 60
const TMDB_BASE = "https://api.themoviedb.org/3"
const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p/w780"
const TMDB_PROFILE_IMAGE_BASE = "https://image.tmdb.org/t/p/w185"

// Both providers are fetched through Next's data cache. A one-hour cache keeps
// category pages fast and prevents refreshes from spending API quota.

type ImdbPerson = { id: string; fullName?: string }

type ImdbItem = {
  id: string
  primaryTitle?: string
  originalTitle?: string
  type?: string
  description?: string
  primaryImage?: string
  trailer?: string | null
  contentRating?: string
  startYear?: number
  releaseDate?: string
  interests?: string[]
  genres?: string[]
  isAdult?: boolean
  runtimeMinutes?: number
  averageRating?: number
  numVotes?: number
  directors?: ImdbPerson[]
  cast?: ImdbPerson[]
}

function getKey(): string {
  const key = process.env.RAPIDAPI_KEY
  if (!key) throw new Error("RAPIDAPI_KEY is not set")
  return key
}

async function imdbFetch<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${BASE}${path}`, {
      headers: { "x-rapidapi-host": HOST, "x-rapidapi-key": getKey() },
      next: { revalidate: REVALIDATE_SECONDS },
    })
    if (!res.ok) {
      console.log(`[v0] IMDb API ${res.status} on ${path}`)
      return null
    }
    return (await res.json()) as T
  } catch (err) {
    console.log(`[v0] IMDb fetch failed on ${path}:`, (err as Error).message)
    return null
  }
}

type TmdbItem = {
  id: number
  media_type?: "movie" | "tv"
  title?: string
  name?: string
  original_title?: string
  original_name?: string
  overview?: string
  poster_path?: string | null
  backdrop_path?: string | null
  release_date?: string
  first_air_date?: string
  genre_ids?: number[]
  vote_average?: number
  popularity?: number
}

type TmdbResponse = { results?: TmdbItem[] }

const tmdbGenres: Record<number, string> = {
  28: "Action", 12: "Adventure", 16: "Animation", 35: "Comedy", 80: "Crime",
  18: "Drama", 14: "Fantasy", 27: "Horror", 9648: "Mystery", 878: "Sci-Fi",
  53: "Thriller", 10749: "Romance", 36: "History", 10752: "War", 37: "Western",
  10751: "Family", 10759: "Action & Adventure", 10762: "Kids", 10763: "News",
  10764: "Reality", 10765: "Sci-Fi & Fantasy", 10766: "Soap", 10767: "Talk",
  10768: "War & Politics", 10770: "TV Movie",
}

async function tmdbFetch<T = TmdbResponse>(path: string): Promise<T | null> {
  const key = process.env.TMDB_API_KEY
  if (!key) return null
  try {
    const separator = path.includes("?") ? "&" : "?"
    const res = await fetch(`${TMDB_BASE}${path}${separator}api_key=${encodeURIComponent(key)}&language=en-US`, {
      next: { revalidate: REVALIDATE_SECONDS },
    })
    if (!res.ok) {
      console.log(`[v0] TMDB API ${res.status} on ${path}`)
      return null
    }
    return (await res.json()) as T
  } catch (err) {
    console.log(`[v0] TMDB fetch failed on ${path}:`, (err as Error).message)
    return null
  }
}

function toTmdbMovie(item: TmdbItem, index: number, trending = false): Movie | null {
  const title = item.title || item.original_title
  const year = item.release_date ? Number(item.release_date.slice(0, 4)) : new Date().getFullYear()
  if (!item.id || !title || !item.poster_path) return null
  return {
    imdbId: `tmdb-movie-${item.id}`,
    tmdbId: item.id,
    tmdb_id: item.id,
    slug: slugify(title),
    title,
    year,
    rating: Math.round((item.vote_average ?? 0) * 10) / 10,
    runtime: 0,
    genres: (item.genre_ids ?? []).map((id) => tmdbGenres[id]).filter(Boolean),
    quality: pickQuality(year),
    isNew: year >= new Date().getFullYear() - 1,
    isTrending: trending,
    trendRank: trending ? index : undefined,
    popularity: item.popularity ?? 0,
    tagline: "",
    description: item.overview ?? "",
    director: "",
    cast: [],
    trailerId: "",
    poster: `${TMDB_IMAGE_BASE}${item.poster_path}`,
    backdrop: item.backdrop_path ? `${TMDB_IMAGE_BASE}${item.backdrop_path}` : `${TMDB_IMAGE_BASE}${item.poster_path}`,
  }
}

async function getTmdbPool(): Promise<Movie[]> {
  const [trendingData, popularData, topData] = await Promise.all([
    tmdbFetch<TmdbResponse>("/trending/all/week"),
    tmdbFetch<TmdbResponse>("/movie/popular"),
    tmdbFetch<TmdbResponse>("/movie/top_rated"),
  ])
  const map = new Map<string, Movie>()
  for (const [index, item] of (trendingData?.results ?? []).entries()) {
    const mediaType = item.media_type === "tv" ? "tv" : "movie"
    const title = item.title || item.name || item.original_title || item.original_name
    const movie = title ? toTmdbMedia(item, index, mediaType) : null
    if (movie) map.set(`${mediaType}:${movie.slug}`, { ...movie, isTrending: true, trendRank: index })
  }
  for (const [data, trending] of [[popularData, false], [topData, false]] as const) {
    for (const [index, item] of (data?.results ?? []).entries()) {
      const movie = toTmdbMovie(item, index, trending)
      const key = movie ? `${movie.mediaType ?? "movie"}:${movie.slug}` : ""
      if (movie && !map.has(key)) map.set(key, movie)
    }
  }
  return Array.from(map.values())
}

function asArray(data: unknown): ImdbItem[] {
  if (Array.isArray(data)) return data as ImdbItem[]
  const obj = data as { results?: unknown; data?: unknown } | null
  if (obj && Array.isArray(obj.results)) return obj.results as ImdbItem[]
  if (obj && Array.isArray(obj.data)) return obj.data as ImdbItem[]
  return []
}

function slugify(title: string): string {
  const base = title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
  return base || "movie"
}

function youtubeId(trailer?: string | null): string {
  if (!trailer) return ""
  const patterns = [/[?&]v=([\w-]{11})/, /youtu\.be\/([\w-]{11})/, /embed\/([\w-]{11})/]
  for (const re of patterns) {
    const m = trailer.match(re)
    if (m) return m[1]
  }
  return ""
}

function pickQuality(year: number): Quality {
  if (year >= 2016) return "4K"
  if (year >= 2008) return "FHD"
  return "HD"
}

const fallbackMovies: Movie[] = [
  {
    imdbId: "tt15239678",
    slug: "dune-part-two",
    title: "Dune: Part Two",
    year: 2024,
    rating: 8.5,
    runtime: 166,
    genres: ["Sci-Fi", "Adventure", "Drama"],
    quality: "4K",
    isNew: true,
    isTrending: true,
    trendRank: 0,
    popularity: 100,
    tagline: "The saga continues.",
    description: "Paul Atreides unites with Chani and the Fremen while seeking revenge against the conspirators who destroyed his family.",
    director: "Denis Villeneuve",
    cast: ["Timothée Chalamet", "Zendaya", "Rebecca Ferguson"],
    trailerId: "Way9Dexny3w",
    poster: "/posters/dune-part-two.png",
    backdrop: "/backdrops/dune-part-two.png",
  },
  {
    imdbId: "tt15398776",
    slug: "oppenheimer",
    title: "Oppenheimer",
    year: 2023,
    rating: 8.9,
    runtime: 180,
    genres: ["Drama", "History"],
    quality: "4K",
    popularity: 98,
    tagline: "The world forever changes.",
    description: "The story of American scientist J. Robert Oppenheimer and his role in the development of the atomic bomb.",
    director: "Christopher Nolan",
    cast: ["Cillian Murphy", "Emily Blunt", "Matt Damon"],
    trailerId: "uYPbbksJxIg",
    poster: "/posters/oppenheimer.png",
    backdrop: "/backdrops/oppenheimer.png",
  },
  {
    imdbId: "tt0816692",
    slug: "interstellar",
    title: "Interstellar",
    year: 2014,
    rating: 8.7,
    runtime: 169,
    genres: ["Sci-Fi", "Adventure", "Drama"],
    quality: "FHD",
    popularity: 96,
    tagline: "Mankind was born on Earth. It was never meant to die here.",
    description: "A team of explorers travel through a wormhole in space in an attempt to ensure humanity's survival.",
    director: "Christopher Nolan",
    cast: ["Matthew McConaughey", "Anne Hathaway", "Jessica Chastain"],
    trailerId: "zSWdZVtXT7E",
    poster: "/posters/interstellar.png",
    backdrop: "/backdrops/interstellar.png",
  },
  {
    imdbId: "tt0468569",
    slug: "the-dark-knight",
    title: "The Dark Knight",
    year: 2008,
    rating: 9,
    runtime: 152,
    genres: ["Action", "Crime", "Drama"],
    quality: "FHD",
    popularity: 95,
    tagline: "Why so serious?",
    description: "Batman faces a criminal mastermind who plunges Gotham into chaos and pushes the hero to his limits.",
    director: "Christopher Nolan",
    cast: ["Christian Bale", "Heath Ledger", "Aaron Eckhart"],
    trailerId: "EXeTwQWrcwY",
    poster: "/posters/the-dark-knight.png",
    backdrop: "/backdrops/echoes-of-tomorrow.png",
  },
]

function normalizeGenres(item: ImdbItem): string[] {
  const raw = item.genres?.length ? item.genres : (item.interests ?? [])
  const mapped = raw.map((g) => {
    const t = g.trim()
    if (/sci[\s-]?fi|science fiction/i.test(t)) return "Sci-Fi"
    return t
  })
  return Array.from(new Set(mapped)).filter(Boolean)
}

function toMovie(item: ImdbItem, opts?: { trending?: boolean; trendRank?: number }): Movie | null {
  const title = item.primaryTitle || item.originalTitle
  if (!item.id || !title || !item.primaryImage) return null

  const currentYear = new Date().getFullYear()
  const year = item.startYear ?? (item.releaseDate ? Number(item.releaseDate.slice(0, 4)) : 0)

  return {
    imdbId: item.id,
    slug: slugify(title),
    title,
    year: year || currentYear,
    rating: item.averageRating ? Math.round(item.averageRating * 10) / 10 : 0,
    runtime: item.runtimeMinutes ?? 0,
    genres: normalizeGenres(item),
    quality: pickQuality(year || currentYear),
    isNew: year >= currentYear - 1,
    isTrending: opts?.trending,
    trendRank: opts?.trendRank,
    popularity: item.numVotes ?? 0,
    tagline: item.contentRating ? `${item.contentRating} · IMDb rated` : "",
    description: item.description ?? "",
    director: item.directors?.[0]?.fullName ?? "",
    cast: (item.cast ?? []).map((c) => c.fullName ?? "").filter(Boolean).slice(0, 6),
    trailerId: youtubeId(item.trailer),
    poster: item.primaryImage,
    backdrop: item.primaryImage,
  }
}

  /**
 * Combined catalog with TMDB as the primary provider. Both TMDB feeds are
 * cached for one hour; IMDb RapidAPI is used only when TMDB is unavailable.
 */
export async function getMoviePool(): Promise<Movie[]> {
  const tmdbMovies = await getTmdbPool()
  if (tmdbMovies.length > 0) return tmdbMovies

  const [popularData, topData] = await Promise.all([
    imdbFetch<unknown>("/most-popular-movies"),
    imdbFetch<unknown>("/top250-movies"),
  ])
  const map = new Map<string, Movie>()

  for (const [data, trending] of [[popularData, true], [topData, false]] as const) {
    for (const [index, item] of asArray(data).entries()) {
      const movie = toMovie(item, trending ? { trending: true, trendRank: index } : undefined)
      if (movie && !map.has(movie.slug)) map.set(movie.slug, movie)
    }
  }

  const liveMovies = Array.from(map.values())
  return liveMovies.length > 0 ? liveMovies : fallbackMovies
}

/** Full details for one title, using the matching provider for the catalog id. */
export async function getSimilarTitles(id: number, type: "movie" | "tv", page = 1): Promise<Movie[]> {
  const data = await tmdbFetch<TmdbResponse>(`/${type}/${id}/similar?page=${Math.max(1, page)}`)
  return (data?.results ?? []).map((item, index) => toTmdbMedia(item, index, type)).filter(Boolean) as Movie[]
}

export async function getMovieDetail(id: string): Promise<Movie | null> {
  if (id.startsWith("tmdb-")) {
    const [, mediaType, rawId] = id.split("-")
    const tmdbId = rawId ?? mediaType
    const type = mediaType === "tv" ? "tv" : "movie"
    const data = await tmdbFetch<{
      id: number
      title?: string
      name?: string
      overview?: string
      tagline?: string
      poster_path?: string | null
      backdrop_path?: string | null
      release_date?: string
      first_air_date?: string
      runtime?: number
      episode_run_time?: number[]
      vote_average?: number
      genres?: { name: string }[]
      production_companies?: { name: string }[]
      credits?: {
        cast?: { id: number; name: string; profile_path?: string | null }[]
        crew?: { job: string; name: string }[]
      }
      videos?: { results?: { key: string; site: string; type: string; official?: boolean }[] }
    }>(`/${type}/${tmdbId}?append_to_response=credits,videos`)
    if (!data?.id) return null
    const title = data.title || data.name || ""
    if (!title) return null
    const date = data.release_date || data.first_air_date || ""
    const year = date ? Number(date.slice(0, 4)) : new Date().getFullYear()
    const director = data.credits?.crew?.find((person) => person.job === "Director" || person.job === "Executive Producer")?.name ?? ""
    const trailer = data.videos?.results?.find((video) => video.site === "YouTube" && video.type === "Trailer" && video.official) ?? data.videos?.results?.find((video) => video.site === "YouTube" && video.type === "Trailer")
    const castImages = data.credits?.cast?.slice(0, 8).map((person) => ({
      id: person.id,
      name: person.name,
      image: person.profile_path ? `${TMDB_PROFILE_IMAGE_BASE}${person.profile_path}` : "",
    })) ?? []
    const providers = await getWatchProviders(String(tmdbId), type)
    return {
      imdbId: id,
      tmdbId: Number(tmdbId),
      tmdb_id: Number(tmdbId),
      slug: slugify(title),
      title,
      year,
      rating: Math.round((data.vote_average ?? 0) * 10) / 10,
      runtime: data.runtime ?? data.episode_run_time?.[0] ?? 0,
      genres: data.genres?.map((genre) => genre.name) ?? [],
      quality: pickQuality(year),
      isNew: year >= new Date().getFullYear() - 1,
      popularity: 0,
      tagline: data.tagline ?? "",
      description: data.overview ?? "",
      director,
      cast: castImages.map((person) => person.name),
      castImages,
      productionCompanies: data.production_companies?.map((company) => company.name).filter(Boolean) ?? [],
      whereToWatch: providers,
      trailerId: trailer?.key ?? "",
      poster: data.poster_path ? `${TMDB_IMAGE_BASE}${data.poster_path}` : "",
      backdrop: data.backdrop_path ? `${TMDB_IMAGE_BASE}${data.backdrop_path}` : "",
      mediaType: type,
    }
  }

  const data = await imdbFetch<ImdbItem>(`/${id}`)
  return data ? toMovie(data) : null
}

export type CatalogPage = { movies: Movie[]; genres: string[]; totalPages: number; page: number }

function toTmdbMedia(item: TmdbItem, index: number, mediaType: "movie" | "tv", upcoming = false): Movie | null {
  const title = item.title || item.name || item.original_title || item.original_name
  const date = item.release_date || item.first_air_date || ""
  const year = date ? Number(date.slice(0, 4)) : new Date().getFullYear()
  if (!item.id || !title || !item.poster_path) return null
  return {
    imdbId: `tmdb-${mediaType}-${item.id}`, tmdbId: item.id, tmdb_id: item.id, slug: slugify(title), title, year,
    rating: Math.round((item.vote_average ?? 0) * 10) / 10, runtime: 0,
    genres: (item.genre_ids ?? []).map((id) => tmdbGenres[id]).filter(Boolean),
    quality: pickQuality(year), isNew: year >= new Date().getFullYear() - 1,
    isUpcoming: upcoming, popularity: item.popularity ?? 0, tagline: "",
    description: item.overview ?? "", director: "", cast: [], trailerId: "",
    poster: `${TMDB_IMAGE_BASE}${item.poster_path}`,
    backdrop: item.backdrop_path ? `${TMDB_IMAGE_BASE}${item.backdrop_path}` : undefined,
    mediaType,
  }
}

export async function getCatalogPage(type: "movie" | "tv", page = 1, upcoming = false): Promise<CatalogPage> {
  const path = upcoming ? `/${type}/upcoming` : `/${type}/${type === "movie" ? "popular" : "popular"}`
  const data = await tmdbFetch<TmdbResponse & { total_pages?: number }>(`${path}?page=${Math.max(1, page)}`)
  const movies = (data?.results ?? []).map((item, index) => toTmdbMedia(item, index, type, upcoming)).filter(Boolean) as Movie[]
  return { movies, genres: Array.from(new Set(movies.flatMap((movie) => movie.genres))).sort(), totalPages: data?.total_pages ?? 1, page }
}

export type PersonDetail = {
  id: number
  name: string
  biography: string
  profileImage: string
  birthday?: string
  placeOfBirth?: string
  knownForDepartment?: string
  credits: Movie[]
}

export async function getPersonDetail(id: string): Promise<PersonDetail | null> {
  if (!/^\d+$/.test(id)) return null
  const data = await tmdbFetch<{ id: number; name: string; biography?: string; profile_path?: string | null; birthday?: string; place_of_birth?: string; known_for_department?: string; combined_credits?: { cast?: Array<{ id: number; media_type: "movie" | "tv"; title?: string; name?: string; overview?: string; poster_path?: string | null; backdrop_path?: string | null; release_date?: string; first_air_date?: string; vote_average?: number; genre_ids?: number[] }> } }>(`/person/${id}?append_to_response=combined_credits`)
  if (!data?.id || !data.name) return null
  const credits = (data.combined_credits?.cast ?? []).filter((item) => item.poster_path).slice(0, 24).map((item, index) => toTmdbMedia(item, index, item.media_type)).filter(Boolean) as Movie[]
  return { id: data.id, name: data.name, biography: data.biography ?? "", profileImage: data.profile_path ? `${TMDB_PROFILE_IMAGE_BASE}${data.profile_path}` : "", birthday: data.birthday, placeOfBirth: data.place_of_birth, knownForDepartment: data.known_for_department, credits }
}

export async function getLatestMovies(page = 1): Promise<CatalogPage> {
  const data = await tmdbFetch<TmdbResponse & { total_pages?: number }>(`/discover/movie?include_adult=false&sort_by=primary_release_date.desc&page=${Math.max(1, page)}`)
  const movies = (data?.results ?? []).map((item, index) => toTmdbMedia(item, index, "movie")).filter(Boolean) as Movie[]
  return { movies, genres: Array.from(new Set(movies.flatMap((movie) => movie.genres))).sort(), totalPages: data?.total_pages ?? 1, page }
}

export async function getSitemapCatalog(pageCount = 25): Promise<Movie[]> {
  const pages = Array.from({ length: pageCount }, (_, index) => index + 1)
  const results = await Promise.all([
    ...pages.map((page) => getCatalogPage("movie", page)),
    ...pages.map((page) => getCatalogPage("tv", page)),
  ])
  const unique = new Map<string, Movie>()
  for (const movie of results.flatMap((result) => result.movies)) {
    const key = `${movie.mediaType ?? "movie"}:${movie.tmdb_id ?? movie.imdbId}:${movie.slug}`
    if (!unique.has(key)) unique.set(key, movie)
  }
  return Array.from(unique.values())
}

export async function searchTmdb(query: string): Promise<Movie[]> {
  const data = await tmdbFetch<TmdbResponse & { total_results?: number }>(`/search/multi?query=${encodeURIComponent(query.trim())}&page=1&include_adult=false`)
  return (data?.results ?? [])
    .filter((item) => item.media_type === "movie" || item.media_type === "tv")
    .map((item, index) => toTmdbMedia(item, index, item.media_type as "movie" | "tv"))
    .filter(Boolean) as Movie[]
}

export async function getMovieBySlug(slug: string, mediaType: "movie" | "tv" = "movie"): Promise<Movie | null> {
  const results = await searchTmdb(slug.replace(/-/g, " "))
  const match = results.find((movie) => movie.mediaType === mediaType && movie.slug === slug)
  if (!match) return null
  const detail = await getMovieDetail(match.imdbId)
  return detail ? { ...match, ...detail, slug: match.slug, mediaType } : match
}

export type SeriesEpisode = { id: string; seasonNumber: number; episodeNumber: number; title: string; overview: string; airDate?: string; still?: string }
export type SeriesSeason = { number: number; title: string; episodeCount: number; episodes: SeriesEpisode[] }

export async function getSeriesBySlug(slug: string): Promise<{ series: Movie; seasons: SeriesSeason[] } | null> {
  const series = await getMovieBySlug(slug, "tv")
  if (!series || series.mediaType !== "tv" || !series.tmdb_id) return null
  const detail = await tmdbFetch<{
    id: number; name?: string; overview?: string; poster_path?: string | null; backdrop_path?: string | null;
    first_air_date?: string; vote_average?: number; genres?: { name: string }[];
    seasons?: { season_number: number; name: string; episode_count: number }[]
  }>(`/tv/${series.tmdb_id}`)
  if (!detail) return { series, seasons: [] }
  const seasons = await Promise.all((detail.seasons ?? []).filter((season) => season.season_number > 0).map(async (season) => {
    const seasonData = await tmdbFetch<{ episodes?: { id: number; episode_number: number; name: string; overview?: string; air_date?: string; still_path?: string | null }[] }>(`/tv/${series.tmdb_id}/season/${season.season_number}`)
    return {
      number: season.season_number,
      title: season.name,
      episodeCount: season.episode_count,
      episodes: (seasonData?.episodes ?? []).map((episode) => ({
        id: String(episode.id), seasonNumber: season.season_number, episodeNumber: episode.episode_number,
        title: episode.name, overview: episode.overview ?? "", airDate: episode.air_date,
        still: episode.still_path ? `${TMDB_IMAGE_BASE}${episode.still_path}` : undefined,
      })),
    }
  }))
  return { series: { ...series, title: detail.name ?? series.title, description: detail.overview ?? series.description, poster: detail.poster_path ? `${TMDB_IMAGE_BASE}${detail.poster_path}` : series.poster, backdrop: detail.backdrop_path ? `${TMDB_IMAGE_BASE}${detail.backdrop_path}` : series.backdrop, genres: detail.genres?.map((genre) => genre.name) ?? series.genres, rating: detail.vote_average ?? series.rating }, seasons }
}

export async function getWatchProviders(id: string, type: "movie" | "tv") {
  const data = await tmdbFetch<{ results?: Record<string, { flatrate?: { provider_name: string }[]; rent?: { provider_name: string }[] }> }>(`/${type}/${id}/watch/providers`)
  const region = data?.results?.US
  return [...(region?.flatrate ?? []), ...(region?.rent ?? [])].map((p) => p.provider_name).filter(Boolean)
}
