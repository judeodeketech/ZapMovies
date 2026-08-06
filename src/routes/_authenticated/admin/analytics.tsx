import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { getBlogAnalytics } from "@/lib/api/blog.functions";

export const Route = createFileRoute("/_authenticated/admin/analytics")({ component: Analytics });

const RANGES = [
  { id: "now", label: "Now (30 min)" },
  { id: "24h", label: "Past 24 hours" },
  { id: "7d", label: "Past 7 days" },
  { id: "30d", label: "Past 30 days" },
  { id: "90d", label: "Past 90 days" },
  { id: "365d", label: "Past year" },
  { id: "all", label: "All time" },
] as const;

type RangeId = (typeof RANGES)[number]["id"];

function Analytics() {
  const fn = useServerFn(getBlogAnalytics);
  const [range, setRange] = useState<RangeId>("24h");

  const { data, isFetching, dataUpdatedAt } = useQuery({
    queryKey: ["admin", "analytics", range],
    queryFn: () => fn({ data: { range } }),
    // Live-refresh: fast for "now", steady for the wider windows.
    refetchInterval: range === "now" ? 15_000 : 60_000,
    refetchOnWindowFocus: true,
    placeholderData: (prev) => prev,
  });

  const peak = Math.max(1, ...(data?.series ?? []).map((s) => s.count));

  return (
    <div>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 mb-6 sm:flex sm:justify-between">
        <h1 className="truncate text-2xl sm:text-3xl font-black">Analytics</h1>
        <div className="flex items-center gap-2">
          <span className={`h-2 w-2 rounded-full ${isFetching ? "bg-primary animate-pulse" : "bg-emerald-500"}`} aria-hidden />
          <span className="text-xs text-muted-foreground whitespace-nowrap">
            {dataUpdatedAt ? `Updated ${new Date(dataUpdatedAt).toLocaleTimeString()}` : "Loading…"}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {RANGES.map((r) => (
          <button
            key={r.id}
            onClick={() => setRange(r.id)}
            className={`h-9 px-4 rounded-full border text-sm transition-colors ${
              range === r.id
                ? "bg-primary text-primary-foreground border-primary"
                : "border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        <Stat label={`Views · ${RANGES.find((r) => r.id === range)?.label}`} value={data?.totalViews ?? 0} />
        <Stat label="All-time views" value={data?.allTimeViews ?? 0} />
        <Stat label="Published posts" value={data?.publishedCount ?? 0} />
        <Stat label="Drafts & scheduled" value={data?.draftCount ?? 0} />
      </div>

      {(data?.series?.length ?? 0) > 0 && (
        <div className="rounded-xl border border-border bg-card p-6 mb-8">
          <div className="text-sm font-semibold mb-4">Views over time</div>
          <div className="flex items-end gap-1 h-32">
            {data!.series.map((s) => (
              <div
                key={s.bucket}
                title={`${s.bucket}: ${s.count} views`}
                className="flex-1 min-w-[3px] rounded-t bg-primary/70 hover:bg-primary transition-colors"
                style={{ height: `${Math.max(4, (s.count / peak) * 100)}%` }}
              />
            ))}
          </div>
        </div>
      )}

      <h2 className="text-xl font-bold mb-4">Top posts</h2>
      <div className="space-y-2">
        {data?.topPosts?.map((p) => (
          <div key={p.id} className="flex items-center justify-between gap-4 border border-border rounded-lg p-3 bg-card">
            <span className="font-medium truncate min-w-0">{p.title}</span>
            <span className="text-sm text-muted-foreground shrink-0">{p.rangeViews} views</span>
          </div>
        ))}
        {data && data.topPosts.length === 0 && (
          <p className="text-sm text-muted-foreground">No views recorded in this window yet.</p>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="text-3xl font-black mt-1">{value.toLocaleString()}</div>
    </div>
  );
}
