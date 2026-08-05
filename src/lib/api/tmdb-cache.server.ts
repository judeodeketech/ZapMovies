// Server-only helpers used by tmdb-cache.functions.ts.
// Kept in a .server.ts file so the TanStack server-fn splitter can safely
// reference these from inside .handler() bodies without leaking to the client.

const TMDB_KEY = "87f56df86185e5f758dbbceba2c174e5";
const OMDB_KEY = "c73d768a";
const TMDB = "https://api.themoviedb.org/3";
const IMG = "https://image.tmdb.org/t/p";

export type LiveMovie = {
  id: number;
  slug: string;
  title: string;
  year: number;
  rating: number;
  poster: string;
  backdrop: string;
  releaseDate: string;
  overview: string;
  genres: string[];
  countries?: string[];
  language?: string;
  votes?: number;
};


export type CastMember = {
  id: number;
  name: string;
  character: string;
  order: number;
  profile: string;
  slug: string;
};

export type CrewMember = {
  id: number;
  name: string;
  job: string;
  profile: string;
  slug: string;
};

export type ProductionCompany = {
  id: number;
  name: string;
  logo: string;
  origin_country: string;
};

export type MovieDetail = LiveMovie & {
  tagline?: string;
  runtime: string;
  runtimeMinutes: number;
  director: string;
  directorId?: number;
  directorProfile?: string;
  directorSlug?: string;
  cast: string[];              // legacy string list for SEO
  castDetailed: CastMember[];
  writers: CrewMember[];
  producers: CrewMember[];
  genreList: string[];
  youtubeId: string;
  imdbId: string | null;
  imdbRating?: string;
  metascore?: string;
  awards?: string;
  boxOffice?: string;
  rated?: string;
  status?: string;
  budget?: number;
  revenue?: number;
  productionCompanies: ProductionCompany[];
  productionCountries: { iso_3166_1: string; name: string }[];
  spokenLanguages: { iso_639_1: string; english_name: string; name: string }[];
  homepage?: string;
};

export type PersonDetail = {
  id: number;
  slug: string;
  name: string;
  biography: string;
  birthday: string | null;
  deathday: string | null;
  placeOfBirth: string | null;
  profile: string;
  knownFor: string;
  filmography: LiveMovie[];
  upcoming: LiveMovie[];
  directed: LiveMovie[]; // when person is a director
  homepage?: string;
};

export type TMDBMovie = {
  id: number;
  title: string;
  origin_country?: string[];
  original_language?: string;

  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  vote_count: number;
  genre_ids?: number[];
  genres?: { id: number; name: string }[];
  runtime?: number;
  imdb_id?: string | null;
  tagline?: string;
};

export const GENRE_NAME_TO_ID: Record<string, number> = {
  action: 28, adventure: 12, animation: 16, comedy: 35, crime: 80,
  documentary: 99, drama: 18, family: 10751, fantasy: 14, history: 36,
  horror: 27, music: 10402, mystery: 9648, romance: 10749, "sci-fi": 878,
  "science fiction": 878, thriller: 53, war: 10752, western: 37,
};
const GENRE_ID_TO_NAME: Record<number, string> = Object.fromEntries(
  Object.entries(GENRE_NAME_TO_ID).map(([k, v]) => [v, k.replace(/\b\w/g, (c) => c.toUpperCase())])
);

export const tmdbImg = (path: string | null | undefined, size = "w500") =>
  path ? `${IMG}/${size}${path}` : "";

export function slugify(text: string): string {
  return text.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-").replace(/-+/g, "-");
}
export function movieSlug(title: string, releaseDate: string | undefined | null): string {
  const year = releaseDate ? new Date(releaseDate).getFullYear() : "";
  const base = slugify(title);
  return year ? `${base}-${year}` : base;
}
export function personSlug(name: string, id: number): string {
  return `${slugify(name)}-${id}`;
}
export function personIdFromSlug(slug: string): number | null {
  const m = slug.match(/-(\d+)$/);
  return m ? Number(m[1]) : null;
}

export function adapt(m: TMDBMovie): LiveMovie {
  return {
    id: m.id,
    slug: movieSlug(m.title, m.release_date),
    title: m.title,
    year: m.release_date ? new Date(m.release_date).getFullYear() : 0,
    rating: Math.round(m.vote_average * 10) / 10,
    poster: tmdbImg(m.poster_path, "w500"),
    backdrop: tmdbImg(m.backdrop_path, "w1280"),
    releaseDate: m.release_date,
    overview: m.overview,
    genres: (m.genre_ids ?? []).map((id) => GENRE_ID_TO_NAME[id]).filter(Boolean),
    countries: Array.isArray(m.origin_country) ? m.origin_country : [],
    language: m.original_language ?? "",
    votes: m.vote_count ?? 0,
  };
}


export async function tmdbFetch<T>(path: string, params: Record<string, string | number> = {}): Promise<T> {
  const url = new URL(`${TMDB}${path}`);
  url.searchParams.set("api_key", TMDB_KEY);
  url.searchParams.set("language", "en-US");
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, String(v));
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`TMDB ${res.status}`);
  return res.json() as Promise<T>;
}

async function fetchOmdb(imdbId: string) {
  try {
    const res = await fetch(`https://www.omdbapi.com/?i=${imdbId}&apikey=${OMDB_KEY}&plot=full`);
    if (!res.ok) return null;
    const data = await res.json() as {
      Response?: string; imdbRating?: string; Metascore?: string;
      Awards?: string; BoxOffice?: string; Rated?: string; Runtime?: string; Plot?: string;
    };
    if (data.Response === "False") return null;
    return data;
  } catch { return null; }
}

// Best-YouTube-trailer selection: prefer official, prioritise "Official Trailer",
// then "Final Trailer", "Main Trailer", any Trailer, then any Teaser.
function pickTrailer(results: { key: string; site: string; type: string; name?: string; official?: boolean }[]) {
  const yt = results.filter((v) => v.site === "YouTube");
  const rank = (v: { type: string; name?: string; official?: boolean }) => {
    const n = (v.name ?? "").toLowerCase();
    let score = 0;
    if (v.type === "Trailer") score += 100;
    else if (v.type === "Teaser") score += 40;
    if (v.official) score += 30;
    if (n.includes("official trailer")) score += 25;
    else if (n.includes("final trailer")) score += 20;
    else if (n.includes("main trailer")) score += 15;
    else if (n.includes("trailer")) score += 10;
    return score;
  };
  yt.sort((a, b) => rank(b) - rank(a));
  return yt[0];
}

export async function buildDetail(id: number): Promise<MovieDetail> {
  const [detail, credits, videos] = await Promise.all([
    tmdbFetch<TMDBMovie & {
      tagline?: string; status?: string; budget?: number; revenue?: number; homepage?: string;
      production_companies?: { id: number; name: string; logo_path: string | null; origin_country: string }[];
      production_countries?: { iso_3166_1: string; name: string }[];
      spoken_languages?: { iso_639_1: string; english_name: string; name: string }[];
    }>(`/movie/${id}`),
    tmdbFetch<{
      cast: { id: number; name: string; character: string; order: number; profile_path: string | null }[];
      crew: { id: number; name: string; job: string; department: string; profile_path: string | null }[];
    }>(`/movie/${id}/credits`),
    tmdbFetch<{ results: { key: string; site: string; type: string; name?: string; official?: boolean }[] }>(`/movie/${id}/videos`),
  ]);

  const trailer = pickTrailer(videos.results);

  const dedupCrew = (jobs: string[]): CrewMember[] => {
    const seen = new Set<number>();
    return credits.crew
      .filter((c) => jobs.includes(c.job))
      .filter((c) => (seen.has(c.id) ? false : (seen.add(c.id), true)))
      .slice(0, 6)
      .map((c) => ({
        id: c.id, name: c.name, job: c.job,
        profile: tmdbImg(c.profile_path, "w200"),
        slug: personSlug(c.name, c.id),
      }));
  };

  const directorEntry = credits.crew.find((c) => c.job === "Director");
  const writers = dedupCrew(["Screenplay", "Writer", "Story", "Novel", "Author"]);
  const producers = dedupCrew(["Producer", "Executive Producer"]);

  const castDetailed: CastMember[] = credits.cast
    .slice()
    .sort((a, b) => a.order - b.order)
    .slice(0, 20)
    .map((c) => ({
      id: c.id, name: c.name, character: c.character || "",
      order: c.order,
      profile: tmdbImg(c.profile_path, "w300"),
      slug: personSlug(c.name, c.id),
    }));

  const omdb = detail.imdb_id ? await fetchOmdb(detail.imdb_id) : null;
  const runtimeMins = detail.runtime ?? 0;
  const runtime = runtimeMins
    ? `${Math.floor(runtimeMins / 60)}h ${runtimeMins % 60}m`
    : (omdb?.Runtime && omdb.Runtime !== "N/A" ? omdb.Runtime : "—");

  return {
    id: detail.id,
    slug: movieSlug(detail.title, detail.release_date),
    title: detail.title,
    year: detail.release_date ? new Date(detail.release_date).getFullYear() : 0,
    rating: omdb?.imdbRating && omdb.imdbRating !== "N/A"
      ? parseFloat(omdb.imdbRating)
      : Math.round(detail.vote_average * 10) / 10,
    poster: tmdbImg(detail.poster_path, "w500"),
    backdrop: tmdbImg(detail.backdrop_path, "w1280"),
    releaseDate: detail.release_date,
    overview: detail.overview || omdb?.Plot || "",
    genres: detail.genres?.map((g) => g.name) ?? [],
    genreList: detail.genres?.map((g) => g.name) ?? [],
    tagline: detail.tagline,
    runtime,
    runtimeMinutes: runtimeMins,
    director: directorEntry?.name ?? "—",
    directorId: directorEntry?.id,
    directorProfile: directorEntry ? tmdbImg(directorEntry.profile_path, "w200") : "",
    directorSlug: directorEntry ? personSlug(directorEntry.name, directorEntry.id) : undefined,
    cast: castDetailed.slice(0, 8).map((c) => c.name),
    castDetailed,
    writers,
    producers,
    youtubeId: trailer?.key ?? "",
    imdbId: detail.imdb_id ?? null,
    imdbRating: omdb?.imdbRating,
    metascore: omdb?.Metascore,
    awards: omdb?.Awards,
    boxOffice: omdb?.BoxOffice,
    rated: omdb?.Rated,
    status: detail.status,
    budget: detail.budget,
    revenue: detail.revenue,
    productionCompanies: (detail.production_companies ?? []).map((p) => ({
      id: p.id, name: p.name,
      logo: tmdbImg(p.logo_path, "w200"),
      origin_country: p.origin_country,
    })),
    productionCountries: detail.production_countries ?? [],
    spokenLanguages: detail.spoken_languages ?? [],
    homepage: detail.homepage,
  };
}

export async function buildPerson(id: number): Promise<PersonDetail> {
  const [person, credits] = await Promise.all([
    tmdbFetch<{
      id: number; name: string; biography: string; birthday: string | null;
      deathday: string | null; place_of_birth: string | null; profile_path: string | null;
      known_for_department: string | null; homepage: string | null;
    }>(`/person/${id}`),
    tmdbFetch<{
      cast: (TMDBMovie & { character?: string })[];
      crew: (TMDBMovie & { job?: string; department?: string })[];
    }>(`/person/${id}/movie_credits`),
  ]);

  const dedup = (list: TMDBMovie[]) => {
    const seen = new Set<number>();
    return list.filter((m) => (seen.has(m.id) ? false : (seen.add(m.id), true)));
  };

  const today = new Date().toISOString().slice(0, 10);
  const acted = dedup(credits.cast)
    .filter((m) => m.poster_path)
    .sort((a, b) => (b.release_date || "").localeCompare(a.release_date || ""))
    .map(adapt);
  const directed = dedup((credits.crew || []).filter((c) => c.job === "Director"))
    .filter((m) => m.poster_path)
    .sort((a, b) => (b.release_date || "").localeCompare(a.release_date || ""))
    .map(adapt);
  const filmography = acted;
  const upcoming = [...acted, ...directed]
    .filter((m) => m.releaseDate && m.releaseDate > today)
    .sort((a, b) => a.releaseDate.localeCompare(b.releaseDate));

  return {
    id: person.id,
    slug: personSlug(person.name, person.id),
    name: person.name,
    biography: person.biography || "",
    birthday: person.birthday,
    deathday: person.deathday,
    placeOfBirth: person.place_of_birth,
    profile: tmdbImg(person.profile_path, "w500"),
    knownFor: person.known_for_department || "Acting",
    filmography: filmography.slice(0, 24),
    upcoming: upcoming.slice(0, 12),
    directed: directed.slice(0, 24),
    homepage: person.homepage || undefined,
  };
}

// ── RELEASE CALENDAR ───────────────────────────────────────────────
// Shared by the calendar server fn and the /releases.xml RSS feed.

export type CalendarMonth = { month: number; movies: LiveMovie[] };

const CAL_CACHE_VERSION = "v2";

/** TTL depends on how "live" the year is: past years barely change. */
export function calendarTtlMs(year: number): number {
  const now = new Date().getUTCFullYear();
  if (year < now) return 30 * 24 * 60 * 60 * 1000; // 30d
  if (year > now) return 12 * 60 * 60 * 1000; // 12h
  return 6 * 60 * 60 * 1000; // 6h for the current year
}

export async function buildCalendar(year: number): Promise<CalendarMonth[]> {
  const pages = [1, 2, 3, 4, 5, 6, 7, 8];
  const results = await Promise.all(
    pages.map((page) =>
      tmdbFetch<{ results: TMDBMovie[] }>("/discover/movie", {
        "primary_release_date.gte": `${year}-01-01`,
        "primary_release_date.lte": `${year}-12-31`,
        sort_by: "popularity.desc",
        include_adult: "false",
        page,
      }).catch(() => ({ results: [] as TMDBMovie[] })),
    ),
  );

  const seen = new Set<number>();
  const buckets = new Map<number, LiveMovie[]>();
  for (const r of results) {
    for (const m of r.results ?? []) {
      if (!m.release_date || seen.has(m.id)) continue;
      const month = Number(m.release_date.slice(5, 7));
      if (!month) continue;
      seen.add(m.id);
      const list = buckets.get(month) ?? [];
      list.push(adapt(m));
      buckets.set(month, list);
    }
  }

  return Array.from(buckets.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([month, movies]) => ({
      month,
      movies: movies.sort((a, b) => a.releaseDate.localeCompare(b.releaseDate)),
    }));
}

/**
 * Stable cache key per year (no day suffix — that used to create a new row
 * every day). Serves stale data if TMDB is unreachable.
 */
export async function getCalendarCached(year: number): Promise<CalendarMonth[]> {
  const cacheKey = `calendar:${CAL_CACHE_VERSION}:${year}`;
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

  const { data: cached } = await supabaseAdmin
    .from("tmdb_cache").select("payload, last_fetched")
    .eq("cache_key", cacheKey).maybeSingle();

  const stale = cached ? (cached.payload as unknown as CalendarMonth[]) : null;
  if (cached && Date.now() - new Date(cached.last_fetched).getTime() < calendarTtlMs(year)) {
    return stale ?? [];
  }

  try {
    const payload = await buildCalendar(year);
    if (!payload.length && stale?.length) return stale;
    await supabaseAdmin.from("tmdb_cache").upsert({
      cache_key: cacheKey,
      kind: "calendar",
      payload: payload as unknown as never,
      last_fetched: new Date().toISOString(),
    });
    return payload;
  } catch (err) {
    console.error("[tmdb-cache] calendar failed", year, err);
    return stale ?? [];
  }
}
