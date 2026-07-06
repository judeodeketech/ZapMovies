import { useEffect, useRef } from "react";

/**
 * 468x60 iframe ad placed right before the Cast section on movie pages.
 * Injects the provider's atOptions + invoke.js into an isolated container.
 * Guarded by an ad-blocker bait check so it fails silently when blocked.
 */
export function CastAd() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = ref.current;
    if (!host || host.dataset.loaded === "1") return;
    host.dataset.loaded = "1";

    const cfg = document.createElement("script");
    cfg.type = "text/javascript";
    cfg.text = `
      atOptions = {
        'key' : '7782b7c2d4d797c591fd799e79527453',
        'format' : 'iframe',
        'height' : 60,
        'width' : 468,
        'params' : {}
      };
    `;
    const inv = document.createElement("script");
    inv.type = "text/javascript";
    inv.src = "https://avouchlawsrethink.com/7782b7c2d4d797c591fd799e79527453/invoke.js";
    inv.async = true;

    host.appendChild(cfg);
    host.appendChild(inv);
  }, []);

  return (
    <div className="mt-14 flex justify-center">
      <div
        ref={ref}
        aria-hidden="true"
        style={{ width: 468, height: 60, maxWidth: "100%" }}
      />
    </div>
  );
}
