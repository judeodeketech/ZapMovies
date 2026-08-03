import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/hooks/use-auth";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "ZapMovies - Watch Latest Movie Trailers 2026 | Official Trailers Free" },
      { name: "description", content: "Watch the latest official movie trailers 2026 free on ZapMovies. Stream HD trailers for upcoming movies, top rated films, trending Hollywood releases, cast details, IMDb ratings and reviews." },
      { name: "keywords", content: "watch movie trailers, latest official trailers 2026, upcoming movies 2026, new movie trailers, Hollywood trailers, top rated movies, free movie trailers, watch trailers online HD, official trailer free" },
      { name: "author", content: "ZapMovies" },
      { name: "theme-color", content: "#e11d48" },
      { name: "google-site-verification", content: "_zcGv_8AW-gMgyxeCVjtI7WF_HkHiP_r_Js50M4QoFo" },
      { name: "msvalidate.01", content: "E59C8875950650D005EAB93BFBFE61B5" },
      { name: "robots", content: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" },
      { name: "referrer", content: "origin-when-cross-origin" },
      { name: "format-detection", content: "telephone=no" },
      { property: "og:locale", content: "en_US" },
      { property: "og:site_name", content: "ZapMovies" },
      { property: "og:title", content: "ZapMovies - Watch Latest Movie Trailers 2026 | Official Trailers Free" },
      { property: "og:description", content: "Stream the newest official movie trailers in HD. Trending, upcoming, top rated and Hollywood film trailers on ZapMovies." },
      { property: "og:type", content: "website" },
      { property: "og:image", content: "https://zapmovies.lovable.app/og-default.jpg" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: "@ZapMovies" },
      { name: "twitter:title", content: "ZapMovies - Watch Latest Movie Trailers 2026" },
      { name: "twitter:description", content: "Stream the newest official movie trailers in HD. Trending, upcoming, top rated trailers free." },
      { name: "twitter:image", content: "https://zapmovies.lovable.app/og-default.jpg" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", type: "image/png", href: "/favicon.png" },
      { rel: "apple-touch-icon", href: "/favicon.png" },
      { rel: "alternate", type: "application/rss+xml", title: "ZapMovies Blog RSS", href: "https://zapmovies.lovable.app/rss.xml" },
    ],
    scripts: [
      {
        src: "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-3375383111323390",
        async: true,
        crossOrigin: "anonymous",
      } as unknown as { src: string },
      {
        src: "https://analytics.ahrefs.com/analytics.js",
        "data-key": "esKrjiEfp4NZSTMk4DL2qw",
        async: true,
      } as unknown as { src: string },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "Zap Movies",
          url: "https://zapmovies.lovable.app",
          logo: "https://zapmovies.lovable.app/favicon.png",

          sameAs: [],
        }),
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Outlet />
        <Toaster theme="dark" position="bottom-right" richColors />
      </AuthProvider>
    </QueryClientProvider>
  );
}
