import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

const KEY = "zm-cookie-consent";

export type ConsentValue = "accepted" | "rejected";

export function getCookieConsent(): ConsentValue | null {
  if (typeof window === "undefined") return null;
  try {
    const v = window.localStorage.getItem(KEY);
    return v === "accepted" || v === "rejected" ? v : null;
  } catch {
    return null;
  }
}

function applyConsent(value: ConsentValue) {
  try {
    window.localStorage.setItem(KEY, value);
  } catch {
    /* storage unavailable */
  }
  const w = window as unknown as { gtag?: (...args: unknown[]) => void };
  w.gtag?.("consent", "update", {
    ad_storage: value === "accepted" ? "granted" : "denied",
    ad_user_data: value === "accepted" ? "granted" : "denied",
    ad_personalization: value === "accepted" ? "granted" : "denied",
    analytics_storage: value === "accepted" ? "granted" : "denied",
  });
  window.dispatchEvent(new CustomEvent("zm-consent", { detail: value }));
}

export function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!getCookieConsent()) setVisible(true);
  }, []);

  if (!visible) return null;

  const choose = (value: ConsentValue) => {
    applyConsent(value);
    setVisible(false);
  };

  return (
    <div
      role="dialog"
      aria-label="Cookie consent"
      className="fixed inset-x-0 bottom-0 z-[100] p-3 sm:p-4"
    >
      <div className="mx-auto max-w-3xl rounded-2xl border border-border bg-card/95 backdrop-blur p-4 sm:p-5 shadow-2xl">
        <p className="text-sm text-muted-foreground">
          We use cookies for analytics and advertising to keep ZapMovies free. You can accept or
          reject non-essential cookies at any time. Read our{" "}
          <Link to="/cookies" className="text-primary hover:underline">
            Cookie Policy
          </Link>
          .
        </p>
        <div className="mt-4 flex flex-col sm:flex-row gap-2 sm:justify-end">
          <Button variant="outline" onClick={() => choose("rejected")}>
            Reject
          </Button>
          <Button onClick={() => choose("accepted")}>Accept</Button>
        </div>
      </div>
    </div>
  );
}
