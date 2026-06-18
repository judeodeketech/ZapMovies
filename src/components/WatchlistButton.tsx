import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bookmark, BookmarkCheck, Loader2 } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useAuth } from "@/hooks/use-auth";
import {
  addToWatchlist, removeFromWatchlist, isInWatchlist,
} from "@/lib/api/user.functions";

type Movie = {
  tmdb_id: number;
  movie_slug: string;
  title: string;
  poster_path?: string | null;
  release_date?: string | null;
  rating?: number | null;
};

export function WatchlistButton({ movie, className, size = "default" }: { movie: Movie; className?: string; size?: "sm" | "default" | "lg" }) {
  const { user } = useAuth();
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["watchlist", "is", movie.tmdb_id],
    queryFn: () => isInWatchlist({ data: { tmdb_id: movie.tmdb_id } }),
    enabled: !!user,
    staleTime: 30_000,
  });

  const addMut = useMutation({
    mutationFn: () => addToWatchlist({ data: movie }),
    onSuccess: () => {
      toast.success("Added to your watchlist");
      qc.invalidateQueries({ queryKey: ["watchlist"] });
    },
    onError: (e: Error) => toast.error(e.message || "Could not add"),
  });
  const removeMut = useMutation({
    mutationFn: () => removeFromWatchlist({ data: { tmdb_id: movie.tmdb_id } }),
    onSuccess: () => {
      toast.success("Removed from watchlist");
      qc.invalidateQueries({ queryKey: ["watchlist"] });
    },
    onError: (e: Error) => toast.error(e.message || "Could not remove"),
  });

  if (!user) {
    return (
      <Button asChild size={size} variant="outline" className={className}>
        <Link to="/auth"><Bookmark className="h-4 w-4 mr-2" /> Sign in to save</Link>
      </Button>
    );
  }

  const inList = data?.inList;
  const busy = addMut.isPending || removeMut.isPending || isLoading;

  return (
    <Button
      size={size}
      variant={inList ? "default" : "outline"}
      className={className}
      onClick={() => (inList ? removeMut.mutate() : addMut.mutate())}
      disabled={busy}
    >
      {busy ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> :
        inList ? <BookmarkCheck className="h-4 w-4 mr-2" /> : <Bookmark className="h-4 w-4 mr-2" />}
      {inList ? "In watchlist" : "Add to watchlist"}
    </Button>
  );
}
