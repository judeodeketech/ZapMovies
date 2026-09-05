import { useState } from "react";
import { Play } from "lucide-react";

/**
 * On-page, crawlable trailer player.
 *
 * Renders a lightweight YouTube facade (thumbnail + play button) so the video is
 * visible in the server-rendered HTML for search engines, but the heavy YouTube
 * iframe is only created after the user presses play — keeping LCP/INP fast.
 */
export function TrailerEmbed({
  youtubeId,
  title,
  year,
  className = "",
}: {
  youtubeId: string;
  title: string;
  year?: number | string;
  className?: string;
}) {
  const [playing, setPlaying] = useState(false);
  const label = `${title}${year ? ` (${year})` : ""} official trailer`;
  const thumb = `https://i.ytimg.com/vi/${youtubeId}/maxresdefault.jpg`;

  return (
    <div className={`relative w-full overflow-hidden rounded-2xl bg-black ${className}`}>
      <div className="relative aspect-video">
        {playing ? (
          <iframe
            className="absolute inset-0 h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0`}
            title={label}
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            className="group absolute inset-0 h-full w-full"
            aria-label={`Play ${label}`}
          >
            <img
              src={thumb}
              alt={`Watch ${label} in HD`}
              width={1280}
              height={720}
              fetchPriority="high"
              decoding="async"
              className="h-full w-full object-cover opacity-90 transition-opacity group-hover:opacity-100"
            />
            <span className="absolute inset-0 grid place-items-center">
              <span className="grid h-16 w-16 place-items-center rounded-full bg-primary text-primary-foreground shadow-[var(--shadow-glow)] transition-transform group-hover:scale-110">
                <Play className="h-7 w-7 fill-current" />
              </span>
            </span>
          </button>
        )}
      </div>
      <noscript>
        <a href={`https://www.youtube.com/watch?v=${youtubeId}`} rel="noopener">
          Watch {label} on YouTube
        </a>
      </noscript>
    </div>
  );
}
