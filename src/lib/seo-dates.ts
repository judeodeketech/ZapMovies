/**
 * Date helpers for search-engine facing output (sitemaps, feeds, JSON-LD).
 * Google rejects partial dates, empty strings and datetimes without a timezone,
 * so everything here returns either a valid W3C value or undefined.
 */

/** Full ISO-8601 UTC datetime with timezone, e.g. 2026-02-14T00:00:00+00:00 */
export function isoDateTime(value: string | number | Date | null | undefined): string | undefined {
  if (value === null || value === undefined || value === "") return undefined;

  let d: Date;
  if (value instanceof Date) {
    d = value;
  } else if (typeof value === "number") {
    d = new Date(value);
  } else {
    const trimmed = value.trim();
    if (!trimmed) return undefined;
    // Date-only values are interpreted as midnight UTC (never local time).
    d = /^\d{4}-\d{2}-\d{2}$/.test(trimmed) ? new Date(`${trimmed}T00:00:00Z`) : new Date(trimmed);
  }

  if (Number.isNaN(d.getTime())) return undefined;
  const year = d.getUTCFullYear();
  if (year < 1900 || year > 2100) return undefined;
  // Explicit +00:00 offset — Google flags values with no timezone.
  return `${d.toISOString().slice(0, 19)}+00:00`;
}

/** Date-only ISO-8601 (YYYY-MM-DD), or undefined when unusable. */
export function isoDate(value: string | number | Date | null | undefined): string | undefined {
  const full = isoDateTime(value);
  return full ? full.slice(0, 10) : undefined;
}

/** RFC-822 date for RSS <pubDate>, or undefined when unusable. */
export function rfc822(value: string | number | Date | null | undefined): string | undefined {
  const full = isoDateTime(value);
  return full ? new Date(full).toUTCString() : undefined;
}
