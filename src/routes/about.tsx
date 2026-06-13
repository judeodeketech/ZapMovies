import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { Film, Globe, Users, Award } from "lucide-react";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About ZapMovies — Premium Movie Trailers & News" },
      { name: "description", content: "Learn about ZapMovies, your destination for the latest movie trailers, reviews and entertainment news." },
      { property: "og:title", content: "About ZapMovies" },
      { property: "og:description", content: "Your destination for premium movie trailers and entertainment news." },
    ],
    links: [{ rel: "canonical", href: "/about" }],
  }),
  component: () => (
    <SiteLayout>
      <div className="container-page py-16 max-w-4xl">
        <h1 className="text-4xl md:text-6xl font-black tracking-tight">About <span className="text-primary">ZapMovies</span></h1>
        <p className="mt-6 text-lg text-muted-foreground leading-relaxed">
          ZapMovies is a premium destination for movie fans who want to discover what's next at the cinema. We curate the latest trailers, deliver thoughtful reviews and surface entertainment news that matters — all in a fast, elegant, mobile-first experience.
        </p>

        <div className="mt-12 grid sm:grid-cols-2 gap-5">
          {[
            { icon: Film, title: "10,000+ Trailers", desc: "Comprehensive trailer library updated daily." },
            { icon: Globe, title: "Global Coverage", desc: "Hollywood, Bollywood, anime, indie and international cinema." },
            { icon: Users, title: "Passionate Community", desc: "Built for fans, by fans who live and breathe movies." },
            { icon: Award, title: "Trusted Reviews", desc: "Editorial standards you can rely on for honest takes." },
          ].map((f) => (
            <div key={f.title} className="rounded-2xl border border-border bg-card p-6">
              <div className="h-11 w-11 grid place-items-center rounded-lg bg-primary/15 text-primary mb-4"><f.icon className="h-5 w-5" /></div>
              <h3 className="font-bold text-lg">{f.title}</h3>
              <p className="text-sm text-muted-foreground mt-1">{f.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-16 space-y-5 text-foreground/85 leading-relaxed">
          <h2 className="text-2xl font-black text-foreground">Our Mission</h2>
          <p>We believe great films deserve great discovery. Our mission is to help every movie lover spend less time searching and more time enjoying the films, news and stories they care about.</p>
          <h2 className="text-2xl font-black text-foreground pt-4">What we cover</h2>
          <p>Box-office blockbusters and indie gems. Trailer drops and awards-season analysis. Streaming-platform news and theatrical exclusives. If it matters to cinema, you'll find it here.</p>
        </div>
      </div>
    </SiteLayout>
  ),
});
