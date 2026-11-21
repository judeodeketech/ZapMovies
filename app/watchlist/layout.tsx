import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "My Watchlist | ZapMovies",
  description: "View the movies and TV series you saved to your ZapMovies watchlist.",
  robots: { index: false, follow: true },
}

export default function WatchlistLayout({ children }: { children: React.ReactNode }) {
  return children
}
