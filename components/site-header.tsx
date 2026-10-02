"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import Image from "next/image"
import { Compass, Download, Film, Globe, Home, Menu, Search, Smartphone, Tv, X } from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"
import { cn } from "@/lib/utils"

const APK_URL = "https://github.com/judeodeketech/zapmoviesapk/releases/download/version2/zapmoviesapk4-release.apk"

const NAV = [
  { label: "Home", href: "/", icon: Home },
  { label: "Movies", href: "/movies", icon: Film },
  { label: "Series", href: "/series", icon: Tv },
  { label: "Explore", href: "/movies", icon: Compass },
  { label: "Watchlist", href: "/watchlist", icon: Home },
  { label: "Downloads", href: "/downloads", icon: Download },
  { label: "Get the App", href: "/download-app", icon: Smartphone },
]

export function SiteHeader() {
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    setMenuOpen(false)
  }, [pathname])

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-colors duration-300",
        scrolled
          ? "border-b border-border bg-background/80 backdrop-blur-xl"
          : "border-b border-transparent bg-gradient-to-b from-black/70 to-transparent",
      )}
    >
      <div className="mx-auto flex h-16 w-full max-w-[1600px] items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6 lg:px-10">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="relative flex size-9 items-center justify-center overflow-hidden rounded-lg bg-primary shadow-[0_0_20px_rgba(245,165,36,0.35)]">
              <Image src="/zapmovies-logo.png" alt="ZapMovies" fill sizes="36px" className="object-cover" />
            </span>
            <span className="text-lg font-bold tracking-tight">
              <span className="text-foreground">ZAP</span>
              <span className="text-primary">MOVIES</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex">
            {NAV.map((item) => {
              const active = item.href === pathname || (item.href === "/" && pathname === "/")
              const Icon = item.icon
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-2 whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium transition",
                    active
                      ? "bg-secondary text-primary"
                      : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
                  )}
                >
                  <Icon className="size-4" />
                  {item.label}
                </Link>
              )
            })}
          </nav>
        </div>

        <div className="flex items-center gap-1 sm:gap-2">
          <Link
            href="/search"
            className="flex size-9 items-center justify-center rounded-full text-muted-foreground transition hover:bg-secondary hover:text-foreground"
            aria-label="Search"
          >
            <Search className="size-5" />
          </Link>
          <ThemeToggle />
          <button
            className="hidden items-center gap-1.5 rounded-full px-2 py-2 text-sm font-medium text-muted-foreground transition hover:text-foreground sm:flex"
            aria-label="Language"
          >
            <Globe className="size-4" />
            EN
          </button>
          <a href={APK_URL} className="ml-1 hidden items-center gap-1.5 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground transition hover:brightness-110 sm:flex">
            <Download className="size-4" /> Download app
          </a>
          <button
            className="flex size-9 items-center justify-center rounded-full text-foreground lg:hidden"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav className="border-t border-border bg-background/95 px-4 py-3 backdrop-blur-xl lg:hidden">
          {NAV.map((item) => {
            const Icon = item.icon
            return (
              <Link
                key={item.label}
                href={item.href}
                className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-foreground transition hover:bg-secondary"
              >
                <Icon className="size-4 text-primary" />
                {item.label}
              </Link>
            )
          })}
          <a href={APK_URL} className="mt-2 flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-center text-sm font-semibold text-primary-foreground">
            <Download className="size-4" /> Download app
          </a>
        </nav>
      )}
    </header>
  )
}
