import Link from "next/link"
import { Clapperboard } from "lucide-react"

export default function NotFound() {
  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center px-4 text-center">
      <span className="flex size-16 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
        <Clapperboard className="size-8" />
      </span>
      <h1 className="mt-6 font-serif text-5xl font-black text-foreground">404</h1>
      <p className="mt-3 max-w-sm text-muted-foreground">
        This scene didn&apos;t make the final cut. The page you&apos;re looking for
        doesn&apos;t exist.
      </p>
      <Link
        href="/"
        className="mt-8 rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-primary-foreground transition hover:brightness-110"
      >
        Back to Home
      </Link>
    </div>
  )
}
