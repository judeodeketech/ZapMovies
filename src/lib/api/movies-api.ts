import { queryOptions } from "@tanstack/react-query";

const SITE_IMG = "https://zapmovies.lovable.app/api/public/img";

/** Build a poster/backdrop URL served from our own domain (see routes/api/public/img.$). */
export const tmdbImageUrl = (path: string | null | undefined, size = "w500") => {
  if (!path) return "";
  if (path.startsWith("http")) return path;
  const file = path.replace(/^\//, "");
  return `${SITE_IMG}/${size}/${file}`;
};


export const tmdbImg = (path: string | null | undefined, size: "w200" | "w300" | "w500" | "w780" | "w1280" | "original" = "w500") =>
  tmdbImageUrl(path, size);

export type TMDBMovie = {
  id: number;
  title: string;
  original_title?: string;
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
};

export type LiveMovie = {
  id: number;
  slug: string; // for routing — uses tmdb id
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

export const GENRE_NAME_TO_ID: Record<string, number> = {
  action: 28,
  adventure: 12,
  animation: 16,
  comedy: 35,
  crime: 80,
  documentary: 99,
  drama: 18,
  family: 10751,
  fantasy: 14,
  history: 36,
  horror: 27,
  music: 10402,
  mystery: 9648,
  romance: 10749,
  "sci-fi": 878,
  "science fiction": 878,
  thriller: 53,
  war: 10752,
  western: 37,
};

export const GENRE_ID_TO_NAME: Record<number, string> = Object.fromEntries(
  Object.entries(GENRE_NAME_TO_ID).map(([k, v]) => [v, k.replace(/\b\w/g, (c) => c.toUpperCase())])
);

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

export function movieSlug(title: string, releaseDate: string | undefined | null): string {
  const year = releaseDate ? new Date(releaseDate).getFullYear() : "";
  const base = slugify(title);
  return year ? `${base}-${year}` : base;
}

// All upstream TMDB / OMDb traffic now flows through Supabase-backed
// server functions in tmdb-cache.functions.ts. The query options below stay
// the same shape so route loaders / components don't need to change.
import {
  getCachedList,
  getCachedSearch,
  getCachedMovieById,
  getCachedMovieBySlug,
  getCachedDiscoverByGenre,
  getCachedPerson,
  getReleaseCalendar,
  getRecommendations,
} from "./tmdb-cache.functions";

/** Active content language (TMDB code). Set by the language switcher. */
let _contentLanguage = "en-US";
export function setContentLanguage(code: string) { _contentLanguage = code; }
export function contentLanguage() { return _contentLanguage; }

/** Countries with meaningful theatrical output — used by calendar + recommender filters. */
export const COUNTRIES: { code: string; name: string }[] = [
  { code: "US", name: "United States" },
  { code: "GB", name: "United Kingdom" },
  { code: "KR", name: "South Korea" },
  { code: "JP", name: "Japan" },
  { code: "IN", name: "India" },
  { code: "FR", name: "France" },
  { code: "DE", name: "Germany" },
  { code: "ES", name: "Spain" },
  { code: "IT", name: "Italy" },
  { code: "CN", name: "China" },
  { code: "HK", name: "Hong Kong" },
  { code: "CA", name: "Canada" },
  { code: "AU", name: "Australia" },
  { code: "BR", name: "Brazil" },
  { code: "MX", name: "Mexico" },
  { code: "NG", name: "Nigeria" },
  { code: "KE", name: "Kenya" },
  { code: "ZA", name: "South Africa" },
  { code: "SE", name: "Sweden" },
  { code: "DK", name: "Denmark" },
  { code: "NO", name: "Norway" },
  { code: "PL", name: "Poland" },
  { code: "TR", name: "Turkey" },
  { code: "TH", name: "Thailand" },
  { code: "PH", name: "Philippines" },
  { code: "ID", name: "Indonesia" },
  { code: "AR", name: "Argentina" },
  { code: "RU", name: "Russia" },
  { code: "IE", name: "Ireland" },
  { code: "NZ", name: "New Zealand" },
  // Asia-Pacific coverage for the release calendar
  { code: "TW", name: "Taiwan" },
  { code: "SG", name: "Singapore" },
  { code: "MY", name: "Malaysia" },
  { code: "VN", name: "Vietnam" },
  { code: "PK", name: "Pakistan" },
  { code: "BD", name: "Bangladesh" },
  { code: "LK", name: "Sri Lanka" },
  { code: "NP", name: "Nepal" },
  { code: "MM", name: "Myanmar" },
  { code: "KH", name: "Cambodia" },
  { code: "LA", name: "Laos" },
  { code: "MN", name: "Mongolia" },
  { code: "KZ", name: "Kazakhstan" },
  { code: "UZ", name: "Uzbekistan" },
  { code: "IR", name: "Iran" },
  { code: "IQ", name: "Iraq" },
  { code: "IL", name: "Israel" },
  { code: "SA", name: "Saudi Arabia" },
  { code: "AE", name: "United Arab Emirates" },
  { code: "QA", name: "Qatar" },
  { code: "JO", name: "Jordan" },
  { code: "LB", name: "Lebanon" },
  { code: "GE", name: "Georgia" },
  { code: "AM", name: "Armenia" },
  { code: "AZ", name: "Azerbaijan" },
  { code: "BT", name: "Bhutan" },
  { code: "MV", name: "Maldives" },
  { code: "BN", name: "Brunei" },
  { code: "AF", name: "Afghanistan" },
].sort((a, b) => a.name.localeCompare(b.name));

/** Original-language options (ISO 639-1) for calendar + recommender filters. */
export const ORIGINAL_LANGUAGES: { code: string; name: string }[] = [
  { code: "en", name: "English" }, { code: "ko", name: "Korean" }, { code: "ja", name: "Japanese" },
  { code: "zh", name: "Chinese" }, { code: "cn", name: "Cantonese" }, { code: "hi", name: "Hindi" },
  { code: "ta", name: "Tamil" }, { code: "te", name: "Telugu" }, { code: "ml", name: "Malayalam" },
  { code: "kn", name: "Kannada" }, { code: "bn", name: "Bengali" }, { code: "mr", name: "Marathi" },
  { code: "pa", name: "Punjabi" }, { code: "ur", name: "Urdu" }, { code: "th", name: "Thai" },
  { code: "vi", name: "Vietnamese" }, { code: "id", name: "Indonesian" }, { code: "ms", name: "Malay" },
  { code: "tl", name: "Filipino" }, { code: "my", name: "Burmese" }, { code: "km", name: "Khmer" },
  { code: "lo", name: "Lao" }, { code: "ne", name: "Nepali" }, { code: "si", name: "Sinhala" },
  { code: "mn", name: "Mongolian" }, { code: "kk", name: "Kazakh" }, { code: "uz", name: "Uzbek" },
  { code: "fa", name: "Persian" }, { code: "ar", name: "Arabic" }, { code: "he", name: "Hebrew" },
  { code: "tr", name: "Turkish" }, { code: "ka", name: "Georgian" }, { code: "hy", name: "Armenian" },
  { code: "az", name: "Azerbaijani" }, { code: "es", name: "Spanish" }, { code: "fr", name: "French" },
  { code: "de", name: "German" }, { code: "it", name: "Italian" }, { code: "pt", name: "Portuguese" },
  { code: "ru", name: "Russian" }, { code: "uk", name: "Ukrainian" }, { code: "pl", name: "Polish" },
  { code: "nl", name: "Dutch" }, { code: "sv", name: "Swedish" }, { code: "da", name: "Danish" },
  { code: "no", name: "Norwegian" }, { code: "fi", name: "Finnish" }, { code: "is", name: "Icelandic" },
  { code: "cs", name: "Czech" }, { code: "sk", name: "Slovak" }, { code: "hu", name: "Hungarian" },
  { code: "ro", name: "Romanian" }, { code: "bg", name: "Bulgarian" }, { code: "el", name: "Greek" },
  { code: "sr", name: "Serbian" }, { code: "hr", name: "Croatian" }, { code: "sw", name: "Swahili" },
  { code: "am", name: "Amharic" }, { code: "yo", name: "Yoruba" }, { code: "zu", name: "Zulu" },
  { code: "af", name: "Afrikaans" }, { code: "ca", name: "Catalan" }, { code: "eu", name: "Basque" },
].sort((a, b) => a.name.localeCompare(b.name));

export const languageName = (code: string) =>
  ORIGINAL_LANGUAGES.find((l) => l.code === code)?.name ?? code.toUpperCase();

export const countryName = (code: string) =>
  COUNTRIES.find((c) => c.code === code)?.name ?? code;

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

export const recommendationsQuery = (f: RecommendFilters) =>
  queryOptions({
    queryKey: ["tmdb", "recommend", f],
    queryFn: () =>
      getRecommendations({ data: f }) as Promise<{ movies: LiveMovie[]; totalPages: number }>,
    staleTime: 30 * 60 * 1000,
  });

export const discoverByGenrePageQuery = (genreSlug: string, page: number) =>
  queryOptions({
    queryKey: ["tmdb", "discover", genreSlug, page],
    queryFn: () => getCachedDiscoverByGenre({ data: { genre: genreSlug, page } }),
    staleTime: 60 * 60 * 1000,
  });

export const releaseCalendarQuery = (year: number, country = "") =>
  queryOptions({
    queryKey: ["tmdb", "calendar", year, country],
    queryFn: () =>
      getReleaseCalendar({ data: { year, ...(country ? { country } : {}) } }) as Promise<
        { month: number; movies: LiveMovie[] }[]
      >,
    staleTime: 60 * 60 * 1000,
  });

// Trending — refreshed daily
export const trendingQuery = () =>
  queryOptions({
    queryKey: ["tmdb", "trending", "day"],
    queryFn: () => getCachedList({ data: { kind: "trending_day" } }) as Promise<LiveMovie[]>,
    staleTime: 6 * 60 * 60 * 1000,
  });

// Trending This Week — refreshed weekly
export const trendingWeekQuery = () =>
  queryOptions({
    queryKey: ["tmdb", "trending", "week", contentLanguage()],
    queryFn: () => getCachedList({ data: { kind: "trending", lang: contentLanguage() } }) as Promise<LiveMovie[]>,
    staleTime: 12 * 60 * 60 * 1000,
  });

// This week's calendar-week releases
export const thisWeekQuery = () =>
  queryOptions({
    queryKey: ["tmdb", "this_week", contentLanguage()],
    queryFn: () => getCachedList({ data: { kind: "this_week", lang: contentLanguage() } }) as Promise<LiveMovie[]>,
    staleTime: 6 * 60 * 60 * 1000,
  });

export const popularQuery = () =>
  queryOptions({
    queryKey: ["tmdb", "popular", contentLanguage()],
    queryFn: () => getCachedList({ data: { kind: "popular", lang: contentLanguage() } }) as Promise<LiveMovie[]>,
    staleTime: 60 * 60 * 1000,
  });

export const upcomingQuery = () =>
  queryOptions({
    queryKey: ["tmdb", "upcoming", contentLanguage()],
    queryFn: () => getCachedList({ data: { kind: "upcoming", lang: contentLanguage() } }) as Promise<LiveMovie[]>,
    staleTime: 60 * 60 * 1000,
  });

export const nowPlayingQuery = () =>
  queryOptions({
    queryKey: ["tmdb", "now_playing", contentLanguage()],
    queryFn: () => getCachedList({ data: { kind: "now_playing", lang: contentLanguage() } }) as Promise<LiveMovie[]>,
    staleTime: 60 * 60 * 1000,
  });

export const topRatedQuery = () =>
  queryOptions({
    queryKey: ["tmdb", "top_rated", contentLanguage()],
    queryFn: () => getCachedList({ data: { kind: "top_rated", lang: contentLanguage() } }) as Promise<LiveMovie[]>,
    staleTime: 60 * 60 * 1000,
  });

export const byGenreQuery = (genreSlug: string) =>
  queryOptions({
    queryKey: ["tmdb", "genre", genreSlug, contentLanguage()],
    queryFn: () => getCachedList({ data: { kind: "genre", genre: genreSlug, lang: contentLanguage() } }) as Promise<LiveMovie[]>,
    staleTime: 60 * 60 * 1000,
  });

// Detail types (structural — no runtime imports from server-only file)
export type CastMember = { id: number; name: string; character: string; order: number; profile: string; slug: string };
export type CrewMember = { id: number; name: string; job: string; profile: string; slug: string };
export type ProductionCompany = { id: number; name: string; logo: string; origin_country: string };
export type MovieDetail = LiveMovie & {
  tagline?: string;
  runtime: string;
  runtimeMinutes: number;
  director: string;
  directorId?: number;
  directorProfile?: string;
  directorSlug?: string;
  cast: string[];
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
  directed: LiveMovie[];
  homepage?: string;
};


export const movieDetailQuery = (id: string | number) =>
  queryOptions({
    queryKey: ["tmdb", "detail", String(id)],
    queryFn: async () => normalizeDetail((await getCachedMovieById({ data: { id } })) as MovieDetail),
    staleTime: 6 * 60 * 60 * 1000,
  });

export const WATCH_ONLINE_URL = "https://avouchlawsrethink.com/eqswqe6k?key=af213d34484d28ef20b1d344801a0de1";

export const searchMoviesQuery = (query: string) =>
  queryOptions({
    queryKey: ["tmdb", "search", query, contentLanguage()],
    queryFn: async () => {
      if (!query || query.trim().length < 2) return [] as LiveMovie[];
      return (await getCachedSearch({ data: { query: query.trim(), lang: contentLanguage() } })) as LiveMovie[];
    },
    staleTime: 5 * 60 * 1000,
  });

const asArray = <T,>(value: T[] | null | undefined): T[] => (Array.isArray(value) ? value : []);

function normalizeDetail(m: MovieDetail): MovieDetail {
  return {
    ...m,
    genres: asArray(m.genres),
    genreList: asArray(m.genreList).length ? asArray(m.genreList) : asArray(m.genres),
    cast: asArray(m.cast),
    castDetailed: asArray(m.castDetailed),
    writers: asArray(m.writers),
    producers: asArray(m.producers),
    productionCompanies: asArray(m.productionCompanies),
    productionCountries: asArray(m.productionCountries),
    spokenLanguages: asArray(m.spokenLanguages),
  };
}

export const movieBySlugQuery = (slug: string) =>
  queryOptions({
    queryKey: ["tmdb", "by-slug", slug],
    queryFn: async () => normalizeDetail((await getCachedMovieBySlug({ data: { slug } })) as MovieDetail),
    staleTime: 6 * 60 * 60 * 1000,
  });

export const personBySlugQuery = (slug: string) =>
  queryOptions({
    queryKey: ["tmdb", "person", slug],
    queryFn: () => getCachedPerson({ data: { slug } }) as Promise<PersonDetail>,
    staleTime: 6 * 60 * 60 * 1000,
  });


