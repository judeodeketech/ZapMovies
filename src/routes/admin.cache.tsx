import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { SiteLayout } from "@/components/SiteLayout";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { refreshCache, cacheStats } from "@/lib/api/tmdb-cache.functions";

export const Route = createFileRoute("/admin/cache")({
  head: () => ({
    meta: [
      { title: "Cache Admin · ZapMovies" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminCachePage,
});

function AdminCachePage() {
  const refresh = useServerFn(refreshCache);
  const stats = useServerFn(cacheStats);
  const [busy, setBusy] = useState<string | null>(null);
  const [counts, setCounts] = useState<{ movies: number; lists: number } | null>(null);

  async function load() {
    setBusy("stats");
    try { setCounts(await stats()); }
    finally { setBusy(null); }
  }

  async function clear(scope: "lists" | "search" | "movies" | "all") {
    setBusy(scope);
    try {
      const r = await refresh({ data: { scope } });
      toast.success(`Cleared ${r.cleared} ${scope} entries`);
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed");
    } finally { setBusy(null); }
  }

  return (
    <SiteLayout>
      <div className="container-page py-16 max-w-2xl">
        <h1 className="text-3xl font-black tracking-tight">Cache Admin</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Manage the Supabase-backed TMDB cache. Clearing forces the next visit to refresh from TMDB.
        </p>

        <div className="mt-8 rounded-xl border border-border bg-card p-6">
          <h2 className="text-lg font-bold mb-3">Stats</h2>
          {counts ? (
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><div className="text-2xl font-bold text-primary">{counts.movies}</div><div className="text-muted-foreground">Cached movies</div></div>
              <div><div className="text-2xl font-bold text-primary">{counts.lists}</div><div className="text-muted-foreground">Cached lists/searches</div></div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Click "Load stats" to fetch counts.</p>
          )}
          <Button className="mt-4" variant="secondary" onClick={load} disabled={busy === "stats"}>
            {busy === "stats" ? "Loading…" : "Load stats"}
          </Button>
        </div>

        <div className="mt-6 rounded-xl border border-border bg-card p-6 space-y-3">
          <h2 className="text-lg font-bold">Refresh cache</h2>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => clear("lists")} disabled={!!busy}>Clear lists</Button>
            <Button variant="outline" onClick={() => clear("search")} disabled={!!busy}>Clear search</Button>
            <Button variant="outline" onClick={() => clear("movies")} disabled={!!busy}>Clear movies</Button>
            <Button onClick={() => clear("all")} disabled={!!busy}>Clear all</Button>
          </div>
        </div>
      </div>
    </SiteLayout>
  );
}
