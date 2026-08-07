import { createFileRoute, Link, notFound, redirect, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect } from "react";
import { ChevronRight, Twitter, Facebook, Link as LinkIcon } from "lucide-react";
import { SiteLayout } from "@/components/SiteLayout";
import { ArticleBody } from "@/components/blog/ArticleBody";
import { Button } from "@/components/ui/button";
import { getPublishedPostBySlug, getRelatedPosts, trackPostView } from "@/lib/api/blog.functions";
import { toast } from "sonner";

const SITE = "https://zapmovies.lovable.app";

export const Route = createFileRoute("/blog/$slug")({
  loader: async ({ params }) => {
    const result = await getPublishedPostBySlug({ data: { slug: params.slug } });
    if (result.redirectTo) throw redirect({ to: "/blog/$slug", params: { slug: result.redirectTo } });
    if (!result.post) throw notFound();
    const related = await getRelatedPosts({ data: { postId: result.post.id, categoryId: result.post.category?.id ?? null } });
    return { post: result.post, related };
  },
  head: ({ loaderData, params }) => {
    if (!loaderData?.post) {
      return { meta: [{ title: "Article not found | ZapMovies" }, { name: "robots", content: "noindex" }] };
    }
    const p = loaderData.post;
    const title = p.seo_title || `${p.title} | ZapMovies Blog`;
    const description = p.seo_description || p.excerpt || p.subtitle || "Movie news, trailers and entertainment stories from ZapMovies.";
    const canonical = p.canonical_url || `${SITE}/blog/${params.slug}`;
    const rawImage = p.featured_image_url || undefined;
    const image = rawImage ? (rawImage.startsWith("http") ? rawImage : `${SITE}${rawImage}`) : undefined;

    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "article" },
        { property: "og:url", content: canonical },
        ...(image ? [
          { property: "og:image", content: image },
          { property: "og:image:width", content: "1200" },
          { property: "og:image:height", content: "630" },
          { name: "twitter:image", content: image },
        ] : []),
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: description },
      ],
      links: [{ rel: "canonical", href: canonical }],
      scripts: [{
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: p.title,
          description,
          image: image ? [image] : undefined,
          datePublished: p.published_at,
          dateModified: p.updated_at,
          wordCount: undefined,
          articleSection: p.category?.name,
          keywords: (p.tags ?? []).map((t) => t.name).join(", ") || undefined,
          timeRequired: `PT${p.reading_time_minutes}M`,
          inLanguage: "en",
          author: { "@type": "Person", name: p.author?.display_name || "ZapMovies", url: p.author?.slug ? `${SITE}/author/${p.author.slug}` : SITE },
          publisher: {
            "@type": "Organization",
            name: "ZapMovies",
            url: SITE,
            logo: { "@type": "ImageObject", url: `${SITE}/favicon.png` },
          },
          mainEntityOfPage: { "@type": "WebPage", "@id": canonical },
          url: canonical,
        }),
      }, {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: SITE },
            { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE}/blog` },
            { "@type": "ListItem", position: 3, name: p.title, item: canonical },
          ],
        }),
      }],

    };
  },
  component: Post,
  errorComponent: BlogPostError,
  notFoundComponent: () => (
    <SiteLayout>
      <div className="container-page py-32 text-center">
        <h1 className="text-3xl font-black">Article not found</h1>
        <Button asChild className="mt-6"><Link to="/blog">Back to blog</Link></Button>
      </div>
    </SiteLayout>
  ),
});

function BlogPostError({ error, reset }: { error: Error; reset: () => void }) {
  const router = useRouter();
  return (
    <SiteLayout>
      <div className="container-page py-32 text-center">
        <h1 className="text-3xl font-black">Article could not load</h1>
        <p className="text-muted-foreground mt-2">{error.message}</p>
        <Button className="mt-6" onClick={() => { router.invalidate(); reset(); }}>Try again</Button>
      </div>
    </SiteLayout>
  );
}

function Post() {
  const { post: p, related } = Route.useLoaderData();
  const track = useServerFn(trackPostView);

  useEffect(() => {
    track({ data: { postId: p.id } }).catch(() => {});
  }, [p.id, track]);

  const share = (type: string) => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    if (type === "copy") { navigator.clipboard?.writeText(url); toast.success("Link copied"); }
    else if (type === "twitter") window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(p.title)}&url=${encodeURIComponent(url)}`);
    else if (type === "facebook") window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`);
  };

  return (
    <SiteLayout>
      <article className="container-page pt-10 max-w-3xl">
        <nav className="flex items-center gap-1.5 text-sm text-muted-foreground mb-5" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-primary">Home</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link to="/blog" className="hover:text-primary">Blog</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-foreground truncate">{p.title}</span>
        </nav>

        {p.category && <div className="text-xs font-semibold text-primary uppercase tracking-wider">{p.category.name}</div>}
        <h1 className="mt-3 text-3xl md:text-5xl font-black tracking-tight leading-tight">{p.title}</h1>
        {p.subtitle && <p className="mt-4 text-xl text-muted-foreground">{p.subtitle}</p>}
        <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
          {p.author?.slug ? (
            <Link to="/author/$slug" params={{ slug: p.author.slug }} className="font-medium text-foreground hover:text-primary">
              {p.author.display_name}
            </Link>
          ) : (
            <span>{p.author?.display_name || "ZapMovies"}</span>
          )}
          <span>·</span>
          <span>{p.published_at ? new Date(p.published_at).toLocaleDateString("en-US", { dateStyle: "long" }) : "Published"}</span>
          <span>·</span>
          <span>{p.reading_time_minutes} min read</span>
        </div>

        {p.featured_image_url && (
          <img src={p.featured_image_url} alt={p.featured_image_alt || p.title} className="mt-8 w-full aspect-[16/9] rounded-2xl object-cover" loading="eager" />
        )}

        {p.excerpt && <p className="mt-8 text-xl leading-relaxed text-foreground">{p.excerpt}</p>}
        <ArticleBody html={p.content_html} />

        <div className="mt-10 flex items-center gap-3">
          <span className="text-sm font-semibold">Share:</span>
          <div className="flex items-center gap-1 rounded-full bg-card border border-border p-1">
            <button onClick={() => share("twitter")} className="h-9 w-9 grid place-items-center rounded-full hover:bg-primary hover:text-primary-foreground transition-colors" aria-label="Share on X"><Twitter className="h-4 w-4" /></button>
            <button onClick={() => share("facebook")} className="h-9 w-9 grid place-items-center rounded-full hover:bg-primary hover:text-primary-foreground transition-colors" aria-label="Share on Facebook"><Facebook className="h-4 w-4" /></button>
            <button onClick={() => share("copy")} className="h-9 w-9 grid place-items-center rounded-full hover:bg-primary hover:text-primary-foreground transition-colors" aria-label="Copy article link"><LinkIcon className="h-4 w-4" /></button>
          </div>
        </div>

        {p.author?.slug && (
          <aside className="mt-12 flex flex-col sm:flex-row items-start gap-4 rounded-2xl border border-border bg-card/40 p-5">
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full bg-muted grid place-items-center">
              {p.author.avatar_url ? (
                <img src={p.author.avatar_url} alt={`${p.author.display_name} profile photo`} className="h-full w-full object-cover" />
              ) : (
                <span className="text-xl font-black text-muted-foreground">{p.author.display_name.charAt(0)}</span>
              )}
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-muted-foreground">Written by</p>
              <Link to="/author/$slug" params={{ slug: p.author.slug }} className="text-lg font-bold hover:text-primary">
                {p.author.display_name}
              </Link>
              {p.author.bio && <p className="mt-2 text-sm text-muted-foreground">{p.author.bio}</p>}
              <Link to="/author/$slug" params={{ slug: p.author.slug }} className="mt-2 inline-block text-sm text-primary hover:underline">
                View all articles by {p.author.display_name}
              </Link>
            </div>
          </aside>
        )}
      </article>

      {related.length > 0 && (
        <section className="container-page mt-20">
          <h2 className="text-2xl font-black mb-6">More articles</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {related.map((r: { slug: string; title: string; excerpt: string | null; featured_image_url: string | null }) => (
              <Link key={r.slug} to="/blog/$slug" params={{ slug: r.slug }} className="group block rounded-xl overflow-hidden bg-card border border-border card-hover">
                <div className="aspect-[16/10] overflow-hidden bg-muted">
                  {r.featured_image_url && <img src={r.featured_image_url} alt={r.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />}
                </div>
                <div className="p-5">
                  <h3 className="font-bold mt-2 line-clamp-2 group-hover:text-primary">{r.title}</h3>
                  {r.excerpt && <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{r.excerpt}</p>}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </SiteLayout>
  );
}
