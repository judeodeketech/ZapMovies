import Link from "next/link"
import type { Movie } from "@/lib/movies"

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted-foreground"><ol className="flex flex-wrap items-center gap-2">{items.map((item, index) => <li key={`${item.label}-${index}`} className="flex items-center gap-2">{index > 0 && <span aria-hidden="true">/</span>}{item.href ? <Link href={item.href} className="hover:text-foreground">{item.label}</Link> : <span aria-current="page" className="text-foreground">{item.label}</span>}</li>)}</ol></nav>
}

export function MovieSeoContent({ movie, relatedCount }: { movie: Movie; relatedCount: number }) {
  const faqs = [
    ["What is this movie about?", movie.description],
    ["When was it released?", movie.year ? `${movie.title} was released in ${movie.year}.` : "Release information is unavailable."],
    ["What genre is it?", movie.genres.length ? `${movie.title} is categorized as ${movie.genres.join(", ")}.` : "Genre information is unavailable."],
    ...(movie.director ? [["Who directed it?", `${movie.title} was directed by ${movie.director}.`] as [string, string]] : []),
    ...(movie.runtime ? [["How long is it?", `${movie.title} has a runtime of ${movie.runtime} minutes.`] as [string, string]] : []),
  ]
  return <>
    <section className="mt-10 max-w-3xl"><h2 className="text-xl font-bold">About {movie.title}</h2><p className="mt-3 leading-7 text-muted-foreground">Watch {movie.title} online and explore its {movie.year} story, cast, runtime, genres, and related movies. {movie.description}</p></section>
    <section className="mt-10 max-w-3xl"><h2 className="text-xl font-bold">Frequently Asked Questions</h2><div className="mt-4 space-y-3">{faqs.map(([question, answer]) => <details key={question} className="rounded-lg border border-border bg-card/40 px-4 py-3"><summary className="cursor-pointer font-medium">{question}</summary><p className="mt-2 text-sm leading-6 text-muted-foreground">{answer}</p></details>)}</div></section>
    {relatedCount > 0 && <p className="sr-only">Explore more movies related to {movie.title} through the recommendations below.</p>}
  </>
}

export function MovieJsonLd({ movie, url }: { movie: Movie; url: string }) {
  const data = { "@context": "https://schema.org", "@type": "Movie", name: movie.title, image: movie.poster ? [movie.poster] : undefined, description: movie.description, dateCreated: movie.year ? `${movie.year}-01-01` : undefined, genre: movie.genres, duration: movie.runtime ? `PT${movie.runtime}M` : undefined, director: movie.director ? { "@type": "Person", name: movie.director } : undefined, actor: movie.cast.slice(0, 10).map((name) => ({ "@type": "Person", name })), aggregateRating: movie.rating > 0 ? { "@type": "AggregateRating", ratingValue: movie.rating, bestRating: 10, worstRating: 0, ratingCount: 1 } : undefined, url }
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />
}

export function SeriesJsonLd({ series, url }: { series: Movie; url: string }) {
  const data = { "@context": "https://schema.org", "@type": "TVSeries", name: series.title, image: series.poster ? [series.poster] : undefined, description: series.description, genre: series.genres, dateCreated: series.year ? `${series.year}-01-01` : undefined, actor: series.cast.slice(0, 10).map((name) => ({ "@type": "Person", name })), aggregateRating: series.rating > 0 ? { "@type": "AggregateRating", ratingValue: series.rating, bestRating: 10, worstRating: 0, ratingCount: 1 } : undefined, url }
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />
}

export function BreadcrumbJsonLd({ items }: { items: { name: string; url: string }[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items.map((item, position) => ({ "@type": "ListItem", position: position + 1, name: item.name, item: item.url })) }) }} />
}
