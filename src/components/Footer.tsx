import { Link } from "@tanstack/react-router";
import { Film, Facebook, Twitter, Instagram, Youtube } from "lucide-react";
import { categories } from "@/lib/movies-data";
import { FooterAd } from "./FooterAd";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-border bg-card/30">
      <div className="container-page py-14">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10">
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br from-primary to-primary/60">
                <Film className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-black">Zap<span className="text-primary">Movies</span></span>
            </Link>
            <p className="text-sm text-muted-foreground max-w-xs">
              Your premium destination for the latest movie trailers, news and entertainment updates.
            </p>
            <div className="flex gap-3 mt-5">
              {[Facebook, Twitter, Instagram, Youtube].map((Icon, i) => (
                <a key={i} href="#" aria-label="social" className="h-9 w-9 grid place-items-center rounded-full bg-muted hover:bg-primary hover:text-primary-foreground transition-colors">
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-4">Company</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/about" className="hover:text-primary">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-primary">Contact</Link></li>
              <li><Link to="/blog" className="hover:text-primary">Blog</Link></li>
              <li><Link to="/new-movies-2026" className="hover:text-primary">2026 Release Calendar</Link></li>
              <li><Link to="/movie-recommender" className="hover:text-primary">Movie Recommender</Link></li>
              <li><Link to="/streaming" className="hover:text-primary">Streaming Platforms</Link></li>
              <li><Link to="/series" className="hover:text-primary">TV Series</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-4">Legal</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/privacy" className="hover:text-primary">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-primary">Terms of Service</Link></li>
              <li><Link to="/dmca" className="hover:text-primary">DMCA</Link></li>
              <li><Link to="/cookies" className="hover:text-primary">Cookie Policy</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-4">Categories</h3>
            <ul className="space-y-2 text-sm text-muted-foreground grid grid-cols-2 gap-x-2">
              {categories.slice(0, 8).map((c) => (
                <li key={c.slug}>
                  <Link to="/category/$slug" params={{ slug: c.slug }} className="hover:text-primary">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <FooterAd />

        <div className="mt-8 pt-6 border-t border-border space-y-3 text-xs text-muted-foreground">
          <p className="text-center">
            This product uses the TMDB API but is not endorsed or certified by TMDB. Movie data and trailers provided by{" "}
            <a href="https://www.themoviedb.org/" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">TMDB</a>
            {" "}and{" "}
            <a href="https://www.omdbapi.com/" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">OMDb</a>.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <p>© {new Date().getFullYear()} ZapMovies. All rights reserved.</p>
            <p>Made with passion for cinema lovers.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
