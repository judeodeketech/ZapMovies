import type { Metadata, Viewport } from "next"
import { Inter, Playfair_Display } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import Script from "next/script"
import { TrailerProvider } from "@/components/trailer-provider"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { AdSlot } from "@/components/ad-slot"
import "./globals.css"

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" })
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair", weight: ["500", "600", "700", "800", "900"], display: "swap" })

export const metadata: Metadata = {
  title: "ZapMovies | Free Movies Online, Movies & TV Series",
  description: "ZapMovies is your destination to discover movies and TV series online. Explore a wide selection of popular movies, new releases, classic films, action movies, comedy movies, horror movies, thrillers, romance, sci-fi, drama, adventure and more. Find movies to watch online, explore trending titles, discover popular films, and browse TV series by genre.\nWhether you're looking for free movies online, movies online, online movies, or something new to watch, ZapMovies makes it easy to discover movies and series in one place. Browse movie details, cast information, genres, release dates, trailers and more to find your next movie or series.\nDiscover movies online, explore TV series, and find something worth watching on ZapMovies.",
  keywords: ["movies", "trailers", "streaming", "4K", "cinema", "film"],
  verification: {
    google: "9mkbAnQhpWOzrxd3-iE-BbSzceBxiDk-hFtYaverzM4",
    other: {
      "msvalidate.01": "E59C8875950650D005EAB93BFBFE61B5",
    },
  },
}

export const viewport: Viewport = { themeColor: "#141210", colorScheme: "dark" }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`dark ${inter.variable} ${playfair.variable} bg-background`}>
      <body className="min-h-dvh font-sans antialiased">
        <TrailerProvider>
          <SiteHeader />
          <main>{children}</main>
          <AdSlot size="banner" adKey={process.env.adstera468 || process.env.key_2 || process.env.key} />
          <SiteFooter />
          <AdSlot size="sticky" adKey={process.env.adsterra320 || process.env.key} />
  </TrailerProvider>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "WebSite", name: "ZapMovies", url: "https://zapmovie.vercel.app", description: "Watch movies online and discover TV series on ZapMovies." }) }} />
        <Analytics />
        <Script
          src="https://analytics.ahrefs.com/analytics.js"
          data-key="vKDfANyao4jfbka+GO6Mow"
          strategy="afterInteractive"
        />
      </body>
    </html>
  )
}
