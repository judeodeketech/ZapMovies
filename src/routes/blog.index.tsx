import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { SiteLayout } from "@/components/SiteLayout";
import { listPublishedPosts, listCategories, type BlogPostSummary, type BlogCategory } from "@/lib/api/blog.functions";

const SITE = "https://zapmovies.lovable.app";

export const Route = createFileRoute("/blog/")({
  loader: async () => {
    const [list, categories] = await Promise.all([
      listPublishedPosts({ data: { page: 1, pageSize: 48 } }).catch(() => ({ posts: [], total: 0 })),
      listCategories().catch(() => [] as BlogCategory[]),
    ]);
    return { posts: list.posts as BlogPostSummary[], categories };
  },
  head: ({ loaderData }) => {
    const cover = loaderData?.posts?.find((p) => p.featured_image_url)?.featured_image_url;
    const absoluteCover = cover
      ? cover.startsWith("http")
        ? cover
        : `${SITE}${cover.startsWith("/") ? "" : "/"}${cover}`
      : undefined;
    return {
    meta: [
      { title: "Movie News, Reviews & Trailer Blog | ZapMovies" },
      { name: "description", content: "Movie reviews, box-office reports, trailer announcements and entertainment news from the ZapMovies editorial team." },
      { property: "og:title", content: "ZapMovies Blog — Movie News & Reviews" },
      { property: "og:description", content: "Movie reviews, box-office reports and entertainment news." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: `${SITE}/blog` },
      ...(absoluteCover ? [{ property: "og:image", content: absoluteCover }, { name: "twitter:image", content: absoluteCover }] : []),
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "ZapMovies Blog — Movie News & Reviews" },
      { name: "twitter:description", content: "Movie reviews, box-office reports and entertainment news." },
    ],

    links: [{ rel: "canonical", href: `${SITE}/blog` }, { rel: "alternate", type: "application/rss+xml", title: "ZapMovies Blog RSS", href: `${SITE}/rss.xml` }],
    scripts: [{
      type: "application/ld+json",
      children: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "Blog",
        name: "ZapMovies Blog",
        url: `${SITE}/blog`,
        description: "Movie reviews, box-office reports and entertainment news.",
      }),
    }],
    };
  },

  component: Blog,
  errorComponent: () => (
    <SiteLayout>
      <div className="container-page py-32 text-center">
        <h1 className="text-3xl font-black">Blog unavailable</h1>
        <p className="text-muted-foreground mt-2">Please try again in a moment.</p>
      </div>
    </SiteLayout>
  ),
});

function Blog() {
  const { posts, categories } = Route.useLoaderData() as { posts: BlogPostSummary[]; categories: BlogCategory[] };
  const [q, setQ] = useState("");

  const [cat, setCat] = useState<string>("");

  const filtered = useMemo(() => {
    const needle = q.toLowerCase();
    return posts.filter((p) => {
      if (cat && p.category?.slug !== cat) return false;
      if (!needle) return true;
      return p.title.toLowerCase().includes(needle) || (p.excerpt ?? "").toLowerCase().includes(needle);
    });
  }, [posts, q, cat]);

  const [featured, ...rest] = filtered;
  const fmt = (d: string | null) => (d ? new Date(d).toLocaleDateString("en-US", { dateStyle: "medium" }) : "");

  return (
    <SiteLayout>
      <div className="container-page pt-10">
        <header className="mb-10 max-w-2xl">
          <h1 className="text-4xl md:text-5xl font-black tracking-tight">The <span className="text-primary">Blog</span></h1>
          <p className="text-muted-foreground mt-3">Reviews, box-office insights, trailer drops and entertainment news.</p>
          <div className="relative mt-6 max-w-md">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search articles..."
              aria-label="Search articles"
              className="w-full h-11 rounded-full bg-card border border-border pl-11 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          </div>
        </header>

        {categories.length > 0 && (
          <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-4 mb-8">
            <button onClick={() => setCat("")} className={`shrink-0 px-4 h-9 rounded-full text-sm border ${!cat ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:text-foreground"}`}>All</button>
            {categories.map((c) => (
              <button key={c.id} onClick={() => setCat(c.slug)} className={`shrink-0 px-4 h-9 rounded-full text-sm border ${cat === c.slug ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:text-foreground"}`}>
                {c.name}
              </button>
            ))}
          </div>
        )}

        {filtered.length === 0 && (
          <div className="py-24 text-center text-muted-foreground">No articles published yet.</div>
        )}

        {featured && (
          <Link to="/blog/$slug" params={{ slug: featured.slug }} className="group grid md:grid-cols-2 gap-8 rounded-2xl overflow-hidden bg-card border border-border mb-12 card-hover">
            <div className="aspect-[16/10] md:aspect-auto overflow-hidden bg-muted">
              {featured.featured_image_url && (
                <img src={featured.featured_image_url} alt={featured.featured_image_alt || featured.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
              )}
            </div>
            <div className="p-6 md:p-10 flex flex-col justify-center">
              <div className="text-xs font-semibold text-primary uppercase tracking-wider">Featured{featured.category ? ` · ${featured.category.name}` : ""}</div>
              <h2 className="mt-3 text-2xl md:text-3xl font-black group-hover:text-primary transition-colors">{featured.title}</h2>
              {featured.excerpt && <p className="mt-3 text-muted-foreground">{featured.excerpt}</p>}
              <div className="mt-5 text-sm text-muted-foreground">{fmt(featured.published_at)} · {featured.reading_time_minutes} min read</div>
            </div>
          </Link>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {rest.map((a) => (
            <Link to="/blog/$slug" params={{ slug: a.slug }} key={a.slug} className="group block rounded-xl overflow-hidden bg-card border border-border card-hover">
              <div className="aspect-[16/10] overflow-hidden bg-muted">
                {a.featured_image_url && (
                  <img src={a.featured_image_url} alt={a.featured_image_alt || a.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                )}
              </div>
              <div className="p-5">
                {a.category && <div className="text-xs font-semibold text-primary uppercase tracking-wider">{a.category.name}</div>}
                <h3 className="font-bold text-lg mt-2 line-clamp-2 group-hover:text-primary transition-colors">{a.title}</h3>
                {a.excerpt && <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{a.excerpt}</p>}
                <div className="text-xs text-muted-foreground mt-3">{fmt(a.published_at)} · {a.reading_time_minutes} min read</div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </SiteLayout>
  );
}
