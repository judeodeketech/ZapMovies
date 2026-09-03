export type TvGenre = { slug: string; label: string; tmdbId: number; description: string };

export const TV_GENRES: TvGenre[] = [
  { slug: "action-adventure", label: "Action & Adventure", tmdbId: 10759, description: "High-stakes action series, spy thrillers and adventure epics with trailers and ratings." },
  { slug: "animation", label: "Animation", tmdbId: 16, description: "Animated series for adults and families, from anime hits to prestige cartoons." },
  { slug: "comedy", label: "Comedy", tmdbId: 35, description: "Sitcoms, sketch shows and comedy-dramas worth binging tonight." },
  { slug: "crime", label: "Crime", tmdbId: 80, description: "Crime dramas, detective procedurals and true-crime style thrillers." },
  { slug: "documentary", label: "Documentary", tmdbId: 99, description: "Documentary series covering true crime, nature, sport, history and culture." },
  { slug: "drama", label: "Drama", tmdbId: 18, description: "Prestige drama series and character-driven storytelling with critical acclaim." },
  { slug: "family", label: "Family", tmdbId: 10751, description: "Family-friendly shows everyone at home can watch together." },
  { slug: "kids", label: "Kids", tmdbId: 10762, description: "Kids' series and cartoons safe for younger viewers." },
  { slug: "mystery", label: "Mystery", tmdbId: 9648, description: "Mystery series, whodunits and slow-burn puzzle-box shows." },
  { slug: "reality", label: "Reality", tmdbId: 10764, description: "Reality TV, competition formats and unscripted hits." },
  { slug: "sci-fi-fantasy", label: "Sci-Fi & Fantasy", tmdbId: 10765, description: "Science fiction and fantasy series with world-building, magic and space opera." },
  { slug: "soap", label: "Soap", tmdbId: 10766, description: "Long-running soaps and ongoing serialized melodrama." },
  { slug: "talk", label: "Talk", tmdbId: 10767, description: "Talk shows, interview series and late-night formats." },
  { slug: "war-politics", label: "War & Politics", tmdbId: 10768, description: "War dramas and political thrillers based on conflict and power." },
  { slug: "western", label: "Western", tmdbId: 37, description: "Westerns and frontier dramas old and new." },
];

export const tvGenreBySlug = (slug: string) => TV_GENRES.find((g) => g.slug === slug);
