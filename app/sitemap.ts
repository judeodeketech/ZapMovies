import type { MetadataRoute } from "next"
import { getMoviePool, getSitemapCatalog } from "@/lib/imdb"

const baseUrl = "https://zapmovie.vercel.app"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [pool, catalog] = await Promise.all([getMoviePool(), getSitemapCatalog(25)])
  const allTitles = [...pool, ...catalog]
  const entries = Array.from(new Map(allTitles.map((item) => [`${item.mediaType === "tv" ? "series" : "movie"}/${item.slug}`, item])).values()).map((item) => ({ url: `${baseUrl}/${item.mediaType === "tv" ? "series" : "movie"}/${item.slug}`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: 0.7 }))
  const movieCategories = ["popular", "latest", "new"].map((category) => ({ url: `${baseUrl}/movies/${category}`, lastModified: new Date(), changeFrequency: "daily" as const, priority: 0.8 }))
  const movieGenres = ["action", "comedy", "horror", "romance", "sci-fi", "drama"].map((genre) => ({ url: `${baseUrl}/movies/genre/${genre}`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: 0.7 }))
  const seriesGenres = ["action", "comedy", "drama", "horror", "romance", "science-fiction"].map((genre) => ({ url: `${baseUrl}/series/genre/${genre}`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: 0.6 }))
  const staticPages = ["privacy", "terms", "cookies", "licenses", "dmca", "disclaimer", "blog"].map((page) => ({ url: `${baseUrl}/${page}`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: 0.4 }))
  return [
    { url: baseUrl, lastModified: new Date(), changeFrequency: "daily", priority: 1 },
    { url: `${baseUrl}/movies`, lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/series`, lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/series/popular`, lastModified: new Date(), changeFrequency: "daily", priority: 0.8 },
    ...movieCategories, ...movieGenres, ...seriesGenres, ...staticPages, ...entries,
  ]
}
