import { NextResponse } from "next/server"

const GATEWAY_URL = "https://mbx-core-gateway-v2.mymovieroom.workers.dev"

function highestResolution(downloads: unknown[]) {
  return downloads
    .filter((item): item is { resolution?: number; url?: string; size?: string } => Boolean(item && typeof item === "object" && typeof (item as { url?: unknown }).url === "string"))
    .sort((a, b) => Number(b.resolution ?? 0) - Number(a.resolution ?? 0))[0]
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const title = searchParams.get("title") ?? "ZapMovies download"
  const season = Number(searchParams.get("season") ?? 0)
  const episode = Number(searchParams.get("episode") ?? 0)

  const type = searchParams.get("type") === "tv" ? 2 : 1

  try {
    const searchResponse = await fetch(`${GATEWAY_URL}/api/search/${encodeURIComponent(title)}?page=1&perPage=10&type=${type}`, { cache: "no-store" })
    if (!searchResponse.ok) return NextResponse.json({ error: "No matching media was found." }, { status: 502 })
    const searchPayload = await searchResponse.json() as { items?: Array<{ subjectId?: string | number; subjectType?: number }> } | Array<{ subjectId?: string | number; subjectType?: number }>
    const matches = Array.isArray(searchPayload) ? searchPayload : searchPayload.items ?? []
    const match = matches.find((item) => item.subjectId != null && Number(item.subjectType) === type) ?? matches.find((item) => item.subjectId != null)
    if (!match?.subjectId) return NextResponse.json({ error: "No matching media was found." }, { status: 404 })

    const sourceResponse = await fetch(`${GATEWAY_URL}/api/sources/${encodeURIComponent(String(match.subjectId))}?season=${Number.isFinite(season) ? season : 0}&episode=${Number.isFinite(episode) ? episode : 0}`, { cache: "no-store" })
    if (!sourceResponse.ok) return NextResponse.json({ error: "No download sources were found." }, { status: 502 })
    const payload = await sourceResponse.json() as { downloads?: unknown[] }
    const selected = highestResolution(payload.downloads ?? [])
    if (!selected?.url) return NextResponse.json({ error: "No downloadable file is available." }, { status: 404 })

    const proxyUrl = new URL(`${GATEWAY_URL}/api/download`)
    proxyUrl.searchParams.set("url", selected.url)
    proxyUrl.searchParams.set("title", title)
    proxyUrl.searchParams.set("quality", String(selected.resolution ?? "HD"))
    return NextResponse.json({ url: proxyUrl.toString(), resolution: selected.resolution, size: selected.size })
  } catch {
    return NextResponse.json({ error: "Download service is temporarily unavailable." }, { status: 503 })
  }
}
