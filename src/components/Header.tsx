import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, Menu, X, Sun, Moon, Film, Loader2 } from "lucide-react";
import { categories } from "@/lib/movies-data";
import { Button } from "@/components/ui/button";
import { searchMoviesQuery } from "@/lib/api/movies-api";

function useDebounced<T>(value: T, delay = 300) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setV(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return v;
}

export function Header() {
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const debounced = useDebounced(query, 250);

  useEffect(() => {
    document.documentElement.classList.toggle("light", theme === "light");
  }, [theme]);

  useEffect(() => {
    setOpen(false);
    setSearchOpen(false);
    setQuery("");
  }, [pathname]);

  const enabled = debounced.trim().length > 1;
  const { data: results = [], isFetching } = useQuery({
    ...searchMoviesQuery(debounced),
    enabled,
  });


  const navLinks = [
    { to: "/", label: "Home" },
    { to: "/movies", label: "Movies" },
    { to: "/upcoming", label: "Upcoming" },
    { to: "/top-rated", label: "Top Rated" },
    { to: "/blog", label: "Blog" },
    { to: "/about", label: "About" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-xl">
      <div className="container-page flex h-16 items-center gap-4">
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <div className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br from-primary to-primary/60 shadow-[var(--shadow-glow)]">
            <Film className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="text-xl font-black tracking-tight">
            Zap<span className="text-primary">Movies</span>
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-1 ml-6">
          {navLinks.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              activeProps={{ className: "px-3 py-2 text-sm font-medium text-foreground" }}
              activeOptions={{ exact: l.to === "/" }}
            >
              {l.label}
            </Link>
          ))}
          <div className="relative group">
            <button className="px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Categories
            </button>
            <div className="absolute left-0 top-full hidden group-hover:grid pt-2 w-[480px]">
              <div className="grid grid-cols-3 gap-1 rounded-xl border border-border bg-popover p-3 shadow-2xl">
                {categories.map((c) => (
                  <Link
                    key={c.slug}
                    to="/category/$slug"
                    params={{ slug: c.slug }}
                    className="px-3 py-2 text-sm rounded-md hover:bg-accent hover:text-primary transition-colors"
                  >
                    {c.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </nav>

        <div className="flex-1" />

        <div className="hidden md:flex items-center relative">
          {searchOpen ? (
            <div className="relative">
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && query.trim()) {
                    navigate({ to: "/search", search: { q: query.trim() } });
                  }
                }}
                onBlur={() => setTimeout(() => setSearchOpen(false), 200)}
                placeholder="Search movies, actors, directors..."
                className="w-72 h-10 rounded-full bg-muted border border-border pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              {isFetching && enabled && (
                <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground animate-spin" />
              )}
              {enabled && results.length > 0 && (
                <div className="absolute top-full mt-2 w-full rounded-lg border border-border bg-popover shadow-2xl overflow-hidden max-h-[70vh] overflow-y-auto">
                  {results.map((m) => (
                    <button
                      key={m.id}
                      onMouseDown={() => navigate({ to: "/movie/$slug", params: { slug: m.slug } })}
                      className="w-full flex items-center gap-3 p-2 text-left hover:bg-accent"
                    >
                      {m.poster ? (
                        <img src={m.poster} alt={`${m.title} poster`} className="h-12 w-8 rounded object-cover" loading="lazy" />
                      ) : (
                        <div className="h-12 w-8 rounded bg-muted" />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-medium truncate">{m.title}</div>
                        <div className="text-xs text-muted-foreground truncate">{m.year || "—"} · {m.genres[0] ?? "Movie"}{m.rating > 0 ? ` · ★ ${m.rating}` : ""}</div>
                      </div>
                    </button>
                  ))}
                  <button
                    onMouseDown={() => navigate({ to: "/search", search: { q: debounced } })}
                    className="w-full p-3 text-center text-sm font-semibold text-primary border-t border-border hover:bg-accent"
                  >
                    See all results for "{debounced}" →
                  </button>
                </div>
              )}
              {enabled && !isFetching && results.length === 0 && (
                <div className="absolute top-full mt-2 w-full rounded-lg border border-border bg-popover shadow-2xl p-4 text-sm text-muted-foreground">
                  No matches for "{debounced}".{" "}
                  <button onMouseDown={() => navigate({ to: "/search", search: { q: debounced } })} className="text-primary hover:underline">Full search</button>
                </div>
              )}
            </div>
          ) : (
            <Button variant="ghost" size="icon" onClick={() => setSearchOpen(true)} aria-label="Search">
              <Search className="h-5 w-5" />
            </Button>
          )}
        </div>

        <Button
          variant="ghost"
          size="icon"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          aria-label="Toggle theme"
        >
          {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </Button>

        <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu">
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </div>

      {open && (
        <div className="lg:hidden border-t border-border bg-background animate-fade-in">
          <div className="container-page py-4 space-y-1">
            <div className="relative mb-3">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search movies & trailers..."
                className="w-full h-10 rounded-full bg-muted border border-border pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            </div>
            {enabled && results.length > 0 && (
              <div className="mb-3 rounded-lg border border-border bg-popover overflow-hidden">
                {results.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => navigate({ to: "/movie/$slug", params: { slug: m.slug } })}
                    className="w-full flex items-center gap-3 p-2 text-left hover:bg-accent"
                  >
                    {m.poster ? <img src={m.poster} alt={`${m.title} poster`} className="h-12 w-8 rounded object-cover" loading="lazy" /> : <div className="h-12 w-8 rounded bg-muted" />}
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">{m.title}</div>
                      <div className="text-xs text-muted-foreground truncate">{m.year || "—"} · {m.genres[0] ?? "Movie"}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}
            {navLinks.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className="block px-3 py-2 rounded-md text-sm font-medium hover:bg-accent"
              >
                {l.label}
              </Link>
            ))}
            <div className="pt-2 mt-2 border-t border-border">
              <div className="px-3 py-1 text-xs uppercase tracking-wider text-muted-foreground">Categories</div>
              <div className="grid grid-cols-2 gap-1">
                {categories.map((c) => (
                  <Link
                    key={c.slug}
                    to="/category/$slug"
                    params={{ slug: c.slug }}
                    className="px-3 py-2 rounded-md text-sm hover:bg-accent"
                  >
                    {c.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
