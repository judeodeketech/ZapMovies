import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { canLoadThirdPartyAds } from "@/lib/ads";

const DISMISS_KEY = "zm_sticky_ad_dismissed";

/**
 * Dismissible bottom sticky 320x50 banner. Rendered site-wide from SiteLayout.
 * Keeps the existing lazy-injection + adblock-detection behaviour of the other slots.
 */
export function StickyBannerAd() {
  const ref = useRef<HTMLDivElement | null>(null);
  const [dismissed, setDismissed] = useState(true);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      setDismissed(sessionStorage.getItem(DISMISS_KEY) === "1");
    } catch {
      setDismissed(false);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready || dismissed || !ref.current) return;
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
  }, [ready, dismissed]);

  if (!ready || dismissed) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 flex justify-center pointer-events-none">
      <div className="pointer-events-auto relative flex flex-col items-center rounded-t-xl border border-b-0 border-border bg-background/95 backdrop-blur px-3 pt-4 pb-2 shadow-2xl">
        <button
          type="button"
          onClick={() => {
            setDismissed(true);
            try { sessionStorage.setItem(DISMISS_KEY, "1"); } catch { /* ignore */ }
          }}
          aria-label="Close advertisement"
          className="absolute -top-3 right-2 h-7 w-7 grid place-items-center rounded-full border border-border bg-background text-muted-foreground shadow hover:text-foreground"
        >
          <X className="h-3.5 w-3.5" />
        </button>
        <div className="text-[9px] uppercase tracking-widest text-muted-foreground mb-1">Advertisement</div>
        <div
          ref={ref}
          className="overflow-hidden rounded bg-card/40"
          style={{ width: 320, height: 50, maxWidth: "100%" }}
          aria-label="Advertisement"
        />
      </div>
    </div>
  );
}
