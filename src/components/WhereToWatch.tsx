import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getWatchProviders, type ProviderOffer } from "@/lib/api/streaming.functions";
import { streamingPlatforms, WATCH_REGIONS } from "@/lib/streaming-platforms";

const REGION_KEY = "zm_watch_region";

function OfferRow({ label, offers }: { label: string; offers: ProviderOffer[] }) {
  if (offers.length === 0) return null;
  return (
    <div className="mb-4 last:mb-0">
      <div className="text-xs uppercase tracking-widest text-muted-foreground mb-2">{label}</div>
      <div className="flex flex-wrap gap-2">
        {offers.map((o) => {
          const platform = streamingPlatforms.find((p) => p.providerId === o.providerId && p.active);
          const inner = (
            <>
              {o.logo ? (
                <img src={o.logo} alt={`${o.name} logo`} className="h-7 w-7 rounded object-cover" loading="lazy" />
              ) : null}
              <span className="text-sm font-medium">{o.name}</span>
            </>
          );
          const cls =
            "flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 hover:border-primary/50 transition-colors";
          return platform ? (
            <Link key={`${label}-${o.providerId}`} to="/streaming/$platform" params={{ platform: platform.slug }} className={cls}>
              {inner}
            </Link>
          ) : (
            <div key={`${label}-${o.providerId}`} className={cls}>{inner}</div>
          );
        })}
      </div>
    </div>
  );
}

export function WhereToWatch({ tmdbId, title }: { tmdbId: number; title: string }) {
  const [region, setRegion] = useState("US");
  const fn = useServerFn(getWatchProviders);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(REGION_KEY);
      if (saved && WATCH_REGIONS.some((r) => r.code === saved)) setRegion(saved);
    } catch { /* ignore */ }
  }, []);

  const { data } = useQuery({
    queryKey: ["watch-providers", tmdbId, region],
    queryFn: () => fn({ data: { tmdbId, region } }),
    staleTime: 60 * 60 * 1000,
  });

  const has = !!data && (data.flatrate.length || data.rent.length || data.buy.length);

  return (
    <section className="mt-14">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <h2 className="text-2xl font-black">Where to Watch {title}</h2>
        <select
          value={region}
          onChange={(e) => {
            setRegion(e.target.value);
            try { localStorage.setItem(REGION_KEY, e.target.value); } catch { /* ignore */ }
          }}
          aria-label="Streaming region"
          className="h-9 rounded-lg border border-border bg-card px-3 text-sm"
        >
          {WATCH_REGIONS.map((r) => (
            <option key={r.code} value={r.code}>{r.name}</option>
          ))}
        </select>
      </div>

      <div className="rounded-xl border border-border bg-card/60 p-5">
        {has ? (
          <>
            <OfferRow label="Stream" offers={data!.flatrate} />
            <OfferRow label="Rent" offers={data!.rent} />
            <OfferRow label="Buy" offers={data!.buy} />
            <p className="mt-4 text-xs text-muted-foreground">
              Streaming availability for {region} provided by JustWatch via TMDB.{" "}
              <Link to="/streaming" className="text-primary hover:underline">Browse all streaming services</Link>.
            </p>
          </>
        ) : (
          <p className="text-sm text-muted-foreground">
            No streaming options listed for this region yet.{" "}
            <Link to="/streaming" className="text-primary hover:underline">Explore what's streaming now</Link>.
          </p>
        )}
      </div>
    </section>
  );
}
