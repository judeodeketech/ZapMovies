/**
 * Bot guard: blocks abusive scrapers / AI content harvesters and rate-limits
 * aggressive anonymous traffic, WITHOUT ever touching legitimate search engine
 * crawlers (Google, Bing, DuckDuckGo, Yandex, Baidu, Apple, social preview bots).
 *
 * Hardened layers:
 *  1. Blocklist of known harvesters / SEO spiders / scripting clients.
 *  2. Cryptographically-useless UA spoofing defeated by reverse-DNS verification
 *     of anything claiming to be Googlebot / Bingbot / etc.
 *  3. Browser-fingerprint header checks on HTML document requests.
 *  4. Two-tier rate limiting (burst + sustained) per IP.
 *  5. Honeypot paths that instantly ban a client for the window.
 *
 * Runs in front of SSR in src/server.ts.
 */

// Search engines + social preview fetchers — allowed, but the ones listed in
// VERIFIABLE_CRAWLERS must prove ownership via reverse DNS.
const ALLOWED_BOTS = [
  "googlebot", "google-inspectiontool", "storebot-google", "google-site-verification",
  "googleother", "adsbot-google", "mediapartners-google", "apis-google", "feedfetcher-google",
  "bingbot", "bingpreview", "adidxbot", "msnbot",
  "duckduckbot", "duckassistbot", "slurp", "yandex", "baiduspider", "sogou", "naver", "yeti",
  "seznambot", "applebot", "petalbot",
  "facebookexternalhit", "facebookcatalog", "twitterbot", "linkedinbot", "pinterestbot",
  "slackbot", "telegrambot", "whatsapp", "discordbot", "redditbot", "embedly",
  "ahrefsbot", "ahrefssiteaudit", "lighthouse", "chrome-lighthouse",
  "uptimerobot", "vercel", "cloudflare",
];

/** UA token -> hostname suffixes that a genuine crawler must reverse-resolve to. */
const VERIFIABLE_CRAWLERS: { token: string; suffixes: string[] }[] = [
  { token: "googlebot", suffixes: [".googlebot.com", ".google.com"] },
  { token: "google-inspectiontool", suffixes: [".googlebot.com", ".google.com"] },
  { token: "googleother", suffixes: [".googlebot.com", ".google.com"] },
  { token: "adsbot-google", suffixes: [".googlebot.com", ".google.com"] },
  { token: "storebot-google", suffixes: [".googlebot.com", ".google.com"] },
  { token: "bingbot", suffixes: [".search.msn.com"] },
  { token: "adidxbot", suffixes: [".search.msn.com"] },
  { token: "msnbot", suffixes: [".search.msn.com"] },
  { token: "yandex", suffixes: [".yandex.ru", ".yandex.net", ".yandex.com"] },
  { token: "baiduspider", suffixes: [".baidu.com", ".baidu.jp"] },
  { token: "applebot", suffixes: [".applebot.apple.com", ".apple.com"] },
  { token: "petalbot", suffixes: [".petalsearch.com", ".aspiegel.com", ".huawei.com"] },
  { token: "slurp", suffixes: [".yahoo.com", ".yahoo.net"] },
];

// Content scrapers, AI harvesters, SEO spiders and script libraries that
// generate load without sending users. Blocked with 403.
const BLOCKED_BOTS = [
  // AI / LLM harvesters
  "gptbot", "oai-searchbot", "chatgpt-user", "ccbot", "claudebot", "claude-web",
  "anthropic-ai", "google-extended", "perplexitybot", "perplexity-user", "youbot",
  "bytespider", "diffbot", "imagesiftbot", "omgili", "omgilibot", "timpibot",
  "cohere-ai", "cohere-training-data-crawler", "meta-externalagent", "meta-externalfetcher",
  "facebookbot", "amazonbot", "applebot-extended", "webzio-extended", "ai2bot",
  "scrapy", "firecrawl", "brightbot", "novaact", "operator", "kangaroo bot",
  "img2dataset", "iaskspider", "duckassistbot-extended", "panscient", "quillbot",
  "awario", "peer39", "velenpublicwebcrawler", "sidetrade",
  // SEO / commercial spiders
  "semrushbot", "mj12bot", "dotbot", "blexbot", "dataforseobot", "serpstatbot",
  "megaindex", "seokicks", "seznamemailproxy", "zoominfobot", "linkdexbot", "spbot",
  "barkrowler", "sitebulb", "screaming frog", "netcraftsurveyagent", "sistrix",
  "seostar", "cocolyzebot", "researchscan", "expanse", "internet-structure-research",
  // Generic scraping tooling
  "python-requests", "python-urllib", "python-httpx", "aiohttp", "httpx", "libwww-perl",
  "lwp::simple", "java/", "jakarta", "apache-httpclient", "okhttp", "go-http-client",
  "http_request2", "guzzlehttp", "curl/", "wget", "phantomjs", "headlesschrome",
  "puppeteer", "playwright", "selenium", "webdriver", "node-fetch", "axios/", "got (",
  "colly", "httrack", "webcopier", "webzip", "teleport", "grab-site", "sitesucker",
  "offline explorer", "cheerio", "beautifulsoup", "mechanize", "zgrab", "masscan",
  "nikto", "sqlmap", "nuclei", "dirbuster", "gobuster", "feedfetcher-", "rss reader",
];

/** Paths that must always stay reachable (verification, feeds, ads.txt...). */
const ALWAYS_OPEN = [
  "/robots.txt",
  "/sitemap.xml",
  "/video-sitemap.xml",
  "/rss.xml",
  "/releases.xml",
  "/llms.txt",
  "/favicon.png",
  "/ads.txt",
];

/** Hidden links exist to these paths; only a crawler harvesting hrefs hits them. */
const HONEYPOTS = ["/internal-archive", "/data-export-all", "/scrape-me"];

type Bucket = { count: number; burst: number; burstReset: number; reset: number; banned: number };

// Per-isolate sliding window. Not a global limiter, but enough to blunt the
// single-IP hammering that drives most of the API cost.
const buckets = new Map<string, Bucket>();
const WINDOW_MS = 60_000;
const BURST_MS = 10_000;
const MAX_PAGES_PER_WINDOW = 70;
const MAX_BURST = 18;
const BAN_MS = 10 * 60_000;
const MAX_BUCKETS = 5000;

// Reverse-DNS verification cache: ip -> { ok, expires }
const crawlerCache = new Map<string, { ok: boolean; expires: number }>();
const CRAWLER_TTL = 6 * 60 * 60_000;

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

async function dohLookup(name: string, type: "PTR" | "A"): Promise<string[]> {
  const res = await fetch(
    `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(name)}&type=${type}`,
    { headers: { accept: "application/dns-json" } },
  );
  if (!res.ok) throw new Error("doh failed");
  const json = (await res.json()) as { Answer?: { data: string }[] };
  return (json.Answer ?? []).map((a) => a.data.replace(/\.$/, "").toLowerCase());
}

/**
 * Confirm a self-declared crawler really belongs to the search engine it claims,
 * using the documented reverse + forward DNS check. Fails OPEN on DNS problems
 * so a resolver hiccup can never deindex the site.
 */
async function isVerifiedCrawler(ip: string, suffixes: string[]): Promise<boolean> {
  if (!/^\d+\.\d+\.\d+\.\d+$/.test(ip)) return true; // IPv6/unknown: don't risk blocking
  const cached = crawlerCache.get(ip);
  if (cached && cached.expires > Date.now()) return cached.ok;

  try {
    const rev = ip.split(".").reverse().join(".") + ".in-addr.arpa";
    const hosts = await dohLookup(rev, "PTR");
    if (hosts.length === 0) return true; // no PTR data — fail open
    const host = hosts.find((h) => suffixes.some((s) => h.endsWith(s)));
    let ok = false;
    if (host) {
      const forward = await dohLookup(host, "A");
      ok = forward.includes(ip);
    }
    if (crawlerCache.size > MAX_BUCKETS) crawlerCache.clear();
    crawlerCache.set(ip, { ok, expires: Date.now() + CRAWLER_TTL });
    return ok;
  } catch {
    return true; // DNS unavailable — never block a possible search engine
  }
}

export type GuardResult = { blocked: Response } | null;

export async function botGuard(request: Request): Promise<GuardResult> {
  const url = new URL(request.url);
  const path = url.pathname;

  if (
    ALWAYS_OPEN.includes(path) ||
    path.startsWith("/api/public/img/") ||
    path.startsWith("/api/public/blog-image/") ||
    path.startsWith("/assets/") ||
    path.startsWith("/_build/")
  ) {
    return null;
  }

  const ua = (request.headers.get("user-agent") ?? "").toLowerCase();
  const ip = clientIp(request);

  // Honeypot: only harvesters follow these hidden links.
  if (HONEYPOTS.some((p) => path.startsWith(p))) {
    ban(ip);
    return { blocked: deny("Automated content scraping is not permitted on this site.") };
  }

  const bucketBanned = buckets.get(ip);
  if (bucketBanned && bucketBanned.banned > Date.now()) {
    return { blocked: tooMany(Math.ceil((bucketBanned.banned - Date.now()) / 1000)) };
  }

  if (matches(ua, BLOCKED_BOTS)) {
    return { blocked: deny("Automated content scraping is not permitted on this site.") };
  }

  // Anything claiming to be a search engine must prove it.
  const claim = VERIFIABLE_CRAWLERS.find((c) => ua.includes(c.token));
  if (claim) {
    const verified = await isVerifiedCrawler(ip, claim.suffixes);
    if (!verified) {
      ban(ip);
      return { blocked: deny("Crawler identity could not be verified.") };
    }
    return null;
  }

  // Other allowed bots (social preview fetchers, monitors) pass through.
  if (matches(ua, ALLOWED_BOTS)) return null;

  // No user agent at all on a page request is almost always a script.
  if (!ua) return { blocked: deny("Missing user agent") };

  const accept = request.headers.get("accept") ?? "";
  const wantsHtml = accept.includes("text/html") || request.headers.get("sec-fetch-dest") === "document";

  // Real browsers always send these on document navigations. Scripted clients
  // pretending to be Chrome almost never send a coherent set.
  if (wantsHtml) {
    const lang = request.headers.get("accept-language");
    const encoding = request.headers.get("accept-encoding") ?? "";
    if (!lang || !encoding.includes("gzip") && !encoding.includes("br")) {
      return { blocked: deny("Request rejected") };
    }
    const claimsModern = ua.includes("chrome/") || ua.includes("firefox/") || ua.includes("safari/");
    const hasFetchMeta = !!request.headers.get("sec-fetch-mode") || ua.includes("safari/");
    if (claimsModern && !hasFetchMeta && !ua.includes("mobile")) {
      return { blocked: deny("Request rejected") };
    }
  }

  // Two-tier rate limiting for everything else (real browsers included).
  const now = Date.now();
  let bucket = buckets.get(ip);
  if (!bucket || bucket.reset < now) {
    bucket = { count: 0, burst: 0, burstReset: now + BURST_MS, reset: now + WINDOW_MS, banned: 0 };
    if (buckets.size > MAX_BUCKETS) buckets.clear();
    buckets.set(ip, bucket);
  }
  if (bucket.burstReset < now) {
    bucket.burst = 0;
    bucket.burstReset = now + BURST_MS;
  }
  bucket.count += 1;
  bucket.burst += 1;

  if (bucket.burst > MAX_BURST || bucket.count > MAX_PAGES_PER_WINDOW) {
    bucket.banned = now + BAN_MS;
    return { blocked: tooMany(Math.ceil(BAN_MS / 1000)) };
  }

  return null;
}

function ban(ip: string) {
  const now = Date.now();
  const b = buckets.get(ip) ?? { count: 0, burst: 0, burstReset: now + BURST_MS, reset: now + WINDOW_MS, banned: 0 };
  b.banned = now + BAN_MS;
  if (buckets.size > MAX_BUCKETS) buckets.clear();
  buckets.set(ip, b);
}

function tooMany(retry: number) {
  return new Response("Too many requests. Please slow down.", {
    status: 429,
    headers: {
      "retry-after": String(Math.max(1, retry)),
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "no-store",
    },
  });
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
