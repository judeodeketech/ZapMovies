import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Twitter, Globe, ChevronRight } from "lucide-react";
import { SiteLayout } from "@/components/SiteLayout";
import { getAuthorBySlug, listPublishedPosts, type BlogPostSummary } from "@/lib/api/blog.functions";

const SITE = "https://zapmovies.lovable.app";

export const Route = createFileRoute("/author/$slug")({
  loader: async ({ params }) => {
    const author = await getAuthorBySlug({ data: { slug: params.slug } });
    if (!author) throw notFound();
    const { posts, total } = await listPublishedPosts({
      data: { author: params.slug, page: 1, pageSize: 24 },
    });
    return { author, posts, total };
  },
  head: ({ loaderData, params }) => {
    const a = loaderData?.author;
    if (!a) {
      return { meta: [{ title: "Author not found | ZapMovies" }, { name: "robots", content: "noindex" }] };
    }
    const title = `${a.display_name} — Author at ZapMovies`;
    const description =
      a.bio?.slice(0, 155) ||
      `Movie news, trailer breakdowns and features written by ${a.display_name} for ZapMovies.`;
    const canonical = `${SITE}/author/${params.slug}`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "profile" },
        { property: "og:url", content: canonical },
        ...(a.avatar_url ? [{ property: "og:image", content: a.avatar_url }, { name: "twitter:image", content: a.avatar_url }] : []),
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [{ rel: "canonical", href: canonical }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ProfilePage",
            mainEntity: {
              "@type": "Person",
              name: a.display_name,
              description: a.bio || undefined,
              image: a.avatar_url || undefined,
              url: canonical,
              sameAs: [a.twitter ? `https://twitter.com/${a.twitter.replace(/^@/, "")}` : null, a.website].filter(Boolean),
              worksFor: { "@type": "Organization", name: "ZapMovies", url: SITE },
            },
          }),
        },
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: SITE },
              { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE}/blog` },
              { "@type": "ListItem", position: 3, name: a.display_name, item: canonical },
            ],
          }),
        },
      ],
    };
  },
  component: AuthorPage,
  notFoundComponent: () => (
    <SiteLayout>
      <div className="container-page py-32 text-center">
        <h1 className="text-3xl font-black">Author not found</h1>
        <Link to="/blog" className="mt-6 inline-block text-primary hover:underline">Back to blog</Link>
      </div>
    </SiteLayout>
  ),
});

function AuthorPage() {
  const { author: a, posts, total } = Route.useLoaderData();

  return (
    <SiteLayout>
      <div className="container-page py-12 max-w-5xl">
        <nav className="flex items-center gap-1.5 text-sm text-muted-foreground mb-6" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-primary">Home</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link to="/blog" className="hover:text-primary">Blog</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-foreground">{a.display_name}</span>
        </nav>

        <header className="flex flex-col sm:flex-row items-start gap-6 rounded-2xl border border-border bg-card/40 p-6">
          <div className="h-24 w-24 shrink-0 overflow-hidden rounded-full bg-muted grid place-items-center">
            {a.avatar_url ? (
              <img src={a.avatar_url} alt={`${a.display_name} profile photo`} className="h-full w-full object-cover" />
            ) : (
              <span className="text-3xl font-black text-muted-foreground">{a.display_name.charAt(0)}</span>
            )}
          </div>
          <div>
            <h1 className="text-3xl md:text-4xl font-black tracking-tight">{a.display_name}</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {total} {total === 1 ? "article" : "articles"} published on ZapMovies
            </p>
            {a.bio && <p className="mt-4 text-foreground/85 leading-relaxed max-w-2xl">{a.bio}</p>}
            <div className="mt-4 flex flex-wrap gap-4 text-sm">
              {a.twitter && (
                <a href={`https://twitter.com/${a.twitter.replace(/^@/, "")}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-primary hover:underline">
                  <Twitter className="h-4 w-4" /> {a.twitter}
                </a>
              )}
              {a.website && (
                <a href={a.website} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-primary hover:underline">
                  <Globe className="h-4 w-4" /> Website
                </a>
              )}
            </div>
          </div>
        </header>

        <h2 className="mt-12 text-2xl font-black">Articles by {a.display_name}</h2>
        {posts.length === 0 ? (
          <p className="mt-4 text-muted-foreground">No published articles yet.</p>
        ) : (
          <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((p: BlogPostSummary) => (
              <Link key={p.slug} to="/blog/$slug" params={{ slug: p.slug }} className="group block rounded-xl overflow-hidden bg-card border border-border card-hover">
                <div className="aspect-[16/10] overflow-hidden bg-muted">
                  {p.featured_image_url && (
                    <img src={p.featured_image_url} alt={p.featured_image_alt || p.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                  )}
                </div>
                <div className="p-5">
                  {p.category && <div className="text-[11px] font-semibold uppercase tracking-wider text-primary">{p.category.name}</div>}
                  <h3 className="font-bold mt-2 line-clamp-2 group-hover:text-primary">{p.title}</h3>
                  {p.excerpt && <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{p.excerpt}</p>}
                  <p className="mt-3 text-xs text-muted-foreground">
                    {p.published_at ? new Date(p.published_at).toLocaleDateString("en-US", { dateStyle: "medium" }) : ""} · {p.reading_time_minutes} min read
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </SiteLayout>
  );
}
