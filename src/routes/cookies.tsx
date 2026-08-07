import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";

const SITE = "https://zapmovies.lovable.app";
const TITLE = "Cookie Policy | ZapMovies";
const DESC =
  "How ZapMovies uses cookies for analytics and advertising, and how you can accept or reject non-essential cookies.";

export const Route = createFileRoute("/cookies")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { property: "og:url", content: `${SITE}/cookies` },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: `${SITE}/cookies` }],
  }),
  component: CookiesPage,
});

function CookiesPage() {
  return (
    <SiteLayout>
      <div className="container-page py-16 max-w-3xl">
        <h1 className="text-4xl font-black tracking-tight">Cookie Policy</h1>
        <p className="mt-4 text-muted-foreground">
          Last updated {new Date().getFullYear()}. This policy explains how ZapMovies uses cookies
          and similar technologies.
        </p>

        <div className="mt-10 space-y-8 text-foreground/85 leading-relaxed">
          <section>
            <h2 className="text-2xl font-bold mb-2">What cookies are</h2>
            <p>
              Cookies are small text files stored on your device by your browser. They help websites
              remember your preferences and understand how pages are used.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-2">Cookies we use</h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong>Essential</strong> — required for the site to work, such as remembering your
                language and cookie choice. These are always active.
              </li>
              <li>
                <strong>Analytics</strong> — Google Analytics helps us understand which trailers and
                articles are popular so we can improve the site.
              </li>
              <li>
                <strong>Advertising</strong> — our advertising partners may set cookies to show and
                measure ads that keep ZapMovies free to use.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-2">Your choices</h2>
            <p>
              When you first visit, a banner lets you accept or reject non-essential cookies. If you
              reject, analytics and advertising storage stay disabled. You can also clear cookies at
              any time in your browser settings, which will show the banner again on your next
              visit.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-2">More information</h2>
            <p>
              See our{" "}
              <Link to="/privacy" className="text-primary hover:underline">
                Privacy Policy
              </Link>{" "}
              and{" "}
              <Link to="/terms" className="text-primary hover:underline">
                Terms of Service
              </Link>{" "}
              for details on how data is handled, or{" "}
              <Link to="/contact" className="text-primary hover:underline">
                contact us
              </Link>{" "}
              with questions.
            </p>
          </section>
        </div>
      </div>
    </SiteLayout>
  );
}
