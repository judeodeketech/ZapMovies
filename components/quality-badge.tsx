import { cn } from "@/lib/utils"
import type { Quality } from "@/lib/movies"

const QUALITY_STYLES: Record<Quality, string> = {
  "4K": "bg-primary text-primary-foreground",
  FHD: "bg-info text-info-foreground",
  HD: "bg-info text-info-foreground",
}

export function QualityBadge({ quality, className }: { quality: Quality; className?: string }) {
  return (
    <span
      className={cn(
        "rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide",
        QUALITY_STYLES[quality],
        className,
      )}
    >
      {quality}
    </span>
  )
}

export function NewBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "rounded-md bg-success px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-success-foreground",
        className,
      )}
    >
      New
    </span>
  )
}
