import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getBlogAnalytics } from "@/lib/api/blog.functions";

export const Route = createFileRoute("/_authenticated/admin/analytics")({ component: Analytics });

function Analytics() {
  const fn = useServerFn(getBlogAnalytics);
  const { data } = useQuery({ queryKey: ["admin","analytics"], queryFn: () => fn() });
  return (
    <div>
      <h1 className="text-3xl font-black mb-6">Analytics</h1>
      <div className="rounded-xl border border-border bg-card p-6 mb-6">
        <div className="text-sm text-muted-foreground">Total views</div>
        <div className="text-4xl font-black">{data?.totalViews ?? 0}</div>
      </div>
      <h2 className="text-xl font-bold mb-4">Top posts</h2>
      <div className="space-y-2">
        {data?.topPosts?.map((p) => (
          <div key={p.id} className="flex items-center justify-between border border-border rounded-lg p-3 bg-card">
            <span className="font-medium truncate">{p.title}</span>
            <span className="text-sm text-muted-foreground">{p.views_count} views</span>
          </div>
        ))}
      </div>
    </div>
  );
}
