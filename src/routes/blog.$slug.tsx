import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ChevronRight, Twitter, Facebook, Link as LinkIcon } from "lucide-react";
import { SiteLayout } from "@/components/SiteLayout";
import { newsArticles } from "@/lib/movies-data";
import { toast } from "sonner";

export const Route = createFileRoute("/blog/$slug")({
  loader: ({ params }) => {
    const a = newsArticles.find((x) => x.slug === params.slug);
    if (!a) throw notFound();
    return a;
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const a = loaderData;
    return {
      meta: [
        { title: `${a.title} | ZapMovies Blog` },
        { name: "description", content: a.excerpt },
        { property: "og:title", content: a.title },
        { property: "og:description", content: a.excerpt },
        { property: "og:type", content: "article" },
        { property: "og:image", content: a.image },
      ],
      links: [{ rel: "canonical", href: `/blog/${a.slug}` }],
      scripts: [{
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "NewsArticle",
          headline: a.title,
          image: [a.image],
          datePublished: a.date,
          author: { "@type": "Person", name: a.author },
        }),
      }],
    };
  },
  component: Post,
  notFoundComponent: () => (
    <SiteLayout><div className="container-page py-32 text-center"><h1 className="text-3xl font-black">Article not found</h1></div></SiteLayout>
  ),
});

function Post() {
  const a = Route.useLoaderData();
  const related = newsArticles.filter((x) => x.slug !== a.slug).slice(0, 3);

  const share = (type: string) => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    if (type === "copy") { navigator.clipboard?.writeText(url); toast.success("Link copied"); }
    else if (type === "twitter") window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(a.title)}&url=${encodeURIComponent(url)}`);
    else if (type === "facebook") window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`);
  };

  return (
    <SiteLayout>
      <article className="container-page pt-10 max-w-3xl">
        <nav className="flex items-center gap-1.5 text-sm text-muted-foreground mb-5">
          <Link to="/" className="hover:text-primary">Home</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link to="/blog" className="hover:text-primary">Blog</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-foreground truncate">{a.title}</span>
        </nav>

        <div className="text-xs font-semibold text-primary uppercase tracking-wider">{a.category}</div>
        <h1 className="mt-3 text-3xl md:text-5xl font-black tracking-tight leading-tight">{a.title}</h1>
        <div className="mt-4 flex items-center gap-3 text-sm text-muted-foreground">
          <span>{a.author}</span>
          <span>·</span>
          <span>{new Date(a.date).toLocaleDateString("en-US", { dateStyle: "long" })}</span>
        </div>

        <img src={a.image} alt={a.title} className="mt-8 w-full aspect-[16/9] rounded-2xl object-cover" />

        <div className="mt-8 space-y-5 text-base md:text-lg leading-relaxed text-foreground/85">
          <p className="text-xl text-foreground">{a.excerpt}</p>
          <p>In a year already defined by bold cinematic ambition, this week's announcements have moved the needle once again for fans across the globe. From the dusty plains of Arrakis to the multiverse hijinks of the MCU, the industry continues to deliver the kind of theatrical experiences that remind us why we fell in love with movies in the first place.</p>
          <p>Industry insiders point to record-breaking pre-sale numbers and unprecedented social-media engagement as evidence that audiences are hungrier than ever for spectacle. Studios are responding in kind, accelerating production pipelines and unveiling slates years in advance.</p>
          <h2 className="text-2xl font-black text-foreground pt-2">What this means for the audience</h2>
          <p>For viewers, the takeaway is simple: there has never been a better time to be a movie fan. Whether you crave grand sci-fi epics, intimate character dramas or the next animated blockbuster, the months ahead are stacked. Keep an eye on ZapMovies for the latest trailers, reviews and exclusive coverage.</p>
        </div>

        <div className="mt-10 flex items-center gap-3">
          <span className="text-sm font-semibold">Share:</span>
          <div className="flex items-center gap-1 rounded-full bg-card border border-border p-1">
            <button onClick={() => share("twitter")} className="h-9 w-9 grid place-items-center rounded-full hover:bg-primary hover:text-primary-foreground transition-colors"><Twitter className="h-4 w-4" /></button>
            <button onClick={() => share("facebook")} className="h-9 w-9 grid place-items-center rounded-full hover:bg-primary hover:text-primary-foreground transition-colors"><Facebook className="h-4 w-4" /></button>
            <button onClick={() => share("copy")} className="h-9 w-9 grid place-items-center rounded-full hover:bg-primary hover:text-primary-foreground transition-colors"><LinkIcon className="h-4 w-4" /></button>
          </div>
        </div>
      </article>

      <section className="container-page mt-20">
        <h2 className="text-2xl font-black mb-6">More articles</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {related.map((r) => (
            <Link key={r.slug} to="/blog/$slug" params={{ slug: r.slug }} className="group block rounded-xl overflow-hidden bg-card border border-border card-hover">
              <div className="aspect-[16/10] overflow-hidden">
                <img src={r.image} alt={r.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
              </div>
              <div className="p-5">
                <div className="text-xs font-semibold text-primary uppercase tracking-wider">{r.category}</div>
                <h3 className="font-bold mt-2 line-clamp-2 group-hover:text-primary">{r.title}</h3>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </SiteLayout>
  );
}
