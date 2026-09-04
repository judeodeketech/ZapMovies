import { Link } from "@tanstack/react-router";
import { Play, Star } from "lucide-react";
import type { LiveMovie } from "@/lib/api/movies-api";

export function LiveMovieCard({ movie }: { movie: LiveMovie }) {
  const altText = `Watch ${movie.title}${movie.year ? ` ${movie.year}` : ""} Official Trailer`;
  const genres = Array.isArray(movie.genres) ? movie.genres : [];
  return (
    <Link
      to="/movie/$slug"
      params={{ slug: movie.slug }}
      className="group relative block overflow-hidden rounded-xl bg-card card-hover"
      aria-label={altText}
    >
      <div className="relative aspect-[2/3] overflow-hidden bg-muted">
        {movie.poster ? (
          <img
            src={movie.poster}
            alt={altText}
            loading="lazy"
            decoding="async"
            onError={(e) => {
              const el = e.currentTarget;
              el.style.display = "none";
            }}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        ) : (
          <div className="h-full w-full grid place-items-center text-xs text-muted-foreground">No image</div>
        )}
        <div className="absolute inset-0 bg-[var(--gradient-card)] opacity-90" />
        <div className="absolute top-2 left-2 flex items-center gap-1 rounded-md bg-black/60 backdrop-blur px-2 py-1 text-xs font-semibold">
          <Star className="h-3 w-3 fill-[var(--gold)] text-[var(--gold)]" />
          {movie.rating ? movie.rating.toFixed(1) : "—"}
        </div>
        <div className="absolute inset-0 grid place-items-center opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="h-14 w-14 grid place-items-center rounded-full bg-primary/90 backdrop-blur shadow-[var(--shadow-glow)]">
            <Play className="h-6 w-6 fill-primary-foreground text-primary-foreground ml-0.5" />
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 p-3">
          <h3 className="font-bold text-sm leading-tight line-clamp-2 text-white">{movie.title}</h3>
          <div className="mt-1 flex items-center gap-2 text-xs text-white/70">
            {movie.year ? <span>{movie.year}</span> : null}
            {genres[0] && (
              <>
                <span>·</span>
                <span className="truncate">{genres[0]}</span>
              </>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
