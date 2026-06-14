import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { WATCH_ONLINE_URL } from "@/lib/api/movies-api";

export function WatchOnlineButton({
  size = "default",
  className,
}: {
  size?: "default" | "sm" | "lg" | "icon";
  className?: string;
}) {
  return (
    <Button
      asChild
      size={size}
      className={cn(
        "bg-primary hover:bg-primary/90 text-primary-foreground shadow-[var(--shadow-glow)]",
        className
      )}
    >
      <a
        href={WATCH_ONLINE_URL}
        target="_blank"
        rel="noopener noreferrer sponsored"
        aria-label="Watch online (opens in a new tab)"
      >
        <ExternalLink className="h-4 w-4" />
        Watch Online
      </a>
    </Button>
  );
}
