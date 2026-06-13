import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";

function LegalPage({ title, sections }: { title: string; sections: { h: string; p: string }[] }) {
  return (
    <SiteLayout>
      <div className="container-page py-16 max-w-3xl">
        <h1 className="text-4xl md:text-5xl font-black tracking-tight">{title}</h1>
        <p className="mt-4 text-sm text-muted-foreground">Last updated: {new Date().toLocaleDateString("en-US", { dateStyle: "long" })}</p>
        <div className="mt-10 space-y-8 text-foreground/85 leading-relaxed">
          {sections.map((s) => (
            <section key={s.h}>
              <h2 className="text-xl font-black text-foreground mb-3">{s.h}</h2>
              <p>{s.p}</p>
            </section>
          ))}
        </div>
      </div>
    </SiteLayout>
  );
}

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy | ZapMovies" },
      { name: "description", content: "How ZapMovies collects, uses and protects your information." },
    ],
    links: [{ rel: "canonical", href: "/privacy" }],
  }),
  component: () => (
    <LegalPage
      title="Privacy Policy"
      sections={[
        { h: "Information We Collect", p: "We collect minimal information needed to operate ZapMovies, including basic analytics and email addresses for newsletter subscribers who opt in." },
        { h: "How We Use Information", p: "Information is used to improve our service, send requested communications and personalize content recommendations. We do not sell personal data." },
        { h: "Cookies", p: "We use cookies for essential site functionality, analytics and to remember your preferences such as theme selection." },
        { h: "Third-Party Services", p: "We may use third-party services like YouTube to embed trailers and analytics providers to understand site usage." },
        { h: "Your Rights", p: "You may request access to or deletion of your personal data at any time by contacting hello@zapmovies.com." },
      ]}
    />
  ),
});
