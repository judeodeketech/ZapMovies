import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { setContentLanguage } from "@/lib/api/movies-api";

export type LanguageOption = { code: string; label: string; native: string };

/** Languages the site UI + TMDB content can be served in. */
export const LANGUAGES: LanguageOption[] = [
  { code: "en-US", label: "English", native: "English" },
  { code: "es-ES", label: "Spanish", native: "Español" },
  { code: "fr-FR", label: "French", native: "Français" },
  { code: "de-DE", label: "German", native: "Deutsch" },
  { code: "it-IT", label: "Italian", native: "Italiano" },
  { code: "pt-BR", label: "Portuguese", native: "Português" },
  { code: "ru-RU", label: "Russian", native: "Русский" },
  { code: "tr-TR", label: "Turkish", native: "Türkçe" },
  { code: "ar-SA", label: "Arabic", native: "العربية" },
  { code: "hi-IN", label: "Hindi", native: "हिन्दी" },
  { code: "bn-BD", label: "Bengali", native: "বাংলা" },
  { code: "ta-IN", label: "Tamil", native: "தமிழ்" },
  { code: "te-IN", label: "Telugu", native: "తెలుగు" },
  { code: "ur-PK", label: "Urdu", native: "اردو" },
  { code: "zh-CN", label: "Chinese (Simplified)", native: "简体中文" },
  { code: "zh-TW", label: "Chinese (Traditional)", native: "繁體中文" },
  { code: "ja-JP", label: "Japanese", native: "日本語" },
  { code: "ko-KR", label: "Korean", native: "한국어" },
  { code: "th-TH", label: "Thai", native: "ไทย" },
  { code: "vi-VN", label: "Vietnamese", native: "Tiếng Việt" },
  { code: "id-ID", label: "Indonesian", native: "Bahasa Indonesia" },
  { code: "ms-MY", label: "Malay", native: "Bahasa Melayu" },
  { code: "tl-PH", label: "Filipino", native: "Filipino" },
  { code: "nl-NL", label: "Dutch", native: "Nederlands" },
  { code: "pl-PL", label: "Polish", native: "Polski" },
  { code: "sv-SE", label: "Swedish", native: "Svenska" },
  { code: "he-IL", label: "Hebrew", native: "עברית" },
  { code: "fa-IR", label: "Persian", native: "فارسی" },
  { code: "sw-KE", label: "Swahili", native: "Kiswahili" },
  { code: "uk-UA", label: "Ukrainian", native: "Українська" },
];

const RTL = new Set(["ar-SA", "he-IL", "fa-IR", "ur-PK"]);

export type TKey =
  | "home" | "movies" | "upcoming" | "calendar" | "recommender" | "topRated"
  | "blog" | "about" | "categories" | "search" | "discover" | "tools"
  | "language" | "comingSoon" | "menu" | "more";

type Dict = Partial<Record<TKey, string>>;

const EN: Record<TKey, string> = {
  home: "Home", movies: "Movies", upcoming: "Upcoming", calendar: "2026 Calendar",
  recommender: "Recommender", topRated: "Top Rated", blog: "Blog", about: "About",
  categories: "Categories", search: "Search", discover: "Discover", tools: "Tools",
  language: "Language", comingSoon: "Coming Soon", menu: "Menu", more: "More",
};

const DICTS: Record<string, Dict> = {
  "es-ES": { home: "Inicio", movies: "Películas", upcoming: "Próximamente", calendar: "Calendario 2026", recommender: "Recomendador", topRated: "Mejor valoradas", blog: "Blog", about: "Acerca de", categories: "Categorías", search: "Buscar", discover: "Descubrir", tools: "Herramientas", language: "Idioma", comingSoon: "Próximamente", menu: "Menú", more: "Más" },
  "fr-FR": { home: "Accueil", movies: "Films", upcoming: "À venir", calendar: "Calendrier 2026", recommender: "Recommandations", topRated: "Mieux notés", blog: "Blog", about: "À propos", categories: "Catégories", search: "Rechercher", discover: "Découvrir", tools: "Outils", language: "Langue", comingSoon: "Bientôt", menu: "Menu", more: "Plus" },
  "de-DE": { home: "Startseite", movies: "Filme", upcoming: "Demnächst", calendar: "Kalender 2026", recommender: "Empfehlungen", topRated: "Top bewertet", blog: "Blog", about: "Über uns", categories: "Kategorien", search: "Suchen", discover: "Entdecken", tools: "Tools", language: "Sprache", comingSoon: "Demnächst", menu: "Menü", more: "Mehr" },
  "it-IT": { home: "Home", movies: "Film", upcoming: "In arrivo", calendar: "Calendario 2026", recommender: "Consigliati", topRated: "Più votati", blog: "Blog", about: "Chi siamo", categories: "Categorie", search: "Cerca", discover: "Scopri", tools: "Strumenti", language: "Lingua", comingSoon: "In arrivo", menu: "Menu", more: "Altro" },
  "pt-BR": { home: "Início", movies: "Filmes", upcoming: "Em breve", calendar: "Calendário 2026", recommender: "Recomendador", topRated: "Mais votados", blog: "Blog", about: "Sobre", categories: "Categorias", search: "Buscar", discover: "Descobrir", tools: "Ferramentas", language: "Idioma", comingSoon: "Em breve", menu: "Menu", more: "Mais" },
  "ru-RU": { home: "Главная", movies: "Фильмы", upcoming: "Скоро", calendar: "Календарь 2026", recommender: "Подбор", topRated: "Лучшие", blog: "Блог", about: "О нас", categories: "Категории", search: "Поиск", discover: "Обзор", tools: "Инструменты", language: "Язык", comingSoon: "Скоро", menu: "Меню", more: "Ещё" },
  "tr-TR": { home: "Ana Sayfa", movies: "Filmler", upcoming: "Yakında", calendar: "2026 Takvimi", recommender: "Öneri", topRated: "En İyiler", blog: "Blog", about: "Hakkında", categories: "Kategoriler", search: "Ara", discover: "Keşfet", tools: "Araçlar", language: "Dil", comingSoon: "Yakında", menu: "Menü", more: "Daha" },
  "ar-SA": { home: "الرئيسية", movies: "أفلام", upcoming: "قريبًا", calendar: "تقويم 2026", recommender: "التوصيات", topRated: "الأعلى تقييمًا", blog: "المدونة", about: "من نحن", categories: "التصنيفات", search: "بحث", discover: "استكشف", tools: "أدوات", language: "اللغة", comingSoon: "قريبًا", menu: "القائمة", more: "المزيد" },
  "hi-IN": { home: "होम", movies: "फ़िल्में", upcoming: "आगामी", calendar: "2026 कैलेंडर", recommender: "सुझाव", topRated: "टॉप रेटेड", blog: "ब्लॉग", about: "हमारे बारे में", categories: "श्रेणियाँ", search: "खोजें", discover: "खोज", tools: "टूल्स", language: "भाषा", comingSoon: "जल्द आ रहा है", menu: "मेन्यू", more: "और" },
  "zh-CN": { home: "首页", movies: "电影", upcoming: "即将上映", calendar: "2026 日历", recommender: "推荐器", topRated: "高分电影", blog: "博客", about: "关于", categories: "分类", search: "搜索", discover: "发现", tools: "工具", language: "语言", comingSoon: "即将上映", menu: "菜单", more: "更多" },
  "zh-TW": { home: "首頁", movies: "電影", upcoming: "即將上映", calendar: "2026 日曆", recommender: "推薦器", topRated: "高分電影", blog: "部落格", about: "關於", categories: "分類", search: "搜尋", discover: "探索", tools: "工具", language: "語言", comingSoon: "即將上映", menu: "選單", more: "更多" },
  "ja-JP": { home: "ホーム", movies: "映画", upcoming: "公開予定", calendar: "2026 カレンダー", recommender: "おすすめ", topRated: "高評価", blog: "ブログ", about: "概要", categories: "カテゴリ", search: "検索", discover: "見つける", tools: "ツール", language: "言語", comingSoon: "近日公開", menu: "メニュー", more: "その他" },
  "ko-KR": { home: "홈", movies: "영화", upcoming: "개봉 예정", calendar: "2026 캘린더", recommender: "추천", topRated: "평점 높은", blog: "블로그", about: "소개", categories: "카테고리", search: "검색", discover: "탐색", tools: "도구", language: "언어", comingSoon: "개봉 예정", menu: "메뉴", more: "더보기" },
  "th-TH": { home: "หน้าแรก", movies: "ภาพยนตร์", upcoming: "เร็ว ๆ นี้", calendar: "ปฏิทิน 2026", recommender: "แนะนำ", topRated: "คะแนนสูงสุด", blog: "บล็อก", about: "เกี่ยวกับ", categories: "หมวดหมู่", search: "ค้นหา", discover: "ค้นพบ", tools: "เครื่องมือ", language: "ภาษา", comingSoon: "เร็ว ๆ นี้", menu: "เมนู", more: "เพิ่มเติม" },
  "vi-VN": { home: "Trang chủ", movies: "Phim", upcoming: "Sắp chiếu", calendar: "Lịch 2026", recommender: "Gợi ý", topRated: "Điểm cao", blog: "Blog", about: "Giới thiệu", categories: "Thể loại", search: "Tìm kiếm", discover: "Khám phá", tools: "Công cụ", language: "Ngôn ngữ", comingSoon: "Sắp chiếu", menu: "Menu", more: "Thêm" },
  "id-ID": { home: "Beranda", movies: "Film", upcoming: "Segera", calendar: "Kalender 2026", recommender: "Rekomendasi", topRated: "Rating Tertinggi", blog: "Blog", about: "Tentang", categories: "Kategori", search: "Cari", discover: "Jelajahi", tools: "Alat", language: "Bahasa", comingSoon: "Segera Tayang", menu: "Menu", more: "Lainnya" },
  "ms-MY": { home: "Laman Utama", movies: "Filem", upcoming: "Akan Datang", calendar: "Kalendar 2026", recommender: "Cadangan", topRated: "Penilaian Tertinggi", blog: "Blog", about: "Tentang", categories: "Kategori", search: "Cari", discover: "Terokai", tools: "Alat", language: "Bahasa", comingSoon: "Akan Datang", menu: "Menu", more: "Lagi" },
  "tl-PH": { home: "Home", movies: "Mga Pelikula", upcoming: "Paparating", calendar: "Kalendaryo 2026", recommender: "Rekomendasyon", topRated: "Pinakamataas", blog: "Blog", about: "Tungkol", categories: "Kategorya", search: "Maghanap", discover: "Tuklasin", tools: "Mga Tool", language: "Wika", comingSoon: "Paparating", menu: "Menu", more: "Higit pa" },
};

type Ctx = { lang: string; setLang: (code: string) => void; t: (key: TKey) => string; dir: "ltr" | "rtl" };

const LanguageContext = createContext<Ctx>({ lang: "en-US", setLang: () => {}, t: (k) => EN[k], dir: "ltr" });

const STORAGE_KEY = "zm-language";

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState("en-US");
  const queryClient = useQueryClient();

  // Read persisted choice after hydration so SSR and first client render match.
  useEffect(() => {
    const stored = typeof window !== "undefined" ? window.localStorage.getItem(STORAGE_KEY) : null;
    if (stored && LANGUAGES.some((l) => l.code === stored) && stored !== "en-US") {
      setContentLanguage(stored);
      setLangState(stored);
      queryClient.invalidateQueries({ queryKey: ["tmdb"] });
    }
  }, [queryClient]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.lang = lang.split("-")[0];
    document.documentElement.dir = RTL.has(lang) ? "rtl" : "ltr";
  }, [lang]);

  const setLang = useCallback((code: string) => {
    setContentLanguage(code);
    setLangState(code);
    try { window.localStorage.setItem(STORAGE_KEY, code); } catch { /* storage unavailable */ }
    queryClient.invalidateQueries({ queryKey: ["tmdb"] });
  }, [queryClient]);

  const value = useMemo<Ctx>(() => {
    const dict = DICTS[lang] ?? {};
    return {
      lang,
      setLang,
      t: (key: TKey) => dict[key] ?? EN[key],
      dir: RTL.has(lang) ? "rtl" : "ltr",
    };
  }, [lang, setLang]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useI18n() {
  return useContext(LanguageContext);
}
