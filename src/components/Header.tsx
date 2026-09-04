import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, Menu, X, Sun, Moon, Film, Loader2, ChevronDown } from "lucide-react";
import { categories } from "@/lib/movies-data";
import { Button } from "@/components/ui/button";
import { searchMoviesQuery } from "@/lib/api/movies-api";
import { AuthMenu } from "@/components/AuthMenu";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useI18n, type TKey } from "@/lib/i18n";

function useDebounced<T>(value: T, delay = 300) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setV(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return v;
}

type NavItem = { to: string; key?: TKey; label?: string; desc: string };

const PRIMARY: NavItem[] = [
  { to: "/", key: "home", desc: "Latest trailers and trending films" },
  { to: "/movies", key: "movies", desc: "Browse the full movie library" },
  { to: "/blog", key: "blog", desc: "Reviews, news and explainers" },
];

const DISCOVER: NavItem[] = [
  { to: "/upcoming", key: "upcoming", desc: "Trailers for films releasing soon" },
  { to: "/top-rated", key: "topRated", desc: "The highest rated films of all time" },
  { to: "/new-movies-2026", key: "calendar", desc: "Month-by-month 2026 release schedule" },
  { to: "/streaming", label: "Streaming", desc: "What's on Netflix, Prime Video, Max and more" },
  { to: "/series", label: "TV Series", desc: "Browse series by genre with trailers" },
];

const TOOLS: NavItem[] = [
  { to: "/movie-recommender", key: "recommender", desc: "Find hidden gems with smart filters" },
  { to: "/about", key: "about", desc: "What ZapMovies is and how it works" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const debounced = useDebounced(query, 250);
  const { t } = useI18n();
  const navLabel = (i: NavItem) => i.label ?? (i.key ? t(i.key) : "");

  useEffect(() => {
    document.documentElement.classList.toggle("light", theme === "light");
  }, [theme]);

  useEffect(() => {
    setOpen(false);
    setSearchOpen(false);
    setQuery("");
  }, [pathname]);

  // Lock background scroll while the mobile drawer is open.
  useEffect(() => {
    if (typeof document === "undefined") return;
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  const enabled = debounced.trim().length > 1;
  const { data: results = [], isFetching } = useQuery({
    ...searchMoviesQuery(debounced),
    enabled,
  });

  const linkClass =
    "px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors rounded-md";

  const renderResults = (onPick: (slug: string) => void) =>
    results.map((m) => (
      <button
        key={m.id}
        onMouseDown={() => onPick(m.slug)}
        className="w-full flex items-center gap-3 p-2 text-left hover:bg-accent"
      >
        {m.poster ? (
          <img src={m.poster} alt={`${m.title} poster`} className="h-12 w-8 rounded object-cover" loading="lazy" />
        ) : (
          <div className="h-12 w-8 rounded bg-muted" />
        )}
        <div className="min-w-0">
          <div className="text-sm font-medium truncate">{m.title}</div>
          <div className="text-xs text-muted-foreground truncate">{m.year || "—"} · {m.genres[0] ?? "Movie"}</div>
        </div>
      </button>
    ));

  const Dropdown = ({ label, items, wide = false }: { label: string; items: NavItem[]; wide?: boolean }) => (
    <div className="relative group">
      <button className={`${linkClass} inline-flex items-center gap-1`}>
        {label}
        <ChevronDown className="h-3.5 w-3.5 transition-transform group-hover:rotate-180" />
      </button>
      <div className={`absolute left-0 top-full hidden group-hover:block pt-2 ${wide ? "w-[460px]" : "w-72"}`}>
        <div className={`rounded-xl border border-border bg-popover p-2 shadow-2xl ${wide ? "grid grid-cols-2 gap-1" : "space-y-0.5"}`}>
          {items.map((i) => (
            <Link
              key={i.to}
              to={i.to}
              className="block rounded-lg px-3 py-2 hover:bg-accent transition-colors"
            >
              <div className="text-sm font-semibold">{navLabel(i)}</div>
              <div className="text-xs text-muted-foreground">{i.desc}</div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-xl">
      <div className="container-page grid grid-cols-[auto_1fr_auto] items-center gap-3 h-16">
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-primary to-primary/60 shadow-[var(--shadow-glow)]">
            <Film className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="text-xl font-black tracking-tight">
            Zap<span className="text-primary">Movies</span>
          </span>
        </Link>

        <nav className="hidden lg:flex min-w-0 items-center gap-0.5" aria-label="Main">
          {PRIMARY.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className={linkClass}
              activeProps={{ className: `${linkClass} text-foreground bg-accent/60` }}
              activeOptions={{ exact: l.to === "/" }}
            >
              {navLabel(l)}
            </Link>
          ))}
          <Dropdown label={t("discover")} items={DISCOVER} />
          <Dropdown label={t("tools")} items={TOOLS} />
          <div className="relative group">
            <button className={`${linkClass} inline-flex items-center gap-1`}>
              {t("categories")}
              <ChevronDown className="h-3.5 w-3.5 transition-transform group-hover:rotate-180" />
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

        <div className="flex items-center justify-end gap-1">
          <div className="hidden md:flex items-center relative">
            {searchOpen ? (
              <div className="relative">
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onBlur={() => setTimeout(() => setSearchOpen(false), 200)}
                  placeholder={`${t("search")}...`}
                  className="w-56 xl:w-64 h-10 rounded-full bg-muted border border-border pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                {isFetching && enabled && (
                  <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground animate-spin" />
                )}
                {enabled && results.length > 0 && (
                  <div className="absolute top-full mt-2 w-full rounded-lg border border-border bg-popover shadow-2xl overflow-hidden max-h-[70vh] overflow-y-auto">
                    {renderResults((slug) => navigate({ to: "/movie/$slug", params: { slug } }))}
                  </div>
                )}
                {enabled && !isFetching && results.length === 0 && (
                  <div className="absolute top-full mt-2 w-full rounded-lg border border-border bg-popover shadow-2xl p-4 text-sm text-muted-foreground">
                    No matches for "{debounced}"
                  </div>
                )}
              </div>
            ) : (
              <Button variant="ghost" size="icon" onClick={() => setSearchOpen(true)} aria-label={t("search")}>
                <Search className="h-5 w-5" />
              </Button>
            )}
          </div>

          <div className="hidden xl:block">
            <LanguageSwitcher />
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            aria-label="Toggle theme"
          >
            {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>

          <AuthMenu />

          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setOpen(!open)}
            aria-label={t("menu")}
            aria-expanded={open}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {open && (
        <>
          <button
            aria-label="Close menu"
            className="lg:hidden absolute inset-x-0 top-full z-40 h-screen bg-background/70"
            onClick={() => setOpen(false)}
          />
          <div className="lg:hidden absolute inset-x-0 top-full z-40 max-h-[calc(100vh-4rem)] overflow-y-auto overscroll-contain border-t border-border bg-background animate-fade-in">
            <div className="container-page py-4 pb-16 space-y-4">
              <div className="relative">
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={`${t("search")}...`}
                  className="w-full h-11 rounded-full bg-muted border border-border pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              </div>

              {enabled && results.length > 0 && (
                <div className="rounded-lg border border-border bg-popover overflow-hidden">
                  {renderResults((slug) => navigate({ to: "/movie/$slug", params: { slug } }))}
                </div>
              )}

              <LanguageSwitcher className="w-full [&>select]:w-full" />

              {[
                { title: t("menu"), items: PRIMARY },
                { title: t("discover"), items: DISCOVER },
                { title: t("tools"), items: TOOLS },
              ].map((group) => (
                <div key={group.title}>
                  <div className="px-1 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {group.title}
                  </div>
                  <div className="rounded-xl border border-border bg-card/50 divide-y divide-border">
                    {group.items.map((l) => (
                      <Link
                        key={l.to}
                        to={l.to}
                        onClick={() => setOpen(false)}
                        className="block px-4 py-3 text-sm font-medium hover:bg-accent"
                      >
                        {navLabel(l)}
                      </Link>
                    ))}
                  </div>
                </div>
              ))}

              <div>
                <div className="px-1 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {t("categories")}
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {categories.map((c) => (
                    <Link
                      key={c.slug}
                      to="/category/$slug"
                      params={{ slug: c.slug }}
                      onClick={() => setOpen(false)}
                      className="rounded-lg border border-border bg-card/50 px-3 py-2.5 text-sm hover:bg-accent"
                    >
                      {c.name}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </header>
  );
}
