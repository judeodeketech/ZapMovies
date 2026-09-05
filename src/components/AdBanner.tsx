import { useEffect, useRef, useState } from "react";
import { canLoadThirdPartyAds } from "@/lib/ads";

/**
 * Lazy-loaded 320x50 main banner ad. Reserves space to avoid CLS,
 * injects the ad provider script only when in viewport.
 */
export function AdBanner({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (loaded || !ref.current || typeof window === "undefined") return;
    const el = ref.current;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setLoaded(true);
          io.disconnect();
        }
      },
      { rootMargin: "200px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [loaded]);

  useEffect(() => {
    if (!loaded || !ref.current) return;
    const container = ref.current;
    container.innerHTML = "";

    let cancelled = false;

    canLoadThirdPartyAds().then((canLoad) => {
      if (cancelled || !canLoad || !ref.current) return;

      const opts = document.createElement("script");
      opts.type = "text/javascript";
      opts.text = `atOptions = { 'key':'8f4dee7bc4efb0efd049aead82f14890','format':'iframe','height':50,'width':320,'params':{} };`;

      const inv = document.createElement("script");
      inv.type = "text/javascript";
      inv.async = true;
      inv.src = "//avouchlawsrethink.com/8f4dee7bc4efb0efd049aead82f14890/invoke.js";
      inv.onerror = () => { if (container) container.innerHTML = ""; };

      container.appendChild(opts);
      container.appendChild(inv);
    });

    return () => { cancelled = true; };
  }, [loaded]);

  return (
    <div className={`my-10 flex justify-center ${className}`}>
      <div className="w-full max-w-[320px]">
        <div className="text-[10px] uppercase tracking-widest text-muted-foreground text-center mb-2">
          Advertisement
        </div>
        <div
          ref={ref}
          className="mx-auto overflow-hidden rounded-md border border-border bg-card/40"
          style={{ width: 320, height: 50 }}
          aria-label="Advertisement"
        />
      </div>
    </div>
  );
}
