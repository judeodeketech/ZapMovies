import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { LiveMovieCard } from "@/components/LiveMovieCard";
import { AdBanner } from "@/components/AdBanner";
import { getStreamingMovies } from "@/lib/api/streaming.functions";
import type { LiveMovie } from "@/lib/api/movies-api";
import {
  STREAMING_GENRES,
  WATCH_REGIONS,
  type StreamingPlatform,
} from "@/lib/streaming-platforms";

type Kind = "popular" | "new" | "top_rated" | "upcoming";

const KINDS: { id: Kind; label: string }[] = [
  { id: "popular", label: "Popular" },
  { id: "new", label: "New releases" },
  { id: "top_rated", label: "Top rated" },
  { id: "upcoming", label: "Coming soon" },
];

const REGION_KEY = "zm_watch_region";

export function StreamingBrowser({
  platform,
  genreId,
  genreLabel,
}: {
  platform: StreamingPlatform;
  genreId?: number;
  genreLabel?: string;
}) {
  const fn = useServerFn(getStreamingMovies);
  const [kind, setKind] = useState<Kind>("popular");
  const [region, setRegion] = useState(platform.defaultRegion);
  const [pages, setPages] = useState(1);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(REGION_KEY);
      if (saved && WATCH_REGIONS.some((r) => r.code === saved)) setRegion(saved);
    } catch { /* ignore */ }
  }, []);

  useEffect(() => { setPages(1); }, [kind, region, genreId]);

  const queries = useQuery({
    queryKey: ["streaming", platform.providerId, region, kind, genreId ?? 0, pages],
    queryFn: async () => {
      const results = await Promise.all(
        Array.from({ length: pages }, (_, i) =>
          fn({ data: { providerId: platform.providerId, region, kind, genreId, page: i + 1 } })
        )
      );
      const seen = new Set<number>();
      const items: LiveMovie[] = [];
      for (const r of results) {
        for (const m of r.items) {
          if (seen.has(m.id)) continue;
          seen.add(m.id);
          items.push(m as LiveMovie);
        }
      }
      return { items, totalPages: results[results.length - 1]?.totalPages ?? 1 };
    },
    placeholderData: (prev) => prev,
    staleTime: 30 * 60 * 1000,
  });

  const items = queries.data?.items ?? [];
  const canLoadMore = pages < (queries.data?.totalPages ?? 1);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 mb-4">
        {KINDS.map((k) => (
          <button
            key={k.id}
            onClick={() => setKind(k.id)}
            className={`h-9 px-4 rounded-full border text-sm transition-colors ${
              kind === k.id
                ? "bg-primary text-primary-foreground border-primary"
                : "border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            {k.label}
          </button>
        ))}
        <select
          value={region}
          onChange={(e) => {
            setRegion(e.target.value);
            try { localStorage.setItem(REGION_KEY, e.target.value); } catch { /* ignore */ }
          }}
          aria-label="Streaming region"
          className="h-9 rounded-full border border-border bg-card px-3 text-sm"
        >
          {WATCH_REGIONS.map((r) => (
            <option key={r.code} value={r.code}>{r.name}</option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap gap-2 mb-8">
        <Link
          to="/streaming/$platform"
          params={{ platform: platform.slug }}
          className={`rounded-full border px-3 py-1.5 text-xs ${
            genreId ? "border-border text-muted-foreground hover:text-foreground" : "border-primary bg-primary/10 text-primary"
          }`}
        >
          All genres
        </Link>
        {STREAMING_GENRES.map((g) => (
          <Link
            key={g.slug}
            to="/streaming/$platform/$genre"
            params={{ platform: platform.slug, genre: g.slug }}
            className={`rounded-full border px-3 py-1.5 text-xs ${
              g.tmdbId === genreId
                ? "border-primary bg-primary/10 text-primary"
                : "border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            {g.label}
          </Link>
        ))}
      </div>

      {items.length === 0 && !queries.isFetching ? (
        <p className="text-muted-foreground">
          No {genreLabel ? `${genreLabel.toLowerCase()} ` : ""}titles listed on {platform.name} in this region right now.
          Try another region or category.
        </p>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {items.slice(0, 20).map((m) => <LiveMovieCard key={m.id} movie={m} />)}
          </div>
          {items.length > 20 && (
            <>
              <AdBanner />
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                {items.slice(20).map((m) => <LiveMovieCard key={m.id} movie={m} />)}
              </div>
            </>
          )}
        </>
      )}

      {canLoadMore && (
        <div className="mt-10 flex justify-center">
          <button
            onClick={() => setPages((p) => p + 1)}
            disabled={queries.isFetching}
            className="h-11 px-6 rounded-full bg-primary text-primary-foreground font-semibold disabled:opacity-60"
          >
            {queries.isFetching ? "Loading…" : "Load more titles"}
          </button>
        </div>
      )}
    </div>
  );
}
