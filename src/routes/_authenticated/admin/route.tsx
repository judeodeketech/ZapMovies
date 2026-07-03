import { createFileRoute, Outlet, Link, redirect, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { getIsAdmin } from "@/lib/api/admin.functions";
import { SiteLayout } from "@/components/SiteLayout";
import { LayoutDashboard, FileText, Tag, Folder, BarChart3 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin")({
  ssr: false,
  beforeLoad: async () => {
    const res = await getIsAdmin();
    if (!res.isAdmin) throw redirect({ to: "/" });
    return { isAdmin: true };
  },
  head: () => ({ meta: [{ title: "Admin · ZapMovies" }, { name: "robots", content: "noindex, nofollow" }] }),
  component: AdminLayout,
  errorComponent: ({ error }) => (
    <SiteLayout><div className="container-page py-24 text-center">
      <h1 className="text-3xl font-black">Admin error</h1>
      <p className="text-muted-foreground mt-2">{error.message}</p>
    </div></SiteLayout>
  ),
});

function AdminLayout() {
  const router = useRouter();
  const path = router.state.location.pathname;
  const linkCls = (active: boolean) =>
    `flex items-center gap-2 px-3 py-2 rounded-lg text-sm ${active ? "bg-primary/15 text-primary font-semibold" : "text-muted-foreground hover:bg-accent"}`;
  return (
    <SiteLayout>
      <div className="container-page pt-10 grid md:grid-cols-[240px_minmax(0,1fr)] gap-8">
        <aside className="space-y-1">
          <div className="text-xs uppercase tracking-wider text-muted-foreground px-3 mb-2">Admin</div>
          <Link to="/admin" className={linkCls(path === "/admin")}><LayoutDashboard className="h-4 w-4" /> Dashboard</Link>
          <Link to="/admin/posts" className={linkCls(path.startsWith("/admin/posts"))}><FileText className="h-4 w-4" /> Blog posts</Link>
          <Link to="/admin/categories" className={linkCls(path === "/admin/categories")}><Folder className="h-4 w-4" /> Categories</Link>
          <Link to="/admin/tags" className={linkCls(path === "/admin/tags")}><Tag className="h-4 w-4" /> Tags</Link>
          <Link to="/admin/analytics" className={linkCls(path === "/admin/analytics")}><BarChart3 className="h-4 w-4" /> Analytics</Link>
        </aside>
        <main className="min-w-0 pb-16"><Outlet /></main>
      </div>
    </SiteLayout>
  );
}
