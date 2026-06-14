import { useEffect, useRef, useState } from "react";

/**
 * Lazy-loaded 468x60 ad slot. Reserves space to avoid CLS, then injects
 * the ad provider script only when the slot enters the viewport.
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

    const opts = document.createElement("script");
    opts.type = "text/javascript";
    opts.text = `atOptions = { 'key':'7782b7c2d4d797c591fd799e79527453','format':'iframe','height':60,'width':468,'params':{} };`;

    const inv = document.createElement("script");
    inv.type = "text/javascript";
    inv.async = true;
    inv.src = "//www.highperformanceformat.com/7782b7c2d4d797c591fd799e79527453/invoke.js";

    container.appendChild(opts);
    container.appendChild(inv);
  }, [loaded]);

  return (
    <div className={`my-10 flex justify-center ${className}`}>
      <div className="w-full max-w-[468px]">
        <div className="text-[10px] uppercase tracking-widest text-muted-foreground text-center mb-2">
          Advertisement
        </div>
        <div
          ref={ref}
          className="mx-auto overflow-hidden rounded-md border border-border bg-card/40"
          style={{ width: "100%", maxWidth: 468, height: 60 }}
          aria-label="Advertisement"
        />
      </div>
    </div>
  );
}
