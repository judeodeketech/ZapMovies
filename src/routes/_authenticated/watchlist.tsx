import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { Bookmark, Trash2, Star, Loader2 } from "lucide-react";
import { SiteLayout } from "@/components/SiteLayout";
import { Button } from "@/components/ui/button";
import { getWatchlist, removeFromWatchlist } from "@/lib/api/user.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/watchlist")({
  head: () => ({
    meta: [
      { title: "My Watchlist | ZapMovies" },
      { name: "description", content: "Movies you've saved to watch later on ZapMovies." },
      { name: "robots", content: "noindex, follow" },
    ],
  }),
  component: WatchlistPage,
});

function WatchlistPage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["watchlist", "list"],
    queryFn: () => getWatchlist(),
  });

  const remove = useMutation({
    mutationFn: (id: number) => removeFromWatchlist({ data: { tmdb_id: id } }),
    onSuccess: () => {
      toast.success("Removed from watchlist");
      qc.invalidateQueries({ queryKey: ["watchlist"] });
    },
  });

  return (
    <SiteLayout>
      <div className="container-page py-10">
        <header className="mb-8 flex items-center gap-3">
          <Bookmark className="h-7 w-7 text-primary" />
          <h1 className="text-3xl md:text-4xl font-black tracking-tight">My Watchlist</h1>
        </header>

        {isLoading ? (
          <div className="py-20 text-center"><Loader2 className="h-6 w-6 animate-spin inline" /></div>
        ) : !data?.length ? (
          <div className="py-20 text-center border border-border rounded-2xl bg-card">
            <p className="text-muted-foreground mb-4">Your watchlist is empty.</p>
            <Button asChild><Link to="/movies">Browse movies</Link></Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {data.map((m) => (
              <div key={m.id} className="group relative rounded-xl overflow-hidden bg-card border border-border">
                <Link to="/movie/$slug" params={{ slug: m.movie_slug }}>
                  <div className="aspect-[2/3] bg-muted relative overflow-hidden">
                    {m.poster_path && (
                      <img src={m.poster_path.startsWith("http") ? m.poster_path : `https://zapmovies.lovable.app/api/public/img/w500${m.poster_path}`} alt={m.title} loading="lazy" className="h-full w-full object-cover group-hover:scale-105 transition-transform" />
                    )}
                    {m.rating != null && (
                      <div className="absolute top-2 left-2 flex items-center gap-1 rounded-md bg-black/60 backdrop-blur px-2 py-1 text-xs font-semibold">
                        <Star className="h-3 w-3 fill-[var(--gold)] text-[var(--gold)]" />
                        {Number(m.rating).toFixed(1)}
                      </div>
                    )}
                  </div>
                  <div className="p-3">
                    <h3 className="text-sm font-bold truncate">{m.title}</h3>
                    <div className="text-xs text-muted-foreground">{m.release_date ? new Date(m.release_date).getFullYear() : ""}</div>
                  </div>
                </Link>
                <button
                  onClick={() => remove.mutate(m.tmdb_id)}
                  className="absolute top-2 right-2 h-8 w-8 grid place-items-center rounded-full bg-black/60 backdrop-blur opacity-0 group-hover:opacity-100 transition hover:bg-destructive"
                  aria-label="Remove"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </SiteLayout>
  );
}
