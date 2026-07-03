import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { listAdminPosts, deleteBlogPost } from "@/lib/api/blog.functions";
import { Button } from "@/components/ui/button";
import { Plus, Trash2, Pencil, ExternalLink } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/posts/")({
  component: PostsList,
});

function PostsList() {
  const list = useServerFn(listAdminPosts);
  const del = useServerFn(deleteBlogPost);
  const qc = useQueryClient();
  const [status, setStatus] = useState<"all" | "draft" | "scheduled" | "published">("all");
  const { data: posts = [] } = useQuery({
    queryKey: ["admin", "posts", status],
    queryFn: () => list({ data: { status } }),
  });

  async function remove(id: string) {
    if (!confirm("Delete this post?")) return;
    try { await del({ data: { id } }); toast.success("Deleted"); qc.invalidateQueries({ queryKey: ["admin", "posts"] }); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Failed"); }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-black">Blog posts</h1>
        <Button asChild><Link to="/admin/posts/new"><Plus className="h-4 w-4" /> New post</Link></Button>
      </div>
      <div className="flex gap-2 mb-4">
        {(["all","draft","scheduled","published"] as const).map((s) => (
          <button key={s} onClick={() => setStatus(s)} className={`px-3 py-1 rounded-full text-sm ${status === s ? "bg-primary text-primary-foreground" : "bg-card border border-border"}`}>{s}</button>
        ))}
      </div>
      <div className="space-y-2">
        {posts.map((p) => (
          <div key={p.id} className="flex items-center gap-3 border border-border rounded-lg p-3 bg-card">
            <div className="flex-1 min-w-0">
              <div className="font-semibold truncate">{p.title}</div>
              <div className="text-xs text-muted-foreground">/{p.slug} · {p.status} · {p.views_count} views</div>
            </div>
            {p.status === "published" && (
              <a href={`/blog/${p.slug}`} target="_blank" rel="noopener" className="text-muted-foreground hover:text-primary"><ExternalLink className="h-4 w-4" /></a>
            )}
            <Link to="/admin/posts/$id" params={{ id: p.id }} className="text-muted-foreground hover:text-primary"><Pencil className="h-4 w-4" /></Link>
            <button onClick={() => remove(p.id)} className="text-muted-foreground hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
          </div>
        ))}
        {!posts.length && <div className="text-muted-foreground text-sm p-8 text-center border border-dashed border-border rounded-lg">No posts yet — <Link to="/admin/posts/new" className="text-primary underline">write your first article</Link>.</div>}
      </div>
    </div>
  );
}
