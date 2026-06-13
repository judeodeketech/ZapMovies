import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";

export const Route = createFileRoute("/dmca")({
  head: () => ({
    meta: [
      { title: "DMCA Policy | ZapMovies" },
      { name: "description", content: "How to submit a DMCA copyright takedown request to ZapMovies." },
    ],
    links: [{ rel: "canonical", href: "/dmca" }],
  }),
  component: () => (
    <SiteLayout>
      <div className="container-page py-16 max-w-3xl">
        <h1 className="text-4xl md:text-5xl font-black tracking-tight">DMCA Policy</h1>
        <p className="mt-4 text-sm text-muted-foreground">Last updated: {new Date().toLocaleDateString("en-US", { dateStyle: "long" })}</p>
        <div className="mt-10 space-y-6 text-foreground/85 leading-relaxed">
          <p>ZapMovies respects the intellectual property rights of others. All trailers featured on this site are embedded from official YouTube channels under their respective licenses. Posters and promotional images remain the property of their respective studios and copyright holders.</p>
          <h2 className="text-xl font-black text-foreground">Filing a Notice</h2>
          <p>If you believe content on ZapMovies infringes your copyright, please send a written notice to <strong>dmca@zapmovies.com</strong> including:</p>
          <ul className="list-disc pl-6 space-y-2">
            <li>Your contact information and physical or electronic signature.</li>
            <li>Identification of the copyrighted work claimed to have been infringed.</li>
            <li>The URL of the allegedly infringing material on our site.</li>
            <li>A statement made in good faith that the use is not authorized.</li>
            <li>A statement, under penalty of perjury, that the information is accurate and that you are the rights holder or authorized to act on their behalf.</li>
          </ul>
          <p>We will respond to valid notices promptly and remove or disable access to the material in question.</p>
        </div>
      </div>
    </SiteLayout>
  ),
});
