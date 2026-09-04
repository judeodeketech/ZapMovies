export type Movie = {
  slug: string;
  title: string;
  year: number;
  rating: number;
  genre: string[];
  runtime: string;
  releaseDate: string;
  director: string;
  cast: string[];
  synopsis: string;
  poster: string;
  backdrop: string;
  youtubeId: string;
  trending?: boolean;
  comingSoon?: boolean;
  thisWeek?: boolean;
  popular?: boolean;
};

// Posters from TMDB (public CDN). Using w500 size.
const tmdb = (p: string) => `https://zapmovies.lovable.app/api/public/img/w500${p}`;
const tmdbBg = (p: string) => `https://zapmovies.lovable.app/api/public/img/w1280${p}`;

export const movies: Movie[] = [
  {
    slug: "dune-part-two",
    title: "Dune: Part Two",
    year: 2024,
    rating: 8.5,
    genre: ["Sci-Fi", "Adventure", "Drama"],
    runtime: "2h 46m",
    releaseDate: "2024-03-01",
    director: "Denis Villeneuve",
    cast: ["Timothée Chalamet", "Zendaya", "Rebecca Ferguson", "Javier Bardem"],
    synopsis: "Paul Atreides unites with Chani and the Fremen while seeking revenge against the conspirators who destroyed his family.",
    poster: tmdb("/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg"),
    backdrop: tmdbBg("/8b8R8l88Qje9dn9OE8PY05Nxl1X.jpg"),
    youtubeId: "Way9Dexny3w",
    trending: true,
    popular: true,
  },
  {
    slug: "oppenheimer",
    title: "Oppenheimer",
    year: 2023,
    rating: 8.4,
    genre: ["Drama", "Thriller", "War"],
    runtime: "3h 0m",
    releaseDate: "2023-07-21",
    director: "Christopher Nolan",
    cast: ["Cillian Murphy", "Emily Blunt", "Robert Downey Jr.", "Matt Damon"],
    synopsis: "The story of American scientist J. Robert Oppenheimer and his role in the development of the atomic bomb.",
    poster: tmdb("/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg"),
    backdrop: tmdbBg("/fm6KqXpk3M2HVveHwCrBSSBaO0V.jpg"),
    youtubeId: "uYPbbksJxIg",
    trending: true,
    popular: true,
  },
  {
    slug: "deadpool-and-wolverine",
    title: "Deadpool & Wolverine",
    year: 2024,
    rating: 7.8,
    genre: ["Action", "Comedy", "Sci-Fi"],
    runtime: "2h 8m",
    releaseDate: "2024-07-26",
    director: "Shawn Levy",
    cast: ["Ryan Reynolds", "Hugh Jackman", "Emma Corrin"],
    synopsis: "Wolverine joins the merc with a mouth in a globetrotting adventure through the multiverse.",
    poster: tmdb("/8cdWjvZQUExUUTzyp4t6EDMubfO.jpg"),
    backdrop: tmdbBg("/yDHYTfA3R0jFYba16jBB1ef8oIt.jpg"),
    youtubeId: "73_1biulkYk",
    trending: true,
    thisWeek: true,
    popular: true,
  },
  {
    slug: "inside-out-2",
    title: "Inside Out 2",
    year: 2024,
    rating: 7.6,
    genre: ["Animation", "Family", "Comedy"],
    runtime: "1h 36m",
    releaseDate: "2024-06-14",
    director: "Kelsey Mann",
    cast: ["Amy Poehler", "Maya Hawke", "Kensington Tallman"],
    synopsis: "Riley enters puberty and a whole new set of emotions arrives at headquarters.",
    poster: tmdb("/vpnVM9B6NMmQpWeZvzLvDESb2QY.jpg"),
    backdrop: tmdbBg("/stKGOv1JlbDCKzixT0YQNb3ZNPi.jpg"),
    youtubeId: "LEjhY15eCx0",
    trending: true,
    thisWeek: true,
  },
  {
    slug: "joker-folie-a-deux",
    title: "Joker: Folie à Deux",
    year: 2024,
    rating: 6.0,
    genre: ["Crime", "Drama", "Thriller"],
    runtime: "2h 18m",
    releaseDate: "2024-10-04",
    director: "Todd Phillips",
    cast: ["Joaquin Phoenix", "Lady Gaga", "Brendan Gleeson"],
    synopsis: "Arthur Fleck meets the love of his life inside Arkham State Hospital.",
    poster: tmdb("/if8QiqCI7WAGImKcJCfzp6VTyKA.jpg"),
    backdrop: tmdbBg("/4ft6TR9wA6bra0RLL6G7JFDQ5t1.jpg"),
    youtubeId: "QDz9R1NhVCI",
    comingSoon: true,
  },
  {
    slug: "gladiator-ii",
    title: "Gladiator II",
    year: 2024,
    rating: 7.5,
    genre: ["Action", "Adventure", "Drama"],
    runtime: "2h 28m",
    releaseDate: "2024-11-22",
    director: "Ridley Scott",
    cast: ["Paul Mescal", "Pedro Pascal", "Denzel Washington"],
    synopsis: "After his home is conquered by the tyrannical emperors of Rome, Lucius is forced into the Colosseum.",
    poster: tmdb("/2cxhvwyEwRlysAmRH4iodkvo0z5.jpg"),
    backdrop: tmdbBg("/euYIwmwkmz95mnXvufEmbL6ovhZ.jpg"),
    youtubeId: "Dc9eJTNkc20",
    comingSoon: true,
    popular: true,
  },
  {
    slug: "wicked",
    title: "Wicked",
    year: 2024,
    rating: 8.1,
    genre: ["Fantasy", "Romance", "Drama"],
    runtime: "2h 40m",
    releaseDate: "2024-11-22",
    director: "Jon M. Chu",
    cast: ["Cynthia Erivo", "Ariana Grande", "Jonathan Bailey"],
    synopsis: "Elphaba, a misunderstood young woman, and Glinda forge an unlikely friendship in the Land of Oz.",
    poster: tmdb("/c5Tqxeo1UpBvnAc3csUm7j3hlQl.jpg"),
    backdrop: tmdbBg("/uVlUu174iaKqsqkbQROZ9I7EOaB.jpg"),
    youtubeId: "fE7yX_w8gGY",
    comingSoon: true,
    thisWeek: true,
  },
  {
    slug: "the-batman",
    title: "The Batman",
    year: 2022,
    rating: 7.8,
    genre: ["Action", "Crime", "Drama"],
    runtime: "2h 56m",
    releaseDate: "2022-03-04",
    director: "Matt Reeves",
    cast: ["Robert Pattinson", "Zoë Kravitz", "Paul Dano"],
    synopsis: "In his second year fighting crime, Batman uncovers corruption in Gotham City.",
    poster: tmdb("/74xTEgt7R36Fpooo50r9T25onhq.jpg"),
    backdrop: tmdbBg("/b0PlSFdDwbyK0cf5RxwDpaOJQvQ.jpg"),
    youtubeId: "mqqft2x_Aa4",
    popular: true,
  },
  {
    slug: "spiderman-no-way-home",
    title: "Spider-Man: No Way Home",
    year: 2021,
    rating: 8.2,
    genre: ["Action", "Adventure", "Sci-Fi"],
    runtime: "2h 28m",
    releaseDate: "2021-12-17",
    director: "Jon Watts",
    cast: ["Tom Holland", "Zendaya", "Benedict Cumberbatch"],
    synopsis: "Peter Parker's world unravels when his secret identity is revealed.",
    poster: tmdb("/1g0dhYtq4irTY1GPXvft6k4YLjm.jpg"),
    backdrop: tmdbBg("/14QbnygCuTO0vl7CAFmPf1fgZfV.jpg"),
    youtubeId: "JfVOs4VSpmA",
    popular: true,
    trending: true,
  },
  {
    slug: "furiosa",
    title: "Furiosa: A Mad Max Saga",
    year: 2024,
    rating: 7.6,
    genre: ["Action", "Adventure", "Sci-Fi"],
    runtime: "2h 28m",
    releaseDate: "2024-05-24",
    director: "George Miller",
    cast: ["Anya Taylor-Joy", "Chris Hemsworth", "Tom Burke"],
    synopsis: "The origin story of renegade warrior Furiosa before her encounter with Mad Max.",
    poster: tmdb("/iADOJ8Zymht2JPMoy3R7xceZprc.jpg"),
    backdrop: tmdbBg("/sR0SpCrXamlIkYMdfz83sFn5JS6.jpg"),
    youtubeId: "XJMuhwVlca4",
    thisWeek: true,
  },
  {
    slug: "kingdom-planet-apes",
    title: "Kingdom of the Planet of the Apes",
    year: 2024,
    rating: 7.1,
    genre: ["Action", "Adventure", "Sci-Fi"],
    runtime: "2h 25m",
    releaseDate: "2024-05-10",
    director: "Wes Ball",
    cast: ["Owen Teague", "Freya Allan", "Kevin Durand"],
    synopsis: "Generations after Caesar's reign, a young ape questions everything he's been taught.",
    poster: tmdb("/gKkl37BQuKTanygYQG1pyYgLVgf.jpg"),
    backdrop: tmdbBg("/fypydCipcWDKDTTCoPucBsdGYXW.jpg"),
    youtubeId: "Kdr5BvSx0Cs",
    thisWeek: true,
  },
  {
    slug: "civil-war",
    title: "Civil War",
    year: 2024,
    rating: 7.1,
    genre: ["Action", "Drama", "Thriller"],
    runtime: "1h 49m",
    releaseDate: "2024-04-12",
    director: "Alex Garland",
    cast: ["Kirsten Dunst", "Wagner Moura", "Cailee Spaeny"],
    synopsis: "A team of journalists travels across the United States during a rapidly escalating civil war.",
    poster: tmdb("/sh7Rg8Er3tFcN9BpKIPOMvALgZd.jpg"),
    backdrop: tmdbBg("/yrgRC44UCOXanwZIfTrx7p6QCEm.jpg"),
    youtubeId: "aDyQxtg0V2w",
  },
];

export const categories = [
  { slug: "action", name: "Action", icon: "Flame" },
  { slug: "adventure", name: "Adventure", icon: "Mountain" },
  { slug: "animation", name: "Animation", icon: "Sparkles" },
  { slug: "comedy", name: "Comedy", icon: "Laugh" },
  { slug: "crime", name: "Crime", icon: "Fingerprint" },
  { slug: "drama", name: "Drama", icon: "Drama" },
  { slug: "family", name: "Family", icon: "Users" },
  { slug: "fantasy", name: "Fantasy", icon: "Wand2" },
  { slug: "horror", name: "Horror", icon: "Ghost" },
  { slug: "mystery", name: "Mystery", icon: "Search" },
  { slug: "romance", name: "Romance", icon: "Heart" },
  { slug: "sci-fi", name: "Sci-Fi", icon: "Rocket" },
  { slug: "thriller", name: "Thriller", icon: "Zap" },
  { slug: "war", name: "War", icon: "Swords" },
  { slug: "documentary", name: "Documentary", icon: "Clapperboard" },
  { slug: "anime", name: "Anime", icon: "Star" },
  { slug: "k-drama", name: "K-Drama", icon: "Clapperboard" },
] as const;

export const newsArticles = [
  {
    slug: "marvel-phase-six-lineup-revealed",
    title: "Marvel Phase Six Lineup Revealed at Comic-Con",
    excerpt: "Kevin Feige unveiled the full slate of upcoming Marvel films through 2027, including two new Avengers chapters.",
    category: "Industry News",
    date: "2026-06-10",
    image: "https://images.unsplash.com/photo-1635805737707-575885ab0820?w=800&q=80",
    author: "Sarah Chen",
  },
  {
    slug: "denis-villeneuve-confirms-dune-3",
    title: "Denis Villeneuve Confirms Dune: Messiah Begins Filming",
    excerpt: "Production on the third Dune film starts later this year, with Timothée Chalamet and Zendaya returning.",
    category: "Trailer Announcement",
    date: "2026-06-08",
    image: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800&q=80",
    author: "Marcus Rivera",
  },
  {
    slug: "box-office-summer-2026",
    title: "Summer 2026 Box Office Crosses $4 Billion Mark",
    excerpt: "A strong slate of blockbusters drives one of the most lucrative summers in cinema history.",
    category: "Box Office",
    date: "2026-06-05",
    image: "https://images.unsplash.com/photo-1542204165-65bf26472b9b?w=800&q=80",
    author: "Lena Park",
  },
  {
    slug: "oscars-2026-predictions",
    title: "Early Oscar Predictions: Best Picture Race Heats Up",
    excerpt: "Critics weigh in on the frontrunners for the upcoming awards season.",
    category: "Awards",
    date: "2026-06-02",
    image: "https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=800&q=80",
    author: "Aria Johnson",
  },
];

export function getMovieBySlug(slug: string) {
  return movies.find((m) => m.slug === slug);
}

export function getMoviesByCategory(category: string) {
  const cat = category.toLowerCase();
  return movies.filter((m) => m.genre.some((g) => g.toLowerCase() === cat));
}

export function getRelatedMovies(slug: string, genre: string[]) {
  return movies
    .filter((m) => m.slug !== slug && m.genre.some((g) => genre.includes(g)))
    .slice(0, 6);
}
