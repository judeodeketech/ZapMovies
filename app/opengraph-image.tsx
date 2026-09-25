import { ImageResponse } from "next/og"

export const alt = "ZapMovies movies and TV series"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{ background: "#141210", color: "#f7f3ed", display: "flex", flexDirection: "column", justifyContent: "center", padding: "80px", width: "100%", height: "100%" }}>
      <div style={{ color: "#f0a35b", fontSize: 34, fontWeight: 700 }}>ZAPMOVIES</div>
      <div style={{ fontSize: 76, fontWeight: 800, marginTop: 24 }}>Movies & TV Series</div>
      <div style={{ color: "#c7beb5", fontSize: 32, marginTop: 22 }}>Discover what to watch next.</div>
    </div>,
    { ...size },
  )
}
