import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { z } from "zod";
import { zodValidator, fallback } from "@tanstack/zod-adapter";
import { Search as SearchIcon, Star } from "lucide-react";
import { SiteLayout } from "@/components/SiteLayout";
import { multiSearchQuery, trendingQuery } from "@/lib/api/movies-api";

const SITE = "https://zapmovies.lovable.app";
const searchSchema = z.object({ q: fallback(z.string(), "").default("") });

const RECENT_KEY = "zm:recent-searches";

export const Route = createFileRoute("/search")({
  validateSearch: zodValidator(searchSchema),
  loaderDeps: ({ search }) => ({ q: search.q }),
  head: ({ deps }) => {
    const q = deps.q?.trim() ?? "";
    const title = q
      ? `Search results for "${q}" | ZapMovies`
      : "Search Movies, Actors & Directors | ZapMovies";
    const desc = q
      ? `Find movies, actors and directors matching "${q}" on ZapMovies. Watch official trailers, see cast, ratings and release dates.`
      : "Search the ZapMovies database of trailers, movies, actors and directors. Live results with posters, IMDb ratings and release dates.";
    const canonical = q ? `${SITE}/search?q=${encodeURIComponent(q)}` : `${SITE}/search`;
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        // Search results should not be indexed (crawl-budget rule)
        { name: "robots", content: "noindex, follow" },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:url", content: canonical },
      ],
      links: [{ rel: "canonical", href: canonical }],
    };
  },
  component: SearchPage,
});

const POPULAR_QUERIES = ["Oppenheimer", "Dune", "Avatar", "Inception", "Barbie", "John Wick", "Interstellar", "The Batman"];

function SearchPage() {
  const { q } = Route.useSearch();
  const navigate = useNavigate({ from: "/search" });
  const [input, setInput] = useState(q ?? "");
  const [recent, setRecent] = useState<string[]>([]);

  useEffect(() => setInput(q ?? ""), [q]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(RECENT_KEY);
      if (raw) setRecent(JSON.parse(raw));
    } catch {/* ignore */}
  }, []);

  useEffect(() => {
    const term = (q ?? "").trim();
    if (!term) return;
    setRecent((prev) => {
      const next = [term, ...prev.filter((p) => p.toLowerCase() !== term.toLowerCase())].slice(0, 8);
      try { localStorage.setItem(RECENT_KEY, JSON.stringify(next)); } catch {/* ignore */}
      return next;
    });
  }, [q]);

  const term = (q ?? "").trim();
  const { data: results = [], isFetching } = useQuery({
    ...multiSearchQuery(term),
    enabled: term.length > 1,
  });
  const { data: trending = [] } = useQuery({
    ...trendingQuery(),
    enabled: term.length === 0,
  });

  const movies = results.filter((r) => r.kind === "movie");
  const people = results.filter((r) => r.kind === "person");

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const v = input.trim();
    navigate({ search: { q: v }, replace: false });
  };

  return (
    <SiteLayout>
      <div className="container-page py-10">
        <h1 className="text-3xl md:text-4xl font-black tracking-tight">Search</h1>
        <p className="mt-2 text-muted-foreground">Find movies, actors and directors.</p>

        <form onSubmit={onSubmit} className="mt-6 relative max-w-2xl">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Search movies, actors, directors..."
            className="w-full h-12 rounded-full bg-muted border border-border pl-12 pr-4 text-base focus:outline-none focus:ring-2 focus:ring-primary"
            aria-label="Search"
          />
          <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        </form>

        {!term && (
          <div className="mt-10 grid md:grid-cols-2 gap-8">
            {recent.length > 0 && (
              <section>
                <h2 className="text-sm uppercase tracking-wider text-muted-foreground mb-3">Recent searches</h2>
                <div className="flex flex-wrap gap-2">
                  {recent.map((r) => (
                    <Link key={r} to="/search" search={{ q: r }} className="rounded-full bg-card border border-border px-4 py-2 text-sm hover:border-primary">
                      {r}
                    </Link>
                  ))}
                </div>
              </section>
            )}
            <section>
              <h2 className="text-sm uppercase tracking-wider text-muted-foreground mb-3">Popular searches</h2>
              <div className="flex flex-wrap gap-2">
                {POPULAR_QUERIES.map((p) => (
                  <Link key={p} to="/search" search={{ q: p }} className="rounded-full bg-card border border-border px-4 py-2 text-sm hover:border-primary">
                    {p}
                  </Link>
                ))}
              </div>
            </section>
            {trending.length > 0 && (
              <section className="md:col-span-2">
                <h2 className="text-sm uppercase tracking-wider text-muted-foreground mb-3">Trending now</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {trending.slice(0, 12).map((m) => (
                    <Link key={m.id} to="/movie/$slug" params={{ slug: m.slug }} className="block">
                      {m.poster && <img src={m.poster} alt={`${m.title} poster`} loading="lazy" className="rounded-lg w-full aspect-[2/3] object-cover" />}
                      <div className="mt-2 text-sm font-medium truncate">{m.title}</div>
                      <div className="text-xs text-muted-foreground">{m.year || "—"}</div>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {term && (
          <div className="mt-8">
            {isFetching && <p className="text-sm text-muted-foreground">Searching…</p>}
            {!isFetching && results.length === 0 && (
              <div className="rounded-xl border border-border bg-card p-8 text-center">
                <p className="text-lg font-semibold">No results for "{term}"</p>
                <p className="mt-1 text-sm text-muted-foreground">Try a different spelling, an actor name, or a director.</p>
              </div>
            )}

            {people.length > 0 && (
              <section className="mb-10">
                <h2 className="text-xl font-black mb-4">People</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {people.map((p) => p.kind === "person" && (
                    <Link
                      key={p.id}
                      to={p.role === "director" ? "/director/$slug" : "/actor/$slug"}
                      params={{ slug: p.slug }}
                      className="block text-center"
                    >
                      {p.profile ? (
                        <img src={p.profile} alt={`${p.name} photo`} loading="lazy" className="rounded-full mx-auto h-24 w-24 object-cover" />
                      ) : (
                        <div className="rounded-full mx-auto h-24 w-24 bg-muted" />
                      )}
                      <div className="mt-2 text-sm font-medium truncate">{p.name}</div>
                      <div className="text-xs text-muted-foreground capitalize">{p.role}</div>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {movies.length > 0 && (
              <section>
                <h2 className="text-xl font-black mb-4">Movies</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {movies.map((m) => m.kind === "movie" && (
                    <Link key={m.id} to="/movie/$slug" params={{ slug: m.slug }} className="block">
                      {m.poster ? (
                        <img src={m.poster} alt={`${m.title} ${m.year} poster`} loading="lazy" className="rounded-lg w-full aspect-[2/3] object-cover" />
                      ) : (
                        <div className="rounded-lg w-full aspect-[2/3] bg-muted" />
                      )}
                      <div className="mt-2 text-sm font-medium truncate">{m.title}</div>
                      <div className="text-xs text-muted-foreground flex items-center gap-2">
                        <span>{m.year || "—"}</span>
                        {m.rating > 0 && <span className="flex items-center gap-0.5"><Star className="h-3 w-3 fill-[var(--gold)] text-[var(--gold)]" /> {m.rating}</span>}
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </SiteLayout>
  );
}
