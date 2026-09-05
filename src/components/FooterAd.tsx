import { useEffect, useRef, useState } from "react";
import { canLoadThirdPartyAds } from "@/lib/ads";

/**
 * Native banner ad for site-wide footer placement.
 * Loads only when scrolled into view to preserve page speed.
 */
export function FooterAd() {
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
      { rootMargin: "300px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [loaded]);

  useEffect(() => {
    if (!loaded || typeof document === "undefined") return;
    if (document.querySelector('script[data-zap-native="true"]')) return;

    let cancelled = false;

    canLoadThirdPartyAds().then((canLoad) => {
      if (cancelled || !canLoad || document.querySelector('script[data-zap-native="true"]')) return;
      const s = document.createElement("script");
      s.async = true;
      s.setAttribute("data-cfasync", "false");
      s.setAttribute("data-zap-native", "true");
      s.src = "//avouchlawsrethink.com/687d4da58594b5d1c508e7a6f93c4722/invoke.js";
      s.onerror = () => s.remove();
      document.body.appendChild(s);
    });

    return () => { cancelled = true; };
  }, [loaded]);

  return (
    <div className="my-6 w-full">
      <div className="text-[10px] uppercase tracking-widest text-muted-foreground text-center mb-2">
        Sponsored
      </div>
      <div ref={ref} className="min-h-[100px]">
        <div id="container-687d4da58594b5d1c508e7a6f93c4722" />
      </div>
    </div>
  );
}
