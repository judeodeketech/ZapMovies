import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Star } from "lucide-react";
import { AdBanner } from "@/components/AdBanner";
import { getStreamingSeries, type SeriesItem } from "@/lib/api/streaming.functions";

type Kind = "popular" | "new" | "top_rated";

const KINDS: { id: Kind; label: string }[] = [
  { id: "popular", label: "Popular" },
  { id: "new", label: "New episodes" },
  { id: "top_rated", label: "Top rated" },
];

function SeriesCard({ s }: { s: SeriesItem }) {
  return (
    <article className="group overflow-hidden rounded-xl bg-card card-hover">
      <div className="relative aspect-[2/3] overflow-hidden bg-muted">
        {s.poster ? (
          <img
            src={s.poster}
            alt={`${s.name}${s.year ? ` (${s.year})` : ""} TV series poster`}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        ) : (
          <div className="h-full w-full grid place-items-center text-xs text-muted-foreground">No image</div>
        )}
        <div className="absolute top-2 left-2 flex items-center gap-1 rounded-md bg-black/60 backdrop-blur px-2 py-1 text-xs font-semibold">
          <Star className="h-3 w-3 fill-[var(--gold)] text-[var(--gold)]" />
          {s.rating ? s.rating.toFixed(1) : "—"}
        </div>
      </div>
      <div className="p-3">
        <h3 className="text-sm font-semibold leading-tight line-clamp-2">{s.name}</h3>
        <p className="mt-1 text-xs text-muted-foreground">{s.year || "TBA"}</p>
      </div>
    </article>
  );
}

export function SeriesGrid({ genreId }: { genreId?: number }) {
  const fn = useServerFn(getStreamingSeries);
  const [kind, setKind] = useState<Kind>("popular");
  const [pages, setPages] = useState(1);

  const { data, isFetching } = useQuery({
    queryKey: ["series", genreId ?? 0, kind, pages],
    queryFn: async () => {
      const results = await Promise.all(
        Array.from({ length: pages }, (_, i) => fn({ data: { kind, genreId, page: i + 1 } }))
      );
      const seen = new Set<number>();
      const items: SeriesItem[] = [];
      for (const r of results) for (const s of r.items) {
        if (!seen.has(s.id)) { seen.add(s.id); items.push(s); }
      }
      return { items, totalPages: results[results.length - 1]?.totalPages ?? 1 };
    },
    placeholderData: (prev) => prev,
    staleTime: 30 * 60 * 1000,
  });

  const items = data?.items ?? [];

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-6">
        {KINDS.map((k) => (
          <button
            key={k.id}
            onClick={() => { setKind(k.id); setPages(1); }}
            className={`h-9 px-4 rounded-full border text-sm transition-colors ${
              kind === k.id
                ? "bg-primary text-primary-foreground border-primary"
                : "border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            {k.label}
          </button>
        ))}
      </div>

      {items.length === 0 && !isFetching ? (
        <p className="text-muted-foreground">No series available right now. Try another category.</p>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {items.slice(0, 20).map((s) => <SeriesCard key={s.id} s={s} />)}
          </div>
          {items.length > 20 && (
            <>
              <AdBanner />
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                {items.slice(20).map((s) => <SeriesCard key={s.id} s={s} />)}
              </div>
            </>
          )}
        </>
      )}

      {pages < (data?.totalPages ?? 1) && (
        <div className="mt-10 flex justify-center">
          <button
            onClick={() => setPages((p) => p + 1)}
            disabled={isFetching}
            className="h-11 px-6 rounded-full bg-primary text-primary-foreground font-semibold disabled:opacity-60"
          >
            {isFetching ? "Loading…" : "Load more series"}
          </button>
        </div>
      )}
    </div>
  );
}
