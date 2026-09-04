/**
 * Centralised streaming platform configuration.
 * Client-safe: imported by both routes and server functions.
 * Can later be moved to the database without changing page components.
 */
export type StreamingPlatform = {
  id: string;
  name: string;
  slug: string;
  providerId: number;   // TMDB watch-provider id
  logo: string;         // TMDB provider logo path
  color: string;        // brand accent used for the badge only
  description: string;
  website: string;
  active: boolean;
  order: number;
  /** Default TMDB watch_region for this platform's listings. */
  defaultRegion: string;
  seoTitle: string;
  seoDescription: string;
};

const img = (p: string) => `https://zapmovies.lovable.app/api/public/img/original${p}`;

export const streamingPlatforms: StreamingPlatform[] = [
  {
    id: "netflix", name: "Netflix", slug: "netflix", providerId: 8,
    logo: img("/pbpMk2JmcoNnQwx5JGpXngfoWtp.jpg"), color: "#e50914",
    description: "Netflix carries a huge catalogue of original films, series and licensed movies that changes every month.",
    website: "https://www.netflix.com", active: true, order: 1, defaultRegion: "US",
    seoTitle: "Netflix Movies & Shows: New, Popular & Upcoming",
    seoDescription: "Browse Netflix movies and shows — new releases, trending titles, popular picks, upcoming films and Netflix movies by genre, country and year.",
  },
  {
    id: "prime", name: "Amazon Prime Video", slug: "amazon-prime-video", providerId: 9,
    logo: img("/pvske1MyAoymrs5bguRfVqYiM9a.jpg"), color: "#00a8e1",
    description: "Prime Video mixes Amazon Originals with a deep library of films included with a Prime membership.",
    website: "https://www.primevideo.com", active: true, order: 2, defaultRegion: "US",
    seoTitle: "Prime Video Movies & Shows: New, Popular & Upcoming",
    seoDescription: "Find movies and shows on Amazon Prime Video — what's new this month, trending titles, popular films, upcoming releases and Prime Video movies by genre.",
  },
  {
    id: "disney", name: "Disney+", slug: "disney-plus", providerId: 337,
    logo: img("/97yvRBw1GzX7fXprcF80er19ot.jpg"), color: "#113ccf",
    description: "Disney+ is home to Disney, Pixar, Marvel, Star Wars and National Geographic titles.",
    website: "https://www.disneyplus.com", active: true, order: 3, defaultRegion: "US",
    seoTitle: "Disney Plus Movies & Shows: New, Popular & Upcoming",
    seoDescription: "Discover Disney+ movies and shows — new releases, trending and popular titles, upcoming films and Disney Plus movies by genre and year.",
  },
  {
    id: "max", name: "Max", slug: "max", providerId: 1899,
    logo: img("/6Q3ZYUNA9Hsgj6iWnVsw2gR5V6z.jpg"), color: "#0046ff",
    description: "Max brings together HBO series, Warner Bros. films and a broad movie library.",
    website: "https://www.max.com", active: true, order: 4, defaultRegion: "US",
    seoTitle: "Max Movies & Shows: New, Popular & Upcoming",
    seoDescription: "Browse movies and shows on Max — new arrivals, trending titles, popular HBO and Warner films, upcoming releases and Max movies by genre.",
  },
  {
    id: "hulu", name: "Hulu", slug: "hulu", providerId: 15,
    logo: img("/pqUTCleNUiTLAVlelGxUgWn1ELh.jpg"), color: "#1ce783",
    description: "Hulu combines next-day TV, Hulu Originals and a rotating film catalogue in the US.",
    website: "https://www.hulu.com", active: true, order: 5, defaultRegion: "US",
    seoTitle: "Hulu Movies & Shows: New, Popular & Upcoming",
    seoDescription: "See what's on Hulu — new movies this month, trending titles, popular films, upcoming releases and Hulu movies by genre and year.",
  },
  {
    id: "paramount", name: "Paramount+", slug: "paramount-plus", providerId: 531,
    logo: img("/h5DcR0J2EESLitnhR8xLG1QymTE.jpg"), color: "#0064ff",
    description: "Paramount+ carries Paramount Pictures films, Showtime titles and originals.",
    website: "https://www.paramountplus.com", active: true, order: 6, defaultRegion: "US",
    seoTitle: "Paramount Plus Movies & Shows: New, Popular & Upcoming",
    seoDescription: "Explore Paramount+ movies and shows — new releases, trending titles, popular films, upcoming movies and Paramount Plus movies by genre.",
  },
  {
    id: "appletv", name: "Apple TV+", slug: "apple-tv-plus", providerId: 350,
    logo: img("/6uhKBfmtzFqOcLousHwZuzcrScK.jpg"), color: "#000000",
    description: "Apple TV+ is an originals-first service with a small but highly rated film slate.",
    website: "https://tv.apple.com", active: true, order: 7, defaultRegion: "US",
    seoTitle: "Apple TV Plus Movies & Shows: New, Popular & Upcoming",
    seoDescription: "Browse Apple TV+ movies and shows — new originals, trending titles, popular films, upcoming releases and Apple TV Plus movies by genre.",
  },
  {
    id: "peacock", name: "Peacock", slug: "peacock", providerId: 386,
    logo: img("/8VCV78prwd9QzZnEm0ReO6bERDa.jpg"), color: "#f6ae2d",
    description: "Peacock streams Universal films, NBC series and Peacock Originals in the US.",
    website: "https://www.peacocktv.com", active: true, order: 8, defaultRegion: "US",
    seoTitle: "Peacock Movies & Shows: New, Popular & Upcoming",
    seoDescription: "Find Peacock movies and shows — new this month, trending picks, popular Universal films, upcoming titles and Peacock movies by genre.",
  },
  {
    id: "tubi", name: "Tubi", slug: "tubi", providerId: 73,
    logo: img("/9WHfLnQsuGWljBFwbG5EM8QuHIm.jpg"), color: "#fa382f",
    description: "Tubi is a free, ad-supported service with thousands of catalogue films.",
    website: "https://tubitv.com", active: true, order: 9, defaultRegion: "US",
    seoTitle: "Tubi Movies: Free Movies & Shows to Watch",
    seoDescription: "Browse free movies on Tubi — trending titles, popular free films, new additions and Tubi movies by genre, all ad-supported and free to stream.",
  },
  {
    id: "pluto", name: "Pluto TV", slug: "pluto-tv", providerId: 300,
    logo: img("/AjS8cFrHZLxpAaMEg8pcaxu5rgB.jpg"), color: "#ffe000",
    description: "Pluto TV offers free live channels and an on-demand film library.",
    website: "https://pluto.tv", active: true, order: 10, defaultRegion: "US",
    seoTitle: "Pluto TV Movies: Free Movies to Watch Online",
    seoDescription: "Discover free movies on Pluto TV — popular titles, trending films, new additions and Pluto TV movies by genre, free with ads.",
  },
  {
    id: "crunchyroll", name: "Crunchyroll", slug: "crunchyroll", providerId: 283,
    logo: img("/8Gt1iClBlzTeQs8WQm8UrCoIxnQ.jpg"), color: "#f47521",
    description: "Crunchyroll specialises in anime films and series, including simulcast seasons.",
    website: "https://www.crunchyroll.com", active: true, order: 11, defaultRegion: "US",
    seoTitle: "Crunchyroll Anime Movies & Series to Watch",
    seoDescription: "Browse anime on Crunchyroll — popular anime movies, trending series, new releases and upcoming anime films with ratings and trailers.",
  },
  {
    id: "viki", name: "Rakuten Viki", slug: "viki", providerId: 344,
    logo: img("/6yg0mGb2C3qN9d2Mv9YEqLYcAKB.jpg"), color: "#33b3a6",
    description: "Viki focuses on Korean, Chinese and Japanese dramas and films with fan subtitles.",
    website: "https://www.viki.com", active: true, order: 12, defaultRegion: "US",
    seoTitle: "Viki Korean Dramas & Asian Movies to Watch",
    seoDescription: "Find Korean dramas and Asian movies on Viki — popular K-dramas, trending titles, new releases and Viki movies by genre.",
  },
  {
    id: "iqiyi", name: "iQIYI", slug: "iqiyi", providerId: 260,
    logo: img("/tVFbjOFBFTVzJIFvFfMSJUZWzGB.jpg"), color: "#00be06",
    description: "iQIYI streams Chinese dramas, films and originals across Asia.",
    website: "https://www.iq.com", active: true, order: 13, defaultRegion: "SG",
    seoTitle: "iQIYI Movies & Dramas to Watch Online",
    seoDescription: "Browse iQIYI movies and dramas — popular Chinese films, trending titles, new releases and iQIYI movies by genre.",
  },
  {
    id: "wetv", name: "WeTV", slug: "wetv", providerId: 1855,
    logo: img("/lHXngLzYVwmDL3nGCUnzUCTL2yz.jpg"), color: "#00c9a7",
    description: "WeTV carries Chinese and Southeast Asian dramas, films and variety content.",
    website: "https://wetv.vip", active: true, order: 14, defaultRegion: "SG",
    seoTitle: "WeTV Movies & Dramas to Watch Online",
    seoDescription: "Discover WeTV movies and dramas — popular Asian films, trending series, new releases and WeTV titles by genre.",
  },
  {
    id: "viu", name: "Viu", slug: "viu", providerId: 158,
    logo: img("/dCPnCkNbXHiPeGDNQNEDbmnnGgP.jpg"), color: "#ffd500",
    description: "Viu streams Korean and Asian dramas and films across Asia, Africa and the Middle East.",
    website: "https://www.viu.com", active: true, order: 15, defaultRegion: "SG",
    seoTitle: "Viu Movies & Korean Dramas to Watch Online",
    seoDescription: "Browse Viu movies and Korean dramas — popular titles, trending Asian films, new releases and Viu movies by genre.",
  },
  {
    id: "mubi", name: "MUBI", slug: "mubi", providerId: 11,
    logo: img("/fj9Y8iIMFUC6952HwxbGixTQPb7.jpg"), color: "#001489",
    description: "MUBI is a curated service for arthouse, festival and world cinema.",
    website: "https://mubi.com", active: true, order: 16, defaultRegion: "US",
    seoTitle: "MUBI Movies: Curated Arthouse Films to Watch",
    seoDescription: "Explore MUBI movies — curated arthouse and world cinema, popular titles, new additions and MUBI films by genre.",
  },
  {
    id: "shudder", name: "Shudder", slug: "shudder", providerId: 99,
    logo: img("/8w14SNfIYyOGpXvhCH7Rl3ZAWEz.jpg"), color: "#ff0000",
    description: "Shudder is a horror-first service with genre originals and cult classics.",
    website: "https://www.shudder.com", active: true, order: 17, defaultRegion: "US",
    seoTitle: "Shudder Horror Movies: Best Scary Films to Watch",
    seoDescription: "Browse Shudder horror movies — the scariest films streaming, trending horror, new additions and Shudder titles by subgenre.",
  },
  {
    id: "britbox", name: "BritBox", slug: "britbox", providerId: 151,
    logo: img("/8ZFrK1Bz0BbGpJyzAT1LzMKdaVo.jpg"), color: "#0a1a4a",
    description: "BritBox streams British films, dramas and comedy from the BBC and ITV archives.",
    website: "https://www.britbox.com", active: true, order: 18, defaultRegion: "US",
    seoTitle: "BritBox Movies & British Shows to Watch",
    seoDescription: "Find British movies and shows on BritBox — popular titles, new additions, trending dramas and BritBox films by genre.",
  },
  {
    id: "amcplus", name: "AMC+", slug: "amc-plus", providerId: 526,
    logo: img("/lZWQjWNM4WsIcaJKlyaYxwEwtqA.jpg"), color: "#c9302c",
    description: "AMC+ bundles AMC series with Shudder, Sundance Now and IFC film selections.",
    website: "https://www.amcplus.com", active: true, order: 19, defaultRegion: "US",
    seoTitle: "AMC Plus Movies & Shows to Watch",
    seoDescription: "Browse AMC+ movies and shows — popular titles, trending films, new additions and AMC Plus movies by genre.",
  },
  {
    id: "starz", name: "STARZ", slug: "starz", providerId: 43,
    logo: img("/economics.jpg"), color: "#000000",
    description: "STARZ carries recent theatrical films and premium original series.",
    website: "https://www.starz.com", active: true, order: 20, defaultRegion: "US",
    seoTitle: "Starz Movies & Shows: New and Popular Titles",
    seoDescription: "See what's on Starz — new movies, popular films, trending titles, upcoming releases and Starz movies by genre.",
  },
  {
    id: "mgmplus", name: "MGM+", slug: "mgm-plus", providerId: 34,
    logo: img("/fbDACYFEKjNwmnpjbtURmIRmwHz.jpg"), color: "#b8860b",
    description: "MGM+ streams the MGM film library alongside premium originals.",
    website: "https://www.mgmplus.com", active: true, order: 21, defaultRegion: "US",
    seoTitle: "MGM Plus Movies & Shows to Watch",
    seoDescription: "Browse MGM+ movies — popular films, new additions, trending titles and MGM Plus movies by genre and year.",
  },
  {
    id: "plex", name: "Plex", slug: "plex", providerId: 538,
    logo: img("/dCPnCkNbXHiPeGDNQNEDbmnnGgP.jpg"), color: "#e5a00d",
    description: "Plex offers a free ad-supported film catalogue alongside its media player.",
    website: "https://watch.plex.tv", active: true, order: 22, defaultRegion: "US",
    seoTitle: "Plex Free Movies to Watch Online",
    seoDescription: "Discover free movies on Plex — popular free films, trending titles, new additions and Plex movies by genre.",
  },
  {
    id: "showmax", name: "Showmax", slug: "showmax", providerId: 55,
    logo: img("/6IPjnLnAqCLVBjKHNQpZ8B6ntG.jpg"), color: "#ff0d5b",
    description: "Showmax streams African originals, films and international series across Africa.",
    website: "https://www.showmax.com", active: true, order: 23, defaultRegion: "ZA",
    seoTitle: "Showmax Movies & Shows to Watch in Africa",
    seoDescription: "Browse Showmax movies and shows — African films, popular titles, trending series, new releases and Showmax movies by genre.",
  },
  {
    id: "vix", name: "ViX", slug: "vix", providerId: 457,
    logo: img("/2ilAHrhLLTLhVFCPzp1Ib3ZTQ8n.jpg"), color: "#ff5c00",
    description: "ViX carries Spanish-language films, telenovelas and originals.",
    website: "https://vix.com", active: true, order: 24, defaultRegion: "MX",
    seoTitle: "ViX Movies & Spanish-Language Shows to Watch",
    seoDescription: "Find ViX movies and shows — popular Spanish-language films, trending titles, new releases and ViX movies by genre.",
  },
];

export const activePlatforms = () =>
  streamingPlatforms.filter((p) => p.active).sort((a, b) => a.order - b.order);

export const platformBySlug = (slug: string) =>
  streamingPlatforms.find((p) => p.slug === slug && p.active);

/** Genres offered on platform sub-pages (slug -> label + TMDB movie genre id). */
export const STREAMING_GENRES: { slug: string; label: string; tmdbId: number }[] = [
  { slug: "action", label: "Action", tmdbId: 28 },
  { slug: "adventure", label: "Adventure", tmdbId: 12 },
  { slug: "animation", label: "Animation", tmdbId: 16 },
  { slug: "comedy", label: "Comedy", tmdbId: 35 },
  { slug: "crime", label: "Crime", tmdbId: 80 },
  { slug: "documentary", label: "Documentary", tmdbId: 99 },
  { slug: "drama", label: "Drama", tmdbId: 18 },
  { slug: "family", label: "Family", tmdbId: 10751 },
  { slug: "fantasy", label: "Fantasy", tmdbId: 14 },
  { slug: "horror", label: "Horror", tmdbId: 27 },
  { slug: "mystery", label: "Mystery", tmdbId: 9648 },
  { slug: "romance", label: "Romance", tmdbId: 10749 },
  { slug: "scifi", label: "Sci-Fi", tmdbId: 878 },
  { slug: "thriller", label: "Thriller", tmdbId: 53 },
  { slug: "war", label: "War", tmdbId: 10752 },
];

export const genreBySlug = (slug: string) => STREAMING_GENRES.find((g) => g.slug === slug);

/** Country/language sub-pages. */
export const STREAMING_COUNTRIES: {
  slug: string; label: string; adjective: string; language?: string; origin?: string;
}[] = [
  { slug: "korean-movies", label: "Korean Movies", adjective: "Korean", language: "ko" },
  { slug: "indian-movies", label: "Indian Movies", adjective: "Indian", origin: "IN" },
  { slug: "japanese-movies", label: "Japanese Movies", adjective: "Japanese", language: "ja" },
  { slug: "british-movies", label: "British Movies", adjective: "British", origin: "GB" },
  { slug: "nigerian-movies", label: "Nigerian Movies", adjective: "Nigerian", origin: "NG" },
  { slug: "south-african-movies", label: "South African Movies", adjective: "South African", origin: "ZA" },
  { slug: "spanish-movies", label: "Spanish Movies", adjective: "Spanish", language: "es" },
  { slug: "french-movies", label: "French Movies", adjective: "French", language: "fr" },
];

export const countryBySlug = (slug: string) => STREAMING_COUNTRIES.find((c) => c.slug === slug);

export const STREAMING_YEARS = (() => {
  const now = new Date().getFullYear();
  return [now + 1, now, now - 1, now - 2, now - 3].map(String);
})();

/** Regions users can switch listings to (TMDB watch_region codes). */
export const WATCH_REGIONS: { code: string; name: string }[] = [
  { code: "US", name: "United States" },
  { code: "GB", name: "United Kingdom" },
  { code: "CA", name: "Canada" },
  { code: "AU", name: "Australia" },
  { code: "IN", name: "India" },
  { code: "KE", name: "Kenya" },
  { code: "NG", name: "Nigeria" },
  { code: "ZA", name: "South Africa" },
  { code: "KR", name: "South Korea" },
  { code: "JP", name: "Japan" },
  { code: "SG", name: "Singapore" },
  { code: "DE", name: "Germany" },
  { code: "FR", name: "France" },
  { code: "BR", name: "Brazil" },
  { code: "MX", name: "Mexico" },
];
