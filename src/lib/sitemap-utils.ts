// Shared helpers for sitemap routes.
export const BASE_URL = "https://zapmovies.lovable.app";

/** Returns YYYY-MM-DD if the input is a parseable date, otherwise today's date. */
export function isoDate(input?: string | null): string {
  if (input) {
    const d = new Date(input);
    if (!isNaN(d.getTime())) return d.toISOString().split("T")[0];
  }
  return new Date().toISOString().split("T")[0];
}

export function xmlResponse(body: string) {
  return new Response(body, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=21600",
    },
  });
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function movieSlug(title: string, releaseDate?: string | null): string {
  const year = releaseDate ? new Date(releaseDate).getFullYear() : "";
  const base = slugify(title);
  return year && !isNaN(year as number) ? `${base}-${year}` : base;
}
