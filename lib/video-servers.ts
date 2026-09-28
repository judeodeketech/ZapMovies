export type VideoServer = {
  id: "cinesrc" | "vidsrc" | "vidlink"
  name: string
  recommended?: boolean
  movieUrl: (tmdbId: number) => string
}

export const VIDEO_SERVERS: VideoServer[] = [
  {
    id: "cinesrc",
    name: "Cinesrc",
    movieUrl: (tmdbId) => `https://cinesrc.to/embed/movie/${tmdbId}`,
  },
  {
    id: "vidsrc",
    name: "VidSrc",
    recommended: true,
    movieUrl: (tmdbId) => `${process.env.VIDSRC_BASE_URL ?? "https://vidsrc.sbs"}/embed/movie/${tmdbId}`,
  },
  {
    id: "vidlink",
    name: "VidLink",
    movieUrl: (tmdbId) => `https://vidlink.pro/movie/${tmdbId}`,
  },
]

export const DEFAULT_VIDEO_SERVER = VIDEO_SERVERS.find((server) => server.recommended) ?? VIDEO_SERVERS[0]

export function getVideoServer(id: VideoServer["id"]) {
  return VIDEO_SERVERS.find((server) => server.id === id) ?? DEFAULT_VIDEO_SERVER
}
