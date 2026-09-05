import { useEffect, useRef } from "react";
import { canLoadThirdPartyAds } from "@/lib/ads";

/**
 * 468x60 banner ad shown above trailer sections.
 * Injected immediately on mount; the box is pre-reserved so there is no CLS.
 */
export function TopAd({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = ref.current;
    if (!container || container.dataset.loaded === "1") return;
    container.dataset.loaded = "1";
    container.innerHTML = "";

    let cancelled = false;

    canLoadThirdPartyAds().then((canLoad) => {
      if (cancelled || !canLoad || !ref.current) return;

      const opts = document.createElement("script");
      opts.type = "text/javascript";
      opts.text = `atOptions = { 'key':'7782b7c2d4d797c591fd799e79527453','format':'iframe','height':60,'width':468,'params':{} };`;

      const inv = document.createElement("script");
      inv.type = "text/javascript";
      inv.async = true;
      inv.src = "//avouchlawsrethink.com/7782b7c2d4d797c591fd799e79527453/invoke.js";
      inv.onerror = () => { if (container) container.innerHTML = ""; };

      container.appendChild(opts);
      container.appendChild(inv);
    });

    return () => { cancelled = true; };
  }, []);

  return (
    <div className={`container-page mt-10 flex justify-center ${className}`}>
      <div className="w-full max-w-[468px]">
        <div className="text-[10px] uppercase tracking-widest text-muted-foreground text-center mb-2">
          Advertisement
        </div>
        <div
          ref={ref}
          className="mx-auto overflow-hidden rounded-md border border-border bg-card/40"
          style={{ width: 468, height: 60, maxWidth: "100%" }}
          aria-label="Advertisement"
        />
      </div>
    </div>
  );
}
