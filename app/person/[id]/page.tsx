import type { Metadata } from "next"
import Image from "next/image"
import { notFound } from "next/navigation"
import { MovieRow } from "@/components/movie-row"
import { getPersonDetail } from "@/lib/imdb"

export const revalidate = 3600

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const person = await getPersonDetail(id)
  return person ? { title: `${person.name} – Movies & TV Series | ZapMovies`, description: `Explore movies and TV series featuring ${person.name} on ZapMovies.`, alternates: { canonical: `/person/${person.id}` }, openGraph: { type: "profile", title: `${person.name} – ZapMovies`, description: `Explore movies and TV series featuring ${person.name} on ZapMovies.`, url: `/person/${person.id}`, images: person.profileImage ? [person.profileImage] : ["/opengraph-image"] }, twitter: { card: "summary_large_image", title: `${person.name} – ZapMovies`, description: `Explore movies and TV series featuring ${person.name} on ZapMovies.`, images: person.profileImage ? [person.profileImage] : ["/opengraph-image"] } } : { title: "Cast Member", description: "Explore cast and crew details on ZapMovies.", robots: { index: false, follow: true } }
}

export default async function PersonPage({ params }: Props) {
  const { id } = await params
  const person = await getPersonDetail(id)
  if (!person) notFound()

  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-16 pt-24 sm:px-6 lg:px-8">
      <div className="grid gap-8 md:grid-cols-[220px_1fr]">
        <div className="relative aspect-[2/3] overflow-hidden rounded-2xl border border-border bg-muted">
          {person.profileImage ? <Image src={person.profileImage} alt={`${person.name} profile`} fill sizes="220px" className="object-cover" /> : <div className="flex h-full items-center justify-center text-sm text-muted-foreground">No profile image</div>}
        </div>
        <section>
          <p className="text-sm font-medium text-primary">Cast member</p>
          <h1 className="mt-2 text-4xl font-black tracking-tight">{person.name}</h1>
          {person.knownForDepartment && <p className="mt-2 text-muted-foreground">Known for {person.knownForDepartment}</p>}
          <p className="mt-6 max-w-3xl whitespace-pre-line leading-7 text-muted-foreground">{person.biography || `${person.name} appears in movies and TV series available to explore on ZapMovies.`}</p>
          <div className="mt-5 flex flex-wrap gap-4 text-sm text-muted-foreground">{person.birthday && <span>Born {person.birthday}</span>}{person.placeOfBirth && <span>{person.placeOfBirth}</span>}</div>
        </section>
      </div>
      {person.credits.length > 0 && <section className="mt-12"><MovieRow title={`${person.name} Movies & TV Series`} href="/movies" movies={person.credits} /></section>}
    </main>
  )
}
