import type { MetadataRoute } from "next"

export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: "*", allow: ["/", "/movie/", "/series/", "/movies", "/search"], disallow: ["/api/"] }], sitemap: "https://zapmovie.vercel.app/sitemap.xml" }
}
