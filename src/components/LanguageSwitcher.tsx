import { Globe } from "lucide-react";
import { LANGUAGES, useI18n } from "@/lib/i18n";

export function LanguageSwitcher({ className = "" }: { className?: string }) {
  const { lang, setLang, t } = useI18n();

  return (
    <label className={`relative inline-flex items-center ${className}`}>
      <span className="sr-only">{t("language")}</span>
      <Globe className="pointer-events-none absolute left-2.5 h-4 w-4 text-muted-foreground" aria-hidden />
      <select
        value={lang}
        onChange={(e) => setLang(e.target.value)}
        aria-label={t("language")}
        className="h-9 appearance-none rounded-full border border-border bg-muted/60 pl-8 pr-3 text-sm font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
      >
        {LANGUAGES.map((l) => (
          <option key={l.code} value={l.code}>
            {l.native}
          </option>
        ))}
      </select>
    </label>
  );
}
