import type { MetadataRoute } from "next"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/"] }],
    sitemap: "https://zapmovies.online/sitemap.xml",
    host: "https://zapmovies.online",
  }
}
