import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Star, Trash2, Loader2, MessageSquare } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { toast } from "sonner";
import {
  getMovieReviews, getMyReview, upsertReview, deleteReview,
} from "@/lib/api/user.functions";

type Props = {
  tmdb_id: number;
  movie_slug: string;
  title: string;
  poster_path?: string | null;
};

export function ReviewsSection(p: Props) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [page] = useState(1);
  const [rating, setRating] = useState<number>(8);
  const [body, setBody] = useState("");

  const reviewsQ = useQuery({
    queryKey: ["reviews", p.tmdb_id, page],
    queryFn: () => getMovieReviews({ data: { tmdb_id: p.tmdb_id, page } }),
    staleTime: 30_000,
  });

  const myQ = useQuery({
    queryKey: ["my-review", p.tmdb_id],
    queryFn: () => getMyReview({ data: { tmdb_id: p.tmdb_id } }),
    enabled: !!user,
  });

  // Prefill when my existing review loads
  if (myQ.data && body === "" && rating === 8 && myQ.dataUpdatedAt) {
    if (myQ.data.rating) setRating(myQ.data.rating);
    if (myQ.data.body) setBody(myQ.data.body);
  }

  const saveMut = useMutation({
    mutationFn: () =>
      upsertReview({
        data: {
          tmdb_id: p.tmdb_id,
          movie_slug: p.movie_slug,
          title: p.title,
          poster_path: p.poster_path ?? null,
          rating,
          body: body.trim() || null,
        },
      }),
    onSuccess: () => {
      toast.success(myQ.data ? "Review updated" : "Review posted");
      qc.invalidateQueries({ queryKey: ["reviews", p.tmdb_id] });
      qc.invalidateQueries({ queryKey: ["my-review", p.tmdb_id] });
    },
    onError: (e: Error) => toast.error(e.message || "Could not save review"),
  });

  const delMut = useMutation({
    mutationFn: () => deleteReview({ data: { tmdb_id: p.tmdb_id } }),
    onSuccess: () => {
      toast.success("Review deleted");
      setBody(""); setRating(8);
      qc.invalidateQueries({ queryKey: ["reviews", p.tmdb_id] });
      qc.invalidateQueries({ queryKey: ["my-review", p.tmdb_id] });
    },
  });

  const summary = reviewsQ.data;

  return (
    <section className="mt-16 mb-12">
      <div className="flex items-end justify-between mb-6 gap-4">
        <div>
          <h2 className="text-2xl font-black flex items-center gap-2">
            <MessageSquare className="h-6 w-6 text-primary" /> Viewer Reviews
          </h2>
          {summary && (
            <p className="text-sm text-muted-foreground mt-1">
              {summary.count > 0 ? (
                <><span className="font-bold text-foreground">{summary.average}</span>/10 average across {summary.count} {summary.count === 1 ? "review" : "reviews"}</>
              ) : "Be the first to review this movie."}
            </p>
          )}
        </div>
      </div>

      {/* Write form */}
      <div className="rounded-2xl border border-border bg-card p-5 mb-8">
        {user ? (
          <>
            <div className="flex items-center gap-3 mb-3 flex-wrap">
              <span className="text-sm font-semibold">Your rating:</span>
              <div className="flex items-center gap-1">
                {Array.from({ length: 10 }).map((_, i) => {
                  const v = i + 1;
                  return (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setRating(v)}
                      className="p-0.5"
                      aria-label={`Rate ${v}`}
                    >
                      <Star className={`h-5 w-5 ${v <= rating ? "fill-[var(--gold)] text-[var(--gold)]" : "text-muted-foreground"}`} />
                    </button>
                  );
                })}
                <span className="ml-2 text-sm font-bold">{rating}/10</span>
              </div>
            </div>
            <Textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Share your thoughts on this movie (optional)..."
              rows={4}
              maxLength={4000}
              className="bg-background"
            />
            <div className="flex gap-2 mt-3">
              <Button onClick={() => saveMut.mutate()} disabled={saveMut.isPending}>
                {saveMut.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                {myQ.data ? "Update review" : "Post review"}
              </Button>
              {myQ.data && (
                <Button variant="outline" onClick={() => delMut.mutate()} disabled={delMut.isPending}>
                  <Trash2 className="h-4 w-4 mr-2" /> Delete
                </Button>
              )}
            </div>
          </>
        ) : (
          <div className="text-center py-4">
            <p className="text-muted-foreground mb-3">Sign in to rate and review this movie.</p>
            <Button asChild><Link to="/auth">Sign in</Link></Button>
          </div>
        )}
      </div>

      {/* List */}
      {reviewsQ.isLoading ? (
        <div className="py-10 text-center text-muted-foreground"><Loader2 className="h-5 w-5 animate-spin inline mr-2" /> Loading reviews…</div>
      ) : !summary?.reviews.length ? (
        <p className="text-muted-foreground text-sm">No reviews yet.</p>
      ) : (
        <ul className="space-y-4">
          {summary.reviews.map((r) => (
            <li key={r.id} className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-start gap-3">
                <Avatar className="h-10 w-10">
                  {r.avatar_url && <AvatarImage src={r.avatar_url} alt="" />}
                  <AvatarFallback className="bg-primary/20 text-primary font-bold">
                    {(r.display_name || "?").charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="font-semibold">{r.display_name}</div>
                    <div className="flex items-center gap-1 text-sm font-bold">
                      <Star className="h-4 w-4 fill-[var(--gold)] text-[var(--gold)]" />
                      {r.rating}/10
                    </div>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {new Date(r.created_at).toLocaleDateString("en-US", { dateStyle: "medium" })}
                  </div>
                  {r.body && <p className="mt-2 text-sm leading-relaxed whitespace-pre-wrap">{r.body}</p>}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
