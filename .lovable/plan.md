## Scope

Four workstreams, delivered together. No changes to the existing homepage sections, movie detail layout, or navigation styling.

---

### 1. Small fixes (quick)

- **Watch Online link**: change `WATCH_ONLINE_URL` in `src/lib/api/movies-api.ts` to `https://avouchlawsrethink.com/eqswqe6k?key=af213d34484d28ef20b1d344801a0de1`. All buttons already read from this constant.
- **Social preview image on movie pages**: use the movie's YouTube trailer thumbnail (`https://img.youtube.com/vi/{youtubeId}/maxresdefault.jpg`) as `og:image` / `twitter:image` when a trailer exists, falling back to the TMDB backdrop, then poster. Applied in `src/routes/movie.$slug.tsx` `head()`.

---

### 2. Admin gating — restrict to `urbankenya3@gmail.com` only

Currently the DB trigger `handle_new_user` grants admin to `judeodeke60@gmail.com`. Migration will:

- Update the trigger so ONLY `urbankenya3@gmail.com` is auto-granted `admin`.
- Revoke `admin` from any other user in `user_roles` (one-time cleanup).
- Ensure `urbankenya3@gmail.com`, if it already exists in `auth.users`, has the admin row inserted.

Frontend:
- `AuthMenu` / `Header` only render the "Admin" link when `has_role(uid, 'admin')` is true (server-checked via a `getIsAdmin` server function, cached in React Query). Non-admins never see the link.
- `/admin/*` routes live under `src/routes/_authenticated/admin/` with a `beforeLoad` that calls `getIsAdmin` and redirects `/` if false. Server functions for admin actions verify `has_role` before every mutation.

---

### 3. Blog CMS (Medium-style)

**Data model (new migration):**

- `blog_categories` — `id`, `slug` (unique), `name`, `description`
- `blog_tags` — `id`, `slug` (unique), `name`
- `blog_authors` — `id` (uuid, FK `auth.users`), `slug` (unique), `display_name`, `avatar_url`, `bio`, `twitter`, `website`
- `blog_posts` — `id`, `slug` (unique), `title`, `subtitle`, `excerpt`, `content_html`, `content_json` (Tiptap doc), `featured_image_url`, `featured_image_alt`, `seo_title`, `seo_description`, `canonical_url`, `status` ('draft'|'scheduled'|'published'|'archived'), `published_at`, `scheduled_for`, `author_id`, `category_id`, `reading_time_minutes`, `word_count`, `views_count`, `created_at`, `updated_at`
- `blog_post_tags` — join table
- `blog_post_revisions` — `id`, `post_id`, `content_json`, `created_at`, `created_by`
- `blog_slug_redirects` — `old_slug`, `post_id` (for slug-change redirects)

RLS: public `SELECT` on published posts / categories / tags / authors only. All writes gated by `has_role(uid, 'admin')`. Public reads scoped to `status='published' AND published_at <= now()`. Grants: `anon` SELECT on public tables, `authenticated` SELECT + admin writes via policy, `service_role` ALL.

**Storage bucket**: `blog-images` (public) for featured images and inline uploads.

**Server functions** (`src/lib/api/blog.functions.ts`):
- Public: `listPublishedPosts({page, category?, tag?, author?, q?})`, `getPublishedPostBySlug(slug)`, `listCategories`, `listTags`, `getAuthorBySlug`, `relatedPosts(postId)`, publishes handled via publishable server client so SSR loaders work.
- Admin (with `requireSupabaseAuth` + admin check): `createPost`, `updatePost`, `deletePost`, `publishPost`, `schedulePost`, `saveDraft`, `uploadImage` (signs upload), `createCategory`, `createTag`, revisions list/restore.
- A scheduled cron via `/api/public/cron/publish-scheduled` (secret-guarded) promotes `scheduled` → `published` when `scheduled_for <= now()`.

**Editor**: Tiptap (`@tiptap/react`, StarterKit, image, link, table, code-block, youtube, placeholder, character-count) with a custom Medium-style toolbar, slash menu, autosave (debounced `saveDraft`), word counter, reading time, focus mode, live preview toggle, drag-and-drop image upload to the storage bucket. Internal-link suggester queries movies/actors/directors/existing posts.

**Featured image pipeline**: on upload, resize to multiple widths client-side (canvas → WebP) and upload originals + `-800.webp`, `-1200.webp`, `-1600.webp`. Store base URL; consumers pick sizes.

**Routes (public)**:
- `/blog` — replaces current `src/routes/blog.index.tsx`. Lists published posts with pagination + search + category/tag filters. Loader uses public server fn.
- `/blog/$slug` — replaces current `src/routes/blog.$slug.tsx`. Full article page: breadcrumbs, featured image, author card, TOC (generated from headings), sticky share buttons (FB/X/WhatsApp/Telegram/LinkedIn/Pinterest/Email/Copy), prev/next, related, tags, categories. `head()` emits full SEO tags (title, description, canonical, OG, Twitter, `article:published_time`, `article:modified_time`, `article:author`, Article + BreadcrumbList JSON-LD, featured image as `og:image`).
- `/blog/category/$slug`, `/blog/tag/$slug`, `/blog/author/$slug` — filtered lists with proper meta.

**Routes (admin)** under `src/routes/_authenticated/admin/`:
- `admin.tsx` — layout with sidebar (Posts, Categories, Tags, Media, Analytics, Sitemap status).
- `admin/posts.index.tsx` — table with status filter, search, draft/publish/schedule/delete actions.
- `admin/posts.new.tsx` / `admin/posts.$id.tsx` — editor with SEO panel, featured image, category, tags, schedule picker, revision history sidebar, SEO score checker (warnings for missing title/description/alt/word count/duplicate slug/H1 count/missing image/no internal links).
- `admin/categories.tsx`, `admin/tags.tsx`, `admin/media.tsx`, `admin/analytics.tsx`.

**Sitemaps & RSS** (new server routes):
- Update `src/routes/sitemap[.]xml.tsx` to include blog posts.
- New `src/routes/blog-sitemap[.]xml.tsx` — only blog URLs, with correct ISO 8601 `lastmod` from `updated_at`.
- New `src/routes/rss[.]xml.tsx` — RSS 2.0 feed of latest 20 published posts.
- Robots.txt: add `Sitemap: https://zapmovies.lovable.app/blog-sitemap.xml`.

**Slug redirects**: middleware in `/blog/$slug` loader — if slug not found, check `blog_slug_redirects` and issue 301 via TanStack `redirect()`.

**Homepage stays untouched** — no blog imports added to `src/routes/index.tsx`.

**View tracking**: `POST /api/public/blog/view` increments `views_count` (rate-limited by IP hash + post_id in memory-free way via a small `blog_post_views` insert table used for analytics).

**Analytics dashboard**: aggregates from `blog_post_views` (views over time, top posts, referrer, country via CF header, device via UA parse). Simple charts using existing recharts.

---

### 4. Out of scope (call out to user)

- Full comment system — will scaffold a `blog_comments` table + basic list/add form, but no moderation queue, threading, or spam filtering.
- Newsletter signup — will add an email-capture form storing to `newsletter_subscribers`; actual sending needs an email provider (not wired).
- Real Google Search Console click data — analytics uses on-site telemetry only.
- Ad-slot management — will render fixed positions using existing `AdBanner` components; no per-post ad config UI.

---

### Technical notes

- All new blog tables get `GRANT` blocks + RLS in the same migration, per project conventions.
- Public loaders use publishable server client + narrow `TO anon` SELECT policies; admin loaders use `requireSupabaseAuth` under `_authenticated/admin`.
- OG image URLs are absolute (`https://zapmovies.lovable.app/...` for uploaded assets, direct Supabase storage URLs otherwise).
- Tiptap output is sanitized server-side (DOMPurify equivalent — `isomorphic-dompurify`) before saving `content_html`.
- Zod validation on every admin server fn.

Given the size, I'll deliver in this order in a single build pass: fixes → admin gating migration → blog schema migration + storage bucket → server functions → admin UI → public blog routes → sitemaps/RSS/head metadata. Ready to proceed on approval.