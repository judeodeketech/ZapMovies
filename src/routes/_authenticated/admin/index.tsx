import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { listAdminPosts, getBlogAnalytics } from "@/lib/api/blog.functions";
import { FileText, Eye, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/admin/")({
  component: Dashboard,
});

function Dashboard() {
  const list = useServerFn(listAdminPosts);
  const analytics = useServerFn(getBlogAnalytics);
  const { data: posts } = useQuery({ queryKey: ["admin", "posts", "all"], queryFn: () => list({ data: { status: "all" } }) });
  const { data: an } = useQuery({ queryKey: ["admin", "analytics"], queryFn: () => analytics() });

  const totalPosts = posts?.length ?? 0;
  const published = posts?.filter((p) => p.status === "published").length ?? 0;
  const drafts = posts?.filter((p) => p.status === "draft").length ?? 0;

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-black">Dashboard</h1>
        <Button asChild><Link to="/admin/posts/new"><Plus className="h-4 w-4" /> New post</Link></Button>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        <Stat label="Total posts" value={totalPosts} icon={<FileText className="h-5 w-5" />} />
        <Stat label="Published" value={published} />
        <Stat label="Drafts" value={drafts} />
        <Stat label="Total views" value={an?.totalViews ?? 0} icon={<Eye className="h-5 w-5" />} />
      </div>
      <h2 className="text-xl font-bold mb-4">Top posts</h2>
      <div className="space-y-2">
        {an?.topPosts?.map((p) => (
          <div key={p.id} className="flex items-center justify-between border border-border rounded-lg p-3">
            <span className="font-medium truncate">{p.title}</span>
            <span className="text-sm text-muted-foreground">{p.views_count} views</span>
          </div>
        ))}
        {!an?.topPosts?.length && <div className="text-muted-foreground text-sm">No posts yet.</div>}
      </div>
    </div>
  );
}

function Stat({ label, value, icon }: { label: string; value: number; icon?: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="flex items-center justify-between text-muted-foreground text-xs">{label}{icon}</div>
      <div className="text-3xl font-black mt-2">{value}</div>
    </div>
  );
}
