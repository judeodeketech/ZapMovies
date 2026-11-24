import type { MetadataRoute } from "next"
import { getCatalogPage, getMoviePool, getSitemapCatalog } from "@/lib/imdb"
import { getAllGenres } from "@/lib/movies"

const baseUrl = "https://zapmovie.vercel.app"

function genreSlug(value: string) {
  return value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/&/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [pool, catalog, seriesCatalog] = await Promise.all([
    getMoviePool(),
    getSitemapCatalog(255),
    getCatalogPage("tv", 1),
  ])
  const allTitles = [...pool, ...catalog]
  const entries = Array.from(new Map(allTitles.map((item) => [`${item.mediaType === "tv" ? "series" : "movie"}/${item.slug}`, item])).values()).map((item) => ({
    url: `${baseUrl}/${item.mediaType === "tv" ? "series" : "movie"}/${item.slug}`,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }))
  const movieCategories = ["popular", "latest", "new"].map((category) => ({
    url: `${baseUrl}/movies/${category}`,
    changeFrequency: "daily" as const,
    priority: 0.8,
  }))
  const movieGenres = getAllGenres(pool.filter((movie) => movie.mediaType !== "tv")).map((genre) => ({
    url: `${baseUrl}/movies/genre/${genreSlug(genre)}`,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }))
  const seriesGenres = seriesCatalog.genres.map((genre) => ({
    url: `${baseUrl}/series/genre/${genreSlug(genre)}`,
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }))
  const staticPages = ["about", "privacy", "terms", "cookies", "licenses", "dmca", "disclaimer", "download-app"].map((page) => ({
    url: `${baseUrl}/${page}`,
    changeFrequency: "monthly" as const,
    priority: 0.4,
  }))
  return [
    { url: baseUrl, changeFrequency: "daily", priority: 1 },
    { url: `${baseUrl}/movies`, changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/series`, changeFrequency: "daily", priority: 0.9 },
    ...movieCategories,
    ...movieGenres,
    ...seriesGenres,
    ...staticPages,
    ...entries,
  ]
}
