import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { User as UserIcon, Star, Bookmark, Eye, Loader2 } from "lucide-react";
import { SiteLayout } from "@/components/SiteLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { toast } from "sonner";
import {
  getMyProfile, updateMyProfile, getMyReviewsList,
  getWatchlist, getRecentlyViewed,
} from "@/lib/api/user.functions";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({
    meta: [
      { title: "My Profile | ZapMovies" },
      { name: "robots", content: "noindex, follow" },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const qc = useQueryClient();
  const profile = useQuery({ queryKey: ["my-profile"], queryFn: () => getMyProfile() });
  const reviews = useQuery({ queryKey: ["my-reviews"], queryFn: () => getMyReviewsList() });
  const watchlist = useQuery({ queryKey: ["watchlist", "list"], queryFn: () => getWatchlist() });
  const recent = useQuery({ queryKey: ["recently-viewed"], queryFn: () => getRecentlyViewed() });

  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState("");

  useEffect(() => {
    if (profile.data) {
      setName(profile.data.display_name ?? "");
      setAvatar(profile.data.avatar_url ?? "");
    }
  }, [profile.data]);

  const save = useMutation({
    mutationFn: () => updateMyProfile({ data: { display_name: name.trim(), avatar_url: avatar.trim() || null } }),
    onSuccess: () => { toast.success("Profile updated"); qc.invalidateQueries({ queryKey: ["my-profile"] }); },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <SiteLayout>
      <div className="container-page py-10">
        <header className="mb-8 flex items-center gap-4">
          <Avatar className="h-16 w-16">
            {avatar && <AvatarImage src={avatar} alt="" />}
            <AvatarFallback className="bg-primary/20 text-primary font-bold text-xl">
              {(name || "?").charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-3xl md:text-4xl font-black">{name || "Your profile"}</h1>
            <p className="text-sm text-muted-foreground">{profile.data?.email}</p>
          </div>
        </header>

        <Tabs defaultValue="reviews">
          <TabsList className="flex-wrap h-auto">
            <TabsTrigger value="reviews"><Star className="h-4 w-4 mr-1" /> Reviews</TabsTrigger>
            <TabsTrigger value="watchlist"><Bookmark className="h-4 w-4 mr-1" /> Watchlist</TabsTrigger>
            <TabsTrigger value="recent"><Eye className="h-4 w-4 mr-1" /> Recently viewed</TabsTrigger>
            <TabsTrigger value="settings"><UserIcon className="h-4 w-4 mr-1" /> Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="reviews" className="mt-6">
            {reviews.isLoading ? <Spinner /> : !reviews.data?.length ? (
              <Empty msg="You haven't reviewed any movies yet." />
            ) : (
              <ul className="space-y-3">
                {reviews.data.map((r) => (
                  <li key={r.id} className="rounded-xl border border-border bg-card p-4 flex items-center gap-4">
                    <div className="flex items-center gap-1 font-bold">
                      <Star className="h-4 w-4 fill-[var(--gold)] text-[var(--gold)]" />{r.rating}/10
                    </div>
                    <div className="flex-1 min-w-0">
                      <Link to="/movie/$slug" params={{ slug: r.movie_slug }} className="font-semibold hover:text-primary truncate block">{r.movie_title}</Link>
                      {r.body && <p className="text-sm text-muted-foreground line-clamp-2">{r.body}</p>}
                    </div>
                    <div className="text-xs text-muted-foreground shrink-0">{new Date(r.created_at).toLocaleDateString()}</div>
                  </li>
                ))}
              </ul>
            )}
          </TabsContent>

          <TabsContent value="watchlist" className="mt-6">
            {watchlist.isLoading ? <Spinner /> : !watchlist.data?.length ? (
              <Empty msg="Your watchlist is empty." action={<Button asChild><Link to="/movies">Browse movies</Link></Button>} />
            ) : <MovieGrid items={watchlist.data} />}
          </TabsContent>

          <TabsContent value="recent" className="mt-6">
            {recent.isLoading ? <Spinner /> : !recent.data?.length ? (
              <Empty msg="No movies viewed yet." />
            ) : <MovieGrid items={recent.data} />}
          </TabsContent>

          <TabsContent value="settings" className="mt-6 max-w-md">
            <div className="space-y-4">
              <div>
                <label className="text-sm font-semibold">Display name</label>
                <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} className="mt-1" />
              </div>
              <div>
                <label className="text-sm font-semibold">Avatar URL</label>
                <Input value={avatar} onChange={(e) => setAvatar(e.target.value)} placeholder="https://..." maxLength={500} className="mt-1" />
              </div>
              <Button onClick={() => save.mutate()} disabled={save.isPending || !name.trim()}>
                {save.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />} Save changes
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </SiteLayout>
  );
}

function Spinner() { return <div className="py-10 text-center"><Loader2 className="h-5 w-5 animate-spin inline" /></div>; }
function Empty({ msg, action }: { msg: string; action?: React.ReactNode }) {
  return <div className="py-16 text-center border border-border rounded-2xl bg-card"><p className="text-muted-foreground mb-4">{msg}</p>{action}</div>;
}
function MovieGrid({ items }: { items: Array<{ id: string; tmdb_id: number; movie_slug: string; title: string; poster_path: string | null; release_date: string | null; rating: number | null }> }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
      {items.map((m) => (
        <Link key={m.id} to="/movie/$slug" params={{ slug: m.movie_slug }} className="group rounded-xl overflow-hidden bg-card border border-border">
          <div className="aspect-[2/3] bg-muted relative overflow-hidden">
            {m.poster_path && (
              <img src={m.poster_path.startsWith("http") ? m.poster_path : `https://zapmovies.lovable.app/api/public/img/w500${m.poster_path}`} alt={m.title} loading="lazy" className="h-full w-full object-cover group-hover:scale-105 transition-transform" />
            )}
          </div>
          <div className="p-3">
            <h3 className="text-sm font-bold truncate">{m.title}</h3>
            <div className="text-xs text-muted-foreground">{m.release_date ? new Date(m.release_date).getFullYear() : ""}</div>
          </div>
        </Link>
      ))}
    </div>
  );
}
