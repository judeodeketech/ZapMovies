/**
 * Bot guard: blocks abusive scrapers / AI content harvesters and rate-limits
 * aggressive anonymous traffic, WITHOUT ever touching legitimate search engine
 * crawlers (Google, Bing, DuckDuckGo, Yandex, Baidu, Apple, social preview bots).
 *
 * Runs in front of SSR in src/server.ts.
 */

// Search engines + social preview fetchers — always allowed, never rate limited.
const ALLOWED_BOTS = [
  "googlebot",
  "google-inspectiontool",
  "storebot-google",
  "google-site-verification",
  "googleother",
  "adsbot-google",
  "mediapartners-google",
  "apis-google",
  "feedfetcher-google",
  "bingbot",
  "bingpreview",
  "adidxbot",
  "msnbot",
  "duckduckbot",
  "duckassistbot",
  "slurp",
  "yandex",
  "baiduspider",
  "sogou",
  "naver",
  "yeti",
  "seznambot",
  "applebot",
  "petalbot",
  "facebookexternalhit",
  "facebookcatalog",
  "twitterbot",
  "linkedinbot",
  "pinterestbot",
  "slackbot",
  "telegrambot",
  "whatsapp",
  "discordbot",
  "redditbot",
  "embedly",
  "ahrefsbot",
  "ahrefssiteaudit",
  "lighthouse",
  "chrome-lighthouse",
  "uptimerobot",
  "vercel",
  "cloudflare",
];

// Content scrapers, AI harvesters, SEO spiders and script libraries that
// generate load without sending users. Blocked with 403.
const BLOCKED_BOTS = [
  // AI / LLM harvesters
  "gptbot",
  "oai-searchbot",
  "chatgpt-user",
  "ccbot",
  "claudebot",
  "claude-web",
  "anthropic-ai",
  "google-extended",
  "perplexitybot",
  "perplexity-user",
  "youbot",
  "bytespider",
  "diffbot",
  "imagesiftbot",
  "omgili",
  "omgilibot",
  "timpibot",
  "cohere-ai",
  "cohere-training-data-crawler",
  "meta-externalagent",
  "meta-externalfetcher",
  "facebookbot",
  "amazonbot",
  "applebot-extended",
  "webzio-extended",
  "ai2bot",
  "scrapy",
  "firecrawl",
  "brightbot",
  "novaact",
  "operator",
  // SEO / commercial spiders
  "semrushbot",
  "mj12bot",
  "dotbot",
  "blexbot",
  "dataforseobot",
  "serpstatbot",
  "megaindex",
  "seokicks",
  "seznamemailproxy",
  "zoominfobot",
  "linkdexbot",
  "spbot",
  "barkrowler",
  "sitebulb",
  "screaming frog",
  // Generic scraping tooling
  "python-requests",
  "python-urllib",
  "aiohttp",
  "httpx",
  "libwww-perl",
  "lwp::simple",
  "java/",
  "okhttp",
  "go-http-client",
  "http_request2",
  "guzzlehttp",
  "curl/",
  "wget",
  "phantomjs",
  "headlesschrome",
  "puppeteer",
  "playwright",
  "selenium",
  "node-fetch",
  "axios/",
  "colly",
  "httrack",
  "webcopier",
  "webzip",
  "teleport",
  "grab-site",
  "sitesucker",
  "offline explorer",
];

/** Paths that must always stay reachable (verification, feeds, ads.txt...). */
const ALWAYS_OPEN = [
  "/robots.txt",
  "/sitemap.xml",
  "/rss.xml",
  "/releases.xml",
  "/llms.txt",
  "/favicon.png",
  "/ads.txt",
];

type Bucket = { count: number; reset: number };

// Per-isolate sliding window. Not a global limiter, but enough to blunt the
// single-IP hammering that drives most of the API cost.
const buckets = new Map<string, Bucket>();
const WINDOW_MS = 60_000;
const MAX_PAGES_PER_WINDOW = 120;
const MAX_BUCKETS = 5000;

function clientIp(request: Request): string {
  const h = request.headers;
  return (
    h.get("cf-connecting-ip") ??
    h.get("x-real-ip") ??
    (h.get("x-forwarded-for") ?? "").split(",")[0].trim() ??
    "unknown"
  );
}

function matches(ua: string, list: string[]) {
  return list.some((needle) => ua.includes(needle));
}

export type GuardResult = { blocked: Response } | null;

export function botGuard(request: Request): GuardResult {
  const url = new URL(request.url);
  const path = url.pathname;

  if (ALWAYS_OPEN.includes(path) || path.startsWith("/api/public/img/") || path.startsWith("/assets/") || path.startsWith("/_build/")) {
    return null;
  }

  const ua = (request.headers.get("user-agent") ?? "").toLowerCase();

  // Legitimate crawlers pass straight through, unlimited.
  if (matches(ua, ALLOWED_BOTS)) return null;

  // No user agent at all on a page request is almost always a script.
  if (!ua) {
    return { blocked: deny("Missing user agent") };
  }

  if (matches(ua, BLOCKED_BOTS)) {
    return { blocked: deny("Automated content scraping is not permitted on this site.") };
  }

  // Rate limit everything else (real browsers included, generously).
  const key = clientIp(request);
  const now = Date.now();
  let bucket = buckets.get(key);
  if (!bucket || bucket.reset < now) {
    bucket = { count: 0, reset: now + WINDOW_MS };
    if (buckets.size > MAX_BUCKETS) buckets.clear();
    buckets.set(key, bucket);
  }
  bucket.count += 1;

  if (bucket.count > MAX_PAGES_PER_WINDOW) {
    const retry = Math.max(1, Math.ceil((bucket.reset - now) / 1000));
    return {
      blocked: new Response("Too many requests. Please slow down.", {
        status: 429,
        headers: {
          "retry-after": String(retry),
          "content-type": "text/plain; charset=utf-8",
          "cache-control": "no-store",
        },
      }),
    };
  }

  return null;
}

function deny(message: string) {
  return new Response(message, {
    status: 403,
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "no-store",
      "x-robots-tag": "noindex",
    },
  });
}
