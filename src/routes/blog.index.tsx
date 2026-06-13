import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Search } from "lucide-react";
import { SiteLayout } from "@/components/SiteLayout";
import { newsArticles } from "@/lib/movies-data";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/blog/")({
  head: () => ({
    meta: [
      { title: "Movie News & Reviews Blog | ZapMovies" },
      { name: "description", content: "Movie reviews, box-office reports, trailer announcements and entertainment news from ZapMovies." },
      { property: "og:title", content: "ZapMovies Blog — Movie News & Reviews" },
      { property: "og:description", content: "Movie reviews, box-office reports and entertainment news." },
    ],
    links: [{ rel: "canonical", href: "/blog" }],
  }),
  component: Blog,
});

function Blog() {
  const [q, setQ] = useState("");
  const filtered = newsArticles.filter((a) => a.title.toLowerCase().includes(q.toLowerCase()) || a.excerpt.toLowerCase().includes(q.toLowerCase()));
  const [featured, ...rest] = filtered;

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
              className="w-full h-11 rounded-full bg-card border border-border pl-11 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          </div>
        </header>

        {featured && (
          <Link to="/blog/$slug" params={{ slug: featured.slug }} className="group grid md:grid-cols-2 gap-8 rounded-2xl overflow-hidden bg-card border border-border mb-12 card-hover">
            <div className="aspect-[16/10] md:aspect-auto overflow-hidden">
              <img src={featured.image} alt={featured.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
            </div>
            <div className="p-6 md:p-10 flex flex-col justify-center">
              <div className="text-xs font-semibold text-primary uppercase tracking-wider">Featured · {featured.category}</div>
              <h2 className="mt-3 text-2xl md:text-3xl font-black group-hover:text-primary transition-colors">{featured.title}</h2>
              <p className="mt-3 text-muted-foreground">{featured.excerpt}</p>
              <div className="mt-5 text-sm text-muted-foreground">{featured.author} · {new Date(featured.date).toLocaleDateString("en-US", { dateStyle: "long" })}</div>
            </div>
          </Link>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {rest.map((a) => (
            <Link to="/blog/$slug" params={{ slug: a.slug }} key={a.slug} className="group block rounded-xl overflow-hidden bg-card border border-border card-hover">
              <div className="aspect-[16/10] overflow-hidden">
                <img src={a.image} alt={a.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
              </div>
              <div className="p-5">
                <div className="text-xs font-semibold text-primary uppercase tracking-wider">{a.category}</div>
                <h3 className="font-bold text-lg mt-2 line-clamp-2 group-hover:text-primary transition-colors">{a.title}</h3>
                <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{a.excerpt}</p>
                <div className="text-xs text-muted-foreground mt-3">{a.author} · {new Date(a.date).toLocaleDateString("en-US", { dateStyle: "medium" })}</div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </SiteLayout>
  );
}
