import type { Metadata } from "next"
import { notFound, redirect } from "next/navigation"
import { socialMetadata } from "@/lib/seo"
import Link from "next/link"

const PAGES = {
  about: {
    title: "About ZapMovies",
    description: "Learn how ZapMovies helps movie fans discover trailers, genres, and celebrated cinema.",
    body: "ZapMovies is a movie discovery destination for exploring trailers, ratings, genres, and cast details in one cinematic experience.",
  },
  careers: {
    title: "Careers at ZapMovies",
    description: "Explore opportunities to help build better movie discovery experiences at ZapMovies.",
    body: "We are building a more delightful way to find what to watch. Check back soon for open roles across product, engineering, design, and editorial.",
  },
  press: {
    title: "ZapMovies Press",
    description: "Press resources and media information for ZapMovies.",
    body: "For press inquiries, partnerships, and editorial requests, please contact the ZapMovies team.",
  },
  blog: {
    title: "ZapMovies Blog — Movie Guides & What to Watch",
    description: "Helpful movie guides, genre explainers, new release roundups, and TV series recommendations from ZapMovies.",
    body: "Find practical guides for discovering movies online, exploring new releases, browsing popular films, and finding TV series by genre. Our editorial team covers action, comedy, horror, romance, science fiction, drama, thrillers, classic movies, and binge-worthy series. Start with the Movies and TV Series sections, then use genre pages to find your next watch.",
  },
  dmca: {
    title: "ZapMovies DMCA & Copyright Policy",
    description: "Learn how to submit a copyright or content takedown request to ZapMovies.",
    body: "ZapMovies respects copyright owners and responds to properly documented notices under applicable law. A notice should identify the copyrighted work, the specific URL or material at issue, your contact information, a statement of good-faith belief, and confirmation that the information is accurate and that you are authorized to act. Send notices through the Contact page. We may remove or restrict access while reviewing a valid request and may contact the reporting party for clarification.",
  },
  disclaimer: {
    title: "ZapMovies Disclaimer",
    description: "Read the ZapMovies content, availability, and third-party service disclaimer.",
    body: "ZapMovies is a discovery and information service. Movie metadata, artwork, ratings, availability, and links may be provided by third-party services and can change without notice. ZapMovies does not guarantee that a title, trailer, link, or external service will always be available. Users are responsible for following applicable laws and the terms of any third-party service they visit.",
  },
  cookie: {
    title: "ZapMovies Cookie Policy",
    description: "Learn how ZapMovies uses cookies and similar technologies.",
    body: "ZapMovies may use essential cookies and similar technologies for security, preferences, analytics, and advertising. Essential technologies support navigation and site operation. Analytics and advertising technologies may help us understand aggregate usage or deliver relevant advertisements. You can manage cookies through your browser settings, although disabling essential cookies may affect functionality.",
  },
  help: {
    title: "ZapMovies Help Center",
    description: "Find help with browsing movies, trailers, search, and your ZapMovies experience.",
    body: "Browse movies by genre, open a title for more details, and select Watch Trailer to preview a film. For additional help, contact our team.",
  },
  devices: {
    title: "Watch ZapMovies on Your Devices",
    description: "Learn how to enjoy ZapMovies movie discovery and trailers across your devices.",
    body: "ZapMovies is designed for modern desktop and mobile browsers. Use a current browser for the best trailer playback experience.",
  },
  account: {
    title: "Your ZapMovies Account",
    description: "Manage your ZapMovies account and movie discovery preferences.",
    body: "Account features are being prepared. You can continue exploring the full ZapMovies catalog without signing in.",
  },
  contact: {
    title: "Contact ZapMovies",
    description: "Get in touch with the ZapMovies team.",
    body: "Have a question, suggestion, or partnership idea? Contact the ZapMovies team for assistance.",
  },
  privacy: {
    title: "ZapMovies Privacy Policy",
    description: "Read the ZapMovies privacy policy and learn how data is handled.",
    body: "ZapMovies may process information you provide through contact forms, as well as technical information such as browser type, approximate device information, pages visited, and security events. We use this information to operate, secure, analyze, and improve the service. We may rely on hosting, analytics, advertising, metadata, and media providers. We do not sell personal information. We retain information only as long as reasonably necessary for the stated purpose, legal obligations, security, and dispute resolution. Contact us to request access, correction, or deletion where applicable.",
  },
  terms: {
    title: "ZapMovies Terms of Use",
    description: "Read the terms that govern use of ZapMovies.",
    body: "Use ZapMovies lawfully and do not interfere with the service, circumvent security, scrape it abusively, upload unlawful material, impersonate another person, or infringe intellectual-property rights. Metadata and third-party links may change and are provided for discovery. You are responsible for complying with the terms of external services you access. The service is provided as available, without guarantees that every title, trailer, or link will be continuously available.",
  },
  cookies: {
    title: "ZapMovies Cookie Policy",
    description: "Learn how ZapMovies uses cookies and similar technologies.",
    body: "ZapMovies may use essential cookies and similar technologies for security, preferences, analytics, and advertising. Essential technologies support navigation and site operation. Analytics and advertising technologies may help us understand aggregate usage or deliver relevant advertisements. You can manage cookies through your browser settings, although disabling essential cookies may affect functionality.",
  },
  licenses: {
    title: "ZapMovies Licenses",
    description: "Review software and third-party licenses used by ZapMovies.",
    body: "ZapMovies uses open-source software, third-party APIs, hosted infrastructure, analytics, advertising services, and media providers. Those providers retain their own rights and publish their own terms. Movie metadata, artwork, logos, and related materials remain subject to their respective owners and licenses. Contact us if you need clarification about a specific asset.",
  },
} as const

type PageKey = keyof typeof PAGES

export async function generateMetadata({ params }: { params: Promise<{ page: string }> }): Promise<Metadata> {
  const { page } = await params
  const content = PAGES[page as PageKey]
  if (!content) return { title: "Page not found — ZapMovies", robots: { index: false, follow: true } }
  const pageTitle = content.title.replace(/^ZapMovies\s+/i, "").replace(/\s+ZapMovies$/i, "")
  const noindexPages = new Set(["careers", "press", "blog", "help", "devices", "account", "contact"])
  return {
    title: `${pageTitle} | ZapMovies`,
    description: content.description,
    alternates: { canonical: page === "cookie" ? "/cookies" : `/${page}` },
    ...socialMetadata(`${pageTitle} | ZapMovies`, content.description, page === "cookie" ? "/cookies" : `/${page}`),
    ...(noindexPages.has(page) ? { robots: { index: false, follow: true } } : {}),
  }
}

export default async function InfoPage({ params }: { params: Promise<{ page: string }> }) {
  const { page } = await params
  if (page === "cookie") redirect("/cookies")
  const content = PAGES[page as PageKey]
  if (!content) notFound()

  return (
    <section className="mx-auto min-h-[70vh] max-w-3xl px-4 pb-20 pt-32 sm:px-6 lg:px-10">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">ZapMovies</p>
      <h1 className="mt-4 font-serif text-4xl font-black text-foreground sm:text-6xl">{content.title}</h1>
      <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">{content.body}</p>
      <Link href="/movies" className="mt-8 inline-flex rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:brightness-110">
        Explore movies
      </Link>
    </section>
  )
}

export function generateStaticParams() {
  return Object.keys(PAGES).map((page) => ({ page }))
}

export const dynamicParams = false
export const revalidate = 3600

// Keep this export colocated with the page so every informational route has a stable SEO title.
void (PAGES satisfies Record<PageKey, { title: string; description: string; body: string }>)

