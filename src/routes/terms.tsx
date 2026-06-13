import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms of Service | ZapMovies" },
      { name: "description", content: "The terms governing your use of ZapMovies." },
    ],
    links: [{ rel: "canonical", href: "/terms" }],
  }),
  component: () => (
    <SiteLayout>
      <div className="container-page py-16 max-w-3xl">
        <h1 className="text-4xl md:text-5xl font-black tracking-tight">Terms of Service</h1>
        <p className="mt-4 text-sm text-muted-foreground">Last updated: {new Date().toLocaleDateString("en-US", { dateStyle: "long" })}</p>
        <div className="mt-10 space-y-8 text-foreground/85 leading-relaxed">
          {[
            { h: "Acceptance of Terms", p: "By accessing ZapMovies, you agree to be bound by these terms. If you disagree, please discontinue use of the site." },
            { h: "Content", p: "All editorial content is provided for informational and entertainment purposes. Movie trailers and posters remain the property of their respective rights holders." },
            { h: "User Conduct", p: "You agree to use the site lawfully and not to attempt to disrupt, attack or misuse our services or other users." },
            { h: "Limitation of Liability", p: "ZapMovies is provided 'as is' without warranties of any kind. We are not liable for indirect or consequential damages arising from use of the site." },
            { h: "Changes", p: "We may update these terms at any time. Continued use of the site constitutes acceptance of any revisions." },
          ].map((s) => (
            <section key={s.h}>
              <h2 className="text-xl font-black text-foreground mb-3">{s.h}</h2>
              <p>{s.p}</p>
            </section>
          ))}
        </div>
      </div>
    </SiteLayout>
  ),
});
