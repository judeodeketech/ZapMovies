import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { BlogEditor } from "./BlogEditor";
import { ArticleBody } from "./ArticleBody";
import { Eye, Pencil } from "lucide-react";
import { listCategories, listTags } from "@/lib/api/blog.functions";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

type Initial = {
  slug?: string; title: string; subtitle: string | null; excerpt: string | null;
  content_html: string; content_json: unknown;
  featured_image_url: string | null; featured_image_alt: string | null;
  seo_title: string | null; seo_description: string | null; canonical_url?: string | null;
  status: string; scheduled_for: string | null;
  category_id: string | null; tag_ids?: string[];
};

type Payload = {
  slug?: string; title: string; subtitle?: string | null; excerpt?: string | null;
  content_html: string; content_json: unknown;
  featured_image_url?: string | null; featured_image_alt?: string | null;
  seo_title?: string | null; seo_description?: string | null; canonical_url?: string | null;
  category_id?: string | null; tag_ids?: string[];
  status: "draft" | "scheduled" | "published"; scheduled_for?: string | null;
};

export function PostEditorForm({ initial, onSubmit }: { initial?: Initial; onSubmit: (p: Payload) => Promise<void> }) {
  const cats = useServerFn(listCategories);
  const tagsFn = useServerFn(listTags);
  const { data: categories = [] } = useQuery({ queryKey: ["blog","categories"], queryFn: () => cats() });
  const { data: allTags = [] } = useQuery({ queryKey: ["blog","tags"], queryFn: () => tagsFn() });

  const [title, setTitle] = useState(initial?.title ?? "");
  const [subtitle, setSubtitle] = useState(initial?.subtitle ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [excerpt, setExcerpt] = useState(initial?.excerpt ?? "");
  const [featured, setFeatured] = useState(initial?.featured_image_url ?? "");
  const [featuredAlt, setFeaturedAlt] = useState(initial?.featured_image_alt ?? "");
  const [seoTitle, setSeoTitle] = useState(initial?.seo_title ?? "");
  const [seoDesc, setSeoDesc] = useState(initial?.seo_description ?? "");
  const [canonical, setCanonical] = useState(initial?.canonical_url ?? "");
  const [categoryId, setCategoryId] = useState(initial?.category_id ?? "");
  const [tagIds, setTagIds] = useState<string[]>(initial?.tag_ids ?? []);
  const [scheduledFor, setScheduledFor] = useState(initial?.scheduled_for ?? "");
  const [content, setContent] = useState<{ html: string; json: unknown; wordCount: number }>({
    html: initial?.content_html ?? "", json: initial?.content_json ?? {}, wordCount: 0,
  });
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState(false);

  async function uploadFeatured(file: File) {
    const path = `featured/${Date.now()}-${file.name.replace(/[^a-z0-9.\-_]/gi, "_")}`;
    const { error } = await supabase.storage.from("blog-images").upload(path, file, { contentType: file.type });
    if (error) return toast.error(error.message);
    setFeatured(`/api/public/blog-image/${path}`);
    toast.success("Featured image uploaded");
  }


  async function submit(status: "draft" | "scheduled" | "published") {
    if (!title.trim()) return toast.error("Title required");
    if (status === "scheduled" && !scheduledFor) return toast.error("Pick a schedule date");
    setSaving(true);
    try {
      await onSubmit({
        title: title.trim(), subtitle: subtitle || null, slug: slug || undefined,
        excerpt: excerpt || null, content_html: content.html, content_json: content.json,
        featured_image_url: featured || null, featured_image_alt: featuredAlt || null,
        seo_title: seoTitle || null, seo_description: seoDesc || null, canonical_url: canonical || null,
        category_id: categoryId || null, tag_ids: tagIds,
        status, scheduled_for: status === "scheduled" ? new Date(scheduledFor).toISOString() : null,
      });
    } finally { setSaving(false); }
  }

  // SEO warnings
  const warnings: string[] = [];
  if (!title) warnings.push("Missing title");
  if (!seoDesc && !excerpt) warnings.push("Missing meta description");
  if (!featured) warnings.push("Missing featured image");
  if (content.wordCount < 300) warnings.push(`Only ${content.wordCount} words — aim for 300+`);
  if (!featuredAlt && featured) warnings.push("Missing featured image alt text");

  return (
    <div className="grid lg:grid-cols-[minmax(0,1fr)_320px] gap-6">
      <div className="space-y-4 min-w-0">
        <div className="flex items-center justify-between gap-3">
          <div className="inline-flex rounded-full border border-border bg-card p-1">
            <button type="button" onClick={() => setPreview(false)}
              className={`inline-flex items-center gap-1.5 px-3 h-8 rounded-full text-sm ${!preview ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>
              <Pencil className="h-3.5 w-3.5" /> Edit
            </button>
            <button type="button" onClick={() => setPreview(true)}
              className={`inline-flex items-center gap-1.5 px-3 h-8 rounded-full text-sm ${preview ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>
              <Eye className="h-3.5 w-3.5" /> Preview
            </button>
          </div>
          <span className="text-xs text-muted-foreground">{content.wordCount} words</span>
        </div>

        {preview ? (
          <article className="rounded-2xl border border-border bg-card p-6 md:p-10">
            {categories.find((c) => c.id === categoryId) && (
              <div className="text-xs font-semibold text-primary uppercase tracking-wider">
                {categories.find((c) => c.id === categoryId)!.name}
              </div>
            )}
            <h1 className="mt-3 text-3xl md:text-4xl font-black tracking-tight leading-tight">{title || "Untitled post"}</h1>
            {subtitle && <p className="mt-4 text-xl text-muted-foreground">{subtitle}</p>}
            <div className="mt-4 text-sm text-muted-foreground">
              {new Date().toLocaleDateString("en-US", { dateStyle: "long" })} · {Math.max(1, Math.round(content.wordCount / 200))} min read
            </div>
            {featured && <img src={featured} alt={featuredAlt || title} className="mt-8 w-full aspect-[16/9] rounded-2xl object-cover" />}
            {excerpt && <p className="mt-8 text-xl leading-relaxed text-foreground">{excerpt}</p>}
            <ArticleBody html={content.html} withAds={false} />
          </article>
        ) : (
          <>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Post title" className="text-3xl h-auto py-3 font-black" />
            <Input value={subtitle} onChange={(e) => setSubtitle(e.target.value)} placeholder="Subtitle (optional)" className="text-lg" />
            <BlogEditor initialHTML={initial?.content_html} initialJSON={initial?.content_json} onChange={setContent} />
          </>
        )}
      </div>
      <aside className="space-y-6">
        <div className="rounded-xl border border-border bg-card p-4 space-y-2">
          <Button onClick={() => submit("draft")} variant="secondary" className="w-full" disabled={saving}>Save draft</Button>
          <Button onClick={() => submit("published")} className="w-full" disabled={saving}>Publish now</Button>
          <div className="pt-2 border-t border-border space-y-2">
            <Input type="datetime-local" value={scheduledFor?.slice(0,16) ?? ""} onChange={(e) => setScheduledFor(e.target.value)} />
            <Button onClick={() => submit("scheduled")} variant="outline" className="w-full" disabled={saving}>Schedule</Button>
          </div>
        </div>

        {warnings.length > 0 && (
          <div className="rounded-xl border border-yellow-500/40 bg-yellow-500/10 p-4">
            <div className="font-semibold text-sm mb-2">SEO warnings ({warnings.length})</div>
            <ul className="text-xs text-muted-foreground list-disc pl-4 space-y-1">
              {warnings.map((w) => <li key={w}>{w}</li>)}
            </ul>
          </div>
        )}

        <div className="rounded-xl border border-border bg-card p-4 space-y-3">
          <Label>Featured image</Label>
          {featured && <img src={featured} alt="" className="w-full aspect-video object-cover rounded-lg" />}
          <input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && uploadFeatured(e.target.files[0])} className="text-xs" />
          <Input value={featuredAlt} onChange={(e) => setFeaturedAlt(e.target.value)} placeholder="Alt text" />
        </div>

        <div className="rounded-xl border border-border bg-card p-4 space-y-3">
          <Label>Slug</Label>
          <Input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="auto-generated" />
          <Label>Excerpt</Label>
          <Textarea value={excerpt ?? ""} onChange={(e) => setExcerpt(e.target.value)} rows={3} />
        </div>

        <div className="rounded-xl border border-border bg-card p-4 space-y-3">
          <Label>Category</Label>
          <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="w-full h-9 rounded-md bg-background border border-border px-2 text-sm">
            <option value="">— none —</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <Label>Tags</Label>
          <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto">
            {allTags.map((t) => {
              const on = tagIds.includes(t.id);
              return (
                <button key={t.id} type="button" onClick={() => setTagIds(on ? tagIds.filter((x) => x !== t.id) : [...tagIds, t.id])}
                  className={`text-xs px-2 py-1 rounded-full border ${on ? "bg-primary text-primary-foreground border-primary" : "border-border"}`}>
                  #{t.name}
                </button>
              );
            })}
            {!allTags.length && <span className="text-xs text-muted-foreground">Create tags in the Tags page</span>}
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-4 space-y-3">
          <Label>SEO title</Label>
          <Input value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} placeholder={title} />
          <Label>SEO description</Label>
          <Textarea value={seoDesc} onChange={(e) => setSeoDesc(e.target.value)} rows={3} />
          <Label>Canonical URL (optional)</Label>
          <Input value={canonical} onChange={(e) => setCanonical(e.target.value)} placeholder="https://zapmovies.lovable.app/blog/..." />
        </div>
      </aside>
    </div>
  );
}
