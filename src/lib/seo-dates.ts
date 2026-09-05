/**
 * Central date helpers for sitemaps and feeds.
 *
 * Google rejects any <lastmod> / <pubDate> that is not a valid, complete date,
 * so every value written into XML MUST pass through these helpers. They return
 * undefined instead of throwing or emitting "Invalid Date".
 */

const MIN_YEAR = 1990;
const MAX_YEAR = new Date().getUTCFullYear() + 10;

function parse(value: unknown): Date | undefined {
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? undefined : value;
  if (typeof value === "number" && Number.isFinite(value)) {
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? undefined : d;
  }
  if (typeof value !== "string") return undefined;
  const raw = value.trim();
  if (!raw) return undefined;

  // Accept YYYY-MM-DD and full ISO timestamps only. Anything else (partial
  // dates like "2026", "2026-00-00", locale strings) is rejected outright.
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(raw);
  const isoStamp = /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(:\d{2})?(\.\d+)?(Z|[+-]\d{2}:?\d{2})?$/.test(raw);
  if (!dateOnly && !isoStamp) return undefined;

  const d = new Date(dateOnly ? `${raw}T00:00:00Z` : raw.replace(" ", "T"));
  if (Number.isNaN(d.getTime())) return undefined;

  const year = d.getUTCFullYear();
  if (year < MIN_YEAR || year > MAX_YEAR) return undefined;

  // Guard against rolled-over values such as 2026-02-31.
  if (dateOnly && d.toISOString().slice(0, 10) !== raw) return undefined;
  return d;
}

/** W3C date (YYYY-MM-DD) for <lastmod>, or undefined when unusable. */
export function safeLastmod(value: unknown): string | undefined {
  return parse(value)?.toISOString().slice(0, 10);
}

/** Full ISO 8601 timestamp, or undefined. */
export function safeIso(value: unknown): string | undefined {
  return parse(value)?.toISOString();
}

/** RFC 822 date for RSS <pubDate>, or undefined. */
export function safeRfc822(value: unknown): string | undefined {
  return parse(value)?.toUTCString();
}

/** `<lastmod>` XML line (with leading indent) or an empty string. */
export function lastmodTag(value: unknown, indent = "    "): string {
  const d = safeLastmod(value);
  return d ? `\n${indent}<lastmod>${d}</lastmod>` : "";
}
