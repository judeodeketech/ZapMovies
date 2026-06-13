import { useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function TrailerButton({
  youtubeId,
  title,
  variant = "default",
  size = "default",
  className,
  children,
}: {
  youtubeId: string;
  title: string;
  variant?: "default" | "outline" | "secondary" | "ghost";
  size?: "default" | "sm" | "lg" | "icon";
  className?: string;
  children?: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        variant={variant}
        size={size}
        onClick={() => setOpen(true)}
        className={cn(
          variant === "default" && "bg-primary hover:bg-primary/90 text-primary-foreground shadow-[var(--shadow-glow)]",
          className
        )}
      >
        <Play className="h-4 w-4 fill-current" />
        {children ?? "Watch Trailer"}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-5xl p-0 bg-black border-border overflow-hidden">
          <DialogTitle className="sr-only">{title} trailer</DialogTitle>
          <div className="aspect-video">
            {open && (
              <iframe
                className="w-full h-full"
                src={`https://www.youtube.com/embed/${youtubeId}?autoplay=1&rel=0`}
                title={`${title} trailer`}
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
              />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
