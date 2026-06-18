## Goal
Preserve the existing Zap Movies dark UI. Add live data population, dynamic categories, and a user account layer (auth, watchlist, ratings/reviews, profile). Admin CMS and articles are deferred to a later phase.

## Scope (this phase)

### 1. Homepage — live sections (no redesign)
Add new sections beneath the existing layout, each using the existing `LiveMovieCard` styling:
- Trending (today) — already present, keep
- Popular
- Top Rated
- Upcoming
- Now Playing
- This Week Releases (filter Now Playing → release_date within last 7 days)
- Editor's Picks (deterministic curated slice of top-rated)

Each card already shows poster, title, year, rating. Add a small genre chip row + "Watch Trailer" / "Watch Online" buttons reusing existing components.

### 2. Dynamic categories with pagination + infinite scroll
- `/categories/:slug` (alias of existing `/category/:slug`) — slugs: action, comedy, horror, drama, sci-fi, thriller, romance, animation, documentary, family, fantasy, mystery, crime, adventure
- Server fn fetches TMDB `discover/movie?with_genres=<id>&page=N`, cached via existing `tmdb_cache` table
- Infinite scroll via IntersectionObserver + `useInfiniteQuery`
- Keep existing card grid styling

### 3. Auth (Lovable Cloud)
- Enable email/password + Google OAuth (managed)
- `/auth` page — sign in / sign up / reset password tabs
- `/reset-password` page
- Header shows avatar dropdown when signed in (Profile, Watchlist, Sign out); "Sign in" link otherwise
- Browsing remains 100% public — no route gating except `/watchlist` and `/profile`

### 4. Database (single migration)
- `profiles` (id → auth.users, display_name, avatar_url) + trigger to auto-create on signup
- `user_roles` + `app_role` enum (`admin`, `user`) + `has_role()` security-definer fn; seed `judeodeke60@gmail.com` as admin once they sign up (via trigger on auth.users that promotes that email)
- `reviews` (user_id, tmdb_id, movie_slug, movie_title, poster_path, rating 1-10, body, created_at, updated_at) — unique (user_id, tmdb_id)
- `watchlist` (user_id, tmdb_id, movie_slug, title, poster_path, release_date, rating, added_at) — unique (user_id, tmdb_id)
- `recently_viewed` (user_id, tmdb_id, ..., viewed_at) — unique (user_id, tmdb_id), upsert on view
- RLS on all: owner can CRUD own rows; reviews readable by everyone (anon SELECT); watchlist/recently_viewed/profiles private to owner; profiles publicly readable by display_name only (separate view if needed — simpler: allow public SELECT on profiles since only display_name/avatar)
- GRANTs included per project rules

### 5. Reviews UI on movie page
- Average rating + count near IMDb rating
- Review list (paginated, 10 per page)
- "Write a review" form for signed-in users; edit/delete own; one review per movie per user enforced by unique constraint
- Server fns: `getMovieReviews`, `upsertReview`, `deleteReview`, `getMovieRatingSummary`

### 6. Watchlist
- "Add to watchlist" / "Remove" toggle button on movie cards and movie pages (signed-in only; signed-out shows inline "Sign in to save" prompt — no redirect)
- `/watchlist` page (under `_authenticated/`) — grid of saved movies, remove button

### 7. Profile
- `/profile` (under `_authenticated/`) tabs: My Reviews, My Watchlist, Recently Viewed
- Recently Viewed auto-populated by upsert on movie page view (signed-in only)
- Edit display_name + avatar URL

### 8. Header search — keep existing live search untouched

## Out of scope (next phase)
Admin dashboard, article CMS, analytics dashboard, actor/director pages, featured-movie pinning, internal-linking automation, article sitemap entries.

## Technical Details

### Files to create
- `supabase/migrations/<ts>_auth_reviews_watchlist.sql`
- `src/routes/auth.tsx`, `src/routes/reset-password.tsx`
- `src/routes/_authenticated/route.tsx` (managed scaffold), `src/routes/_authenticated/watchlist.tsx`, `src/routes/_authenticated/profile.tsx`
- `src/routes/categories.$slug.tsx` (alias) — reuse logic from existing `category.$slug.tsx`
- `src/components/AuthMenu.tsx`, `src/components/WatchlistButton.tsx`, `src/components/ReviewsSection.tsx`, `src/components/MovieRow.tsx` (section wrapper)
- `src/hooks/use-auth.tsx` — single onAuthStateChange listener wired in `__root.tsx` per rules
- `src/lib/api/user.functions.ts` — reviews, watchlist, recently-viewed, profile server fns (all `requireSupabaseAuth` except public review reads)
- `src/lib/api/tmdb-cache.functions.ts` — add `getCachedDiscoverByGenre(genreId, page)`, `getCachedNowPlaying`, `getCachedThisWeek`

### Files to edit
- `src/routes/index.tsx` — add Popular / Top Rated / Upcoming / Now Playing / This Week / Editor's Picks rows
- `src/routes/category.$slug.tsx` — switch to `useInfiniteQuery` for pagination
- `src/components/Header.tsx` — mount `AuthMenu`
- `src/components/LiveMovieCard.tsx` — add genre chips + watchlist toggle
- `src/routes/movie.$slug.tsx` — mount `ReviewsSection`, mount `WatchlistButton`, fire `recordRecentlyViewed` on mount
- `src/routes/__root.tsx` — wire single `onAuthStateChange` listener via `useAuth` provider
- `src/start.ts` — confirm `attachSupabaseAuth` present

### Auth provider
- Google OAuth via Lovable managed broker (`lovable.auth.signInWithOAuth("google", ...)`)
- Email/password with confirmation email (default Lovable templates — no custom branding this phase)
- Will call `supabase--configure_social_auth` for Google in the same turn

### Admin seeding
On first signup of `judeodeke60@gmail.com`, a trigger inserts `('admin')` into `user_roles`. This phase doesn't ship an admin UI — the role is reserved for the next phase.

## Order of operations
1. Migration (waits for your approval) →
2. Configure Google auth →
3. Build server fns + auth provider →
4. Build UI (homepage rows, infinite-scroll categories, reviews, watchlist, profile, auth pages) →
5. Wire into existing movie page + cards.
