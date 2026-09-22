import { NextResponse } from "next/server"
import { searchTmdb } from "@/lib/imdb"

export const revalidate = 3600

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get("q")?.trim()
  if (!query) return NextResponse.json({ results: [] })
  return NextResponse.json({ results: await searchTmdb(query) }, { headers: { "Cache-Control": "s-maxage=3600, stale-while-revalidate=86400" } })
}
