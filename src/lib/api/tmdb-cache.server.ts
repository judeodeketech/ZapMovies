// Server-only helpers used by tmdb-cache.functions.ts.
// Kept in a .server.ts file so the TanStack server-fn splitter can safely
// reference these from inside .handler() bodies without leaking to the client.

const TMDB_KEY = "87f56df86185e5f758dbbceba2c174e5";
const OMDB_KEY = "c73d768a";
const TMDB = "https://api.themoviedb.org/3";
const SITE_IMG = "https://zapmovies.lovable.app/api/public/img";

/** Build a poster/backdrop URL served from our own domain (see routes/api/public/img.$). */
export const tmdbImageUrl = (path: string | null | undefined, size = "w500") => {
  if (!path) return "";
  if (path.startsWith("http")) return path;
  const file = path.replace(/^\//, "");
  return `${SITE_IMG}/${size}/${file}`;
};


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
  tmdbImageUrl(path, size);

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

const CAL_CACHE_VERSION = "v3";
const MAX_PAGES_PER_MONTH = 8; // up to 160 releases per month

/** TTL depends on how "live" the year is: past years barely change. */
export function calendarTtlMs(year: number): number {
  const now = new Date().getUTCFullYear();
  if (year < now) return 30 * 24 * 60 * 60 * 1000; // 30d
  if (year > now) return 6 * 60 * 60 * 1000; // 6h
  return 60 * 60 * 1000; // 1h for the current year — near real time
}

function lastDay(year: number, month: number) {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

async function fetchMonth(year: number, month: number, country?: string): Promise<LiveMovie[]> {
  const mm = String(month).padStart(2, "0");
  const gte = `${year}-${mm}-01`;
  const lte = `${year}-${mm}-${String(lastDay(year, month)).padStart(2, "0")}`;
  const base: Record<string, string | number> = {
    "primary_release_date.gte": gte,
    "primary_release_date.lte": lte,
    sort_by: "popularity.desc",
    include_adult: "false",
    include_video: "false",
  };
  if (country) base["with_origin_country"] = country;

  const first = await tmdbFetch<{ results: TMDBMovie[]; total_pages: number }>(
    "/discover/movie",
    { ...base, page: 1 },
  ).catch(() => ({ results: [] as TMDBMovie[], total_pages: 0 }));

  const totalPages = Math.min(first.total_pages ?? 1, MAX_PAGES_PER_MONTH);
  const rest = await Promise.all(
    Array.from({ length: Math.max(0, totalPages - 1) }, (_, i) =>
      tmdbFetch<{ results: TMDBMovie[] }>("/discover/movie", { ...base, page: i + 2 })
        .catch(() => ({ results: [] as TMDBMovie[] })),
    ),
  );

  const seen = new Set<number>();
  const out: LiveMovie[] = [];
  for (const page of [first, ...rest]) {
    for (const m of page.results ?? []) {
      if (!m.release_date || seen.has(m.id)) continue;
      seen.add(m.id);
      out.push(adapt(m));
    }
  }
  return out.sort((a, b) => a.releaseDate.localeCompare(b.releaseDate));
}

export async function buildCalendar(year: number, country?: string): Promise<CalendarMonth[]> {
  const months = Array.from({ length: 12 }, (_, i) => i + 1);
  const results: CalendarMonth[] = [];
  // Batch by quarters so we never fire 96 requests at once.
  for (let i = 0; i < months.length; i += 3) {
    const batch = months.slice(i, i + 3);
    const fetched = await Promise.all(
      batch.map(async (month) => ({ month, movies: await fetchMonth(year, month, country) })),
    );
    results.push(...fetched);
  }
  return results.filter((m) => m.movies.length > 0);
}

/**
 * Stable cache key per year (+ optional country). Serves stale data if TMDB
 * is unreachable.
 */
export async function getCalendarCached(year: number, country?: string): Promise<CalendarMonth[]> {
  const cc = (country ?? "").toUpperCase();
  const cacheKey = `calendar:${CAL_CACHE_VERSION}:${year}${cc ? `:${cc}` : ""}`;
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

  const { data: cached } = await supabaseAdmin
    .from("tmdb_cache").select("payload, last_fetched")
    .eq("cache_key", cacheKey).maybeSingle();

  const stale = cached ? (cached.payload as unknown as CalendarMonth[]) : null;
  if (cached && Date.now() - new Date(cached.last_fetched).getTime() < calendarTtlMs(year)) {
    return stale ?? [];
  }

  try {
    const payload = await buildCalendar(year, cc || undefined);
    if (!payload.length && stale?.length) return stale;
    await supabaseAdmin.from("tmdb_cache").upsert({
      cache_key: cacheKey,
      kind: "calendar",
      payload: payload as unknown as never,
      last_fetched: new Date().toISOString(),
    });
    return payload;
  } catch (err) {
    console.error("[tmdb-cache] calendar failed", year, cc, err);
    return stale ?? [];
  }
}

// ── MOVIE RECOMMENDER ──────────────────────────────────────────────

export type RecommendFilters = {
  genres: string[];
  yearFrom: number;
  yearTo: number;
  minRating: number;
  country: string;
  language: string;
  maxRuntime: number;
  hiddenGems: boolean;
  sort: string;
  page: number;
};

const REC_TTL_MS = 6 * 60 * 60 * 1000;

export async function getRecommendationsCached(
  f: RecommendFilters,
): Promise<{ movies: LiveMovie[]; totalPages: number }> {
  const key = [
    "rec:v2",
    f.genres.join("+") || "any",
    `${f.yearFrom}-${f.yearTo}`,
    f.minRating,
    f.country || "any",
    f.language || "any",
    f.maxRuntime || 0,
    f.hiddenGems ? "gems" : "all",
    f.sort,
    f.page,
  ].join(":");

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: cached } = await supabaseAdmin
    .from("tmdb_cache").select("payload, last_fetched")
    .eq("cache_key", key).maybeSingle();

  const stale = cached ? (cached.payload as unknown as { movies: LiveMovie[]; totalPages: number }) : null;
  if (cached && Date.now() - new Date(cached.last_fetched).getTime() < REC_TTL_MS) {
    return stale ?? { movies: [], totalPages: 0 };
  }

  const params: Record<string, string | number> = {
    include_adult: "false",
    include_video: "false",
    sort_by: f.sort,
    page: f.page,
    "primary_release_date.gte": `${f.yearFrom}-01-01`,
    "primary_release_date.lte": `${f.yearTo}-12-31`,
    "vote_average.gte": f.minRating,
  };
  const ids = f.genres.map((g) => GENRE_NAME_TO_ID[g.toLowerCase()]).filter(Boolean);
  if (ids.length) params["with_genres"] = ids.join(",");
  if (f.country) params["with_origin_country"] = f.country.toUpperCase();
  if (f.language) params["with_original_language"] = f.language;
  if (f.maxRuntime) params["with_runtime.lte"] = f.maxRuntime;
  // Concert films and docs dominate high-rating/low-vote queries; exclude them
  // unless the user explicitly asks for those genres.
  const excluded = [99, 10402].filter((id) => !ids.includes(id));
  if (excluded.length) params["without_genres"] = excluded.join(",");
  if (f.hiddenGems) {
    // Well-reviewed but under-watched: enough votes to be trustworthy,
    // few enough that mainstream blockbusters drop out.
    params["vote_count.gte"] = 80;
    params["vote_count.lte"] = 4000;
  } else {
    params["vote_count.gte"] = 25;
  }

  try {
    const res = await tmdbFetch<{ results: TMDBMovie[]; total_pages: number }>("/discover/movie", params);
    const payload = {
      movies: (res.results ?? []).map(adapt),
      totalPages: Math.min(res.total_pages ?? 1, 500),
    };
    await supabaseAdmin.from("tmdb_cache").upsert({
      cache_key: key,
      kind: "recommend",
      payload: payload as unknown as never,
      last_fetched: new Date().toISOString(),
    });
    return payload;
  } catch (err) {
    console.error("[tmdb-cache] recommend failed", err);
    return stale ?? { movies: [], totalPages: 0 };
  }
}
