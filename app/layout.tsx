import type { Metadata, Viewport } from "next"
import { Inter, Playfair_Display } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import Script from "next/script"
import { TrailerProvider } from "@/components/trailer-provider"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { AdSlot } from "@/components/ad-slot"
import { InstallPrompt } from "@/components/install-prompt"
import "./globals.css"

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" })
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair", weight: ["500", "600", "700", "800", "900"], display: "swap" })

export const metadata: Metadata = {
  metadataBase: new URL("https://zapmovie.vercel.app"),
  icons: {
    icon: [{ url: "/favicon.png", type: "image/png" }],
    shortcut: ["/favicon.png"],
    apple: [{ url: "/favicon.png", type: "image/png" }],
  },
  title: { default: "ZapMovies | Movies & TV Series", template: "%s | ZapMovies" },
  description: "Discover movies and TV series by genre, release date, cast, ratings, and popularity on ZapMovies.",
  keywords: ["movies", "TV series", "movie genres", "new releases", "movie trailers"],
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: "ZapMovies", title: "ZapMovies | Movies & TV Series", description: "Discover movies and TV series by genre, release date, cast, ratings, and popularity on ZapMovies", url: "/", images: [{ url: "/opengraph-image" }] },
  twitter: { card: "summary_large_image", title: "ZapMovies | Movies & TV Series", description: "Discover movies and TV series on ZapMovies.", images: ["/opengraph-image"] },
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
          <SiteFooter />
          <AdSlot size="sticky" adKey={process.env.adsterra320 || process.env.key} />
          <InstallPrompt />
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
