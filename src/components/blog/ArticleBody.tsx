import { useMemo } from "react";
import { AdBanner } from "@/components/AdBanner";

const PROSE =
  "space-y-5 text-base md:text-lg leading-relaxed text-foreground/85 prose prose-invert max-w-none prose-headings:font-black prose-a:text-primary prose-img:rounded-xl";

/**
 * Renders article HTML and interleaves banner ads at natural reading breaks
 * (every N top-level blocks) so ads appear in good spots as users scroll.
 */
export function ArticleBody({
  html,
  blocksPerAd = 4,
  maxAds = 3,
  withAds = true,
}: {
  html: string;
  blocksPerAd?: number;
  maxAds?: number;
  withAds?: boolean;
}) {
  const chunks = useMemo(() => {
    if (!withAds) return [html];
    // Split on top-level block boundaries without a DOM parser (SSR-safe).
    const parts = html.split(/(?<=<\/(?:p|h2|h3|ul|ol|blockquote|figure|pre|table)>)/i).filter(Boolean);
    if (parts.length <= blocksPerAd) return [html];

    const out: string[] = [];
    for (let i = 0; i < parts.length; i += blocksPerAd) {
      out.push(parts.slice(i, i + blocksPerAd).join(""));
    }
    return out;
  }, [html, blocksPerAd, withAds]);

  return (
    <div className="mt-8">
      {chunks.map((chunk, i) => (
        <div key={i}>
          <div className={PROSE} dangerouslySetInnerHTML={{ __html: chunk }} />
          {withAds && i < chunks.length - 1 && i < maxAds && <AdBanner />}
        </div>
      ))}
    </div>
  );
}
