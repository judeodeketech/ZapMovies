import { NextResponse } from "next/server"
import { getCatalogPage } from "@/lib/imdb"

export const revalidate = 3600

export async function GET(request: Request) {
  const url = new URL(request.url)
  const type = url.searchParams.get("type") === "tv" ? "tv" : "movie"
  const page = Math.max(1, Number(url.searchParams.get("page") ?? "1"))
  const upcoming = url.searchParams.get("upcoming") === "1"
  const data = await getCatalogPage(type, page, upcoming)
  return NextResponse.json(data, { headers: { "Cache-Control": "s-maxage=3600, stale-while-revalidate=86400" } })
}
