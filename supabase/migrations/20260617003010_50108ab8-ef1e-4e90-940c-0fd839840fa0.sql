
CREATE TABLE public.movies_cache (
  tmdb_id BIGINT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  payload JSONB NOT NULL,
  last_fetched TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX movies_cache_slug_idx ON public.movies_cache (slug);
CREATE INDEX movies_cache_last_fetched_idx ON public.movies_cache (last_fetched);

GRANT SELECT ON public.movies_cache TO anon;
GRANT SELECT ON public.movies_cache TO authenticated;
GRANT ALL ON public.movies_cache TO service_role;
ALTER TABLE public.movies_cache ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read movies_cache" ON public.movies_cache FOR SELECT USING (true);

CREATE TABLE public.tmdb_cache (
  cache_key TEXT PRIMARY KEY,
  kind TEXT NOT NULL,
  payload JSONB NOT NULL,
  last_fetched TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX tmdb_cache_kind_idx ON public.tmdb_cache (kind);
CREATE INDEX tmdb_cache_last_fetched_idx ON public.tmdb_cache (last_fetched);

GRANT SELECT ON public.tmdb_cache TO anon;
GRANT SELECT ON public.tmdb_cache TO authenticated;
GRANT ALL ON public.tmdb_cache TO service_role;
ALTER TABLE public.tmdb_cache ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read tmdb_cache" ON public.tmdb_cache FOR SELECT USING (true);
