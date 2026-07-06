import { useEditor, EditorContent, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import CharacterCount from "@tiptap/extension-character-count";
import Youtube from "@tiptap/extension-youtube";
import { Markdown } from "tiptap-markdown";
import { Table } from "@tiptap/extension-table";
import { TableRow } from "@tiptap/extension-table-row";
import { TableCell } from "@tiptap/extension-table-cell";
import { TableHeader } from "@tiptap/extension-table-header";
import { useEffect, useRef } from "react";
import {
  Bold, Italic, Underline, Heading1, Heading2, Heading3, List, ListOrdered,
  Quote, Code, Undo, Redo, Link as LinkIcon, Image as ImageIcon, Youtube as YoutubeIcon,
  Minus, Table as TableIcon,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

type Props = {
  initialHTML?: string;
  initialJSON?: unknown;
  onChange: (payload: { html: string; json: unknown; wordCount: number }) => void;
  placeholder?: string;
};

export function BlogEditor({ initialHTML, initialJSON, onChange, placeholder }: Props) {
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3, 4] },
        link: false,
      }),
      Image.configure({ HTMLAttributes: { class: "rounded-xl my-4" } }),
      Link.configure({ openOnClick: false, HTMLAttributes: { class: "text-primary underline" } }),
      Placeholder.configure({ placeholder: placeholder ?? "Tell your story..." }),
      CharacterCount,
      Youtube.configure({ width: 720, height: 405, HTMLAttributes: { class: "rounded-xl my-4" } }),
      Table.configure({ resizable: true }),
      TableRow, TableCell, TableHeader,
      Markdown.configure({ html: true, transformPastedText: true, transformCopiedText: false, breaks: true, linkify: true }),
    ],
    content: (initialJSON as object) ?? initialHTML ?? "",
    editorProps: {
      attributes: {
        class:
          "prose prose-invert max-w-none min-h-[400px] focus:outline-none " +
          "prose-headings:font-black prose-h1:text-4xl prose-h2:text-3xl prose-h3:text-2xl " +
          "prose-p:text-lg prose-p:leading-relaxed prose-img:rounded-xl",
      },
    },
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      const json = editor.getJSON();
      const wordCount = editor.storage.characterCount?.words?.() ?? 0;
      onChangeRef.current({ html, json, wordCount });
    },
  });

  // Emit initial payload once
  useEffect(() => {
    if (editor) {
      onChangeRef.current({
        html: editor.getHTML(),
        json: editor.getJSON(),
        wordCount: editor.storage.characterCount?.words?.() ?? 0,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editor]);

  if (!editor) return <div className="min-h-[400px] rounded-xl border border-border bg-card p-6 text-muted-foreground">Loading editor…</div>;

  return (
    <div className="rounded-xl border border-border bg-card">
      <Toolbar editor={editor} />
      <div className="p-6">
        <EditorContent editor={editor} />
      </div>
      <div className="flex items-center justify-between px-4 py-2 border-t border-border text-xs text-muted-foreground">
        <span>{editor.storage.characterCount?.words?.() ?? 0} words</span>
        <span>{editor.storage.characterCount?.characters?.() ?? 0} characters</span>
      </div>
    </div>
  );
}

function Toolbar({ editor }: { editor: Editor }) {
  const fileRef = useRef<HTMLInputElement>(null);

  const btn = "h-8 w-8 grid place-items-center rounded hover:bg-accent text-muted-foreground data-[active=true]:bg-primary/20 data-[active=true]:text-primary";

  async function uploadInlineImage(file: File) {
    const path = `inline/${Date.now()}-${file.name.replace(/[^a-z0-9.\-_]/gi, "_")}`;
    const { error } = await supabase.storage.from("blog-images").upload(path, file, {
      contentType: file.type, upsert: false,
    });
    if (error) { alert("Upload failed: " + error.message); return; }
    const { data } = supabase.storage.from("blog-images").getPublicUrl(path);
    editor.chain().focus().setImage({ src: data.publicUrl, alt: file.name }).run();
  }

  return (
    <div className="flex flex-wrap items-center gap-1 border-b border-border px-3 py-2 sticky top-0 z-10 bg-card">
      <button className={btn} onClick={() => editor.chain().focus().toggleBold().run()} data-active={editor.isActive("bold")} aria-label="Bold"><Bold className="h-4 w-4" /></button>
      <button className={btn} onClick={() => editor.chain().focus().toggleItalic().run()} data-active={editor.isActive("italic")} aria-label="Italic"><Italic className="h-4 w-4" /></button>
      <button className={btn} onClick={() => editor.chain().focus().toggleStrike().run()} data-active={editor.isActive("strike")} aria-label="Strike"><Underline className="h-4 w-4" /></button>
      <div className="w-px h-6 bg-border mx-1" />
      <button className={btn} onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} data-active={editor.isActive("heading", { level: 1 })} aria-label="H1"><Heading1 className="h-4 w-4" /></button>
      <button className={btn} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} data-active={editor.isActive("heading", { level: 2 })} aria-label="H2"><Heading2 className="h-4 w-4" /></button>
      <button className={btn} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} data-active={editor.isActive("heading", { level: 3 })} aria-label="H3"><Heading3 className="h-4 w-4" /></button>
      <div className="w-px h-6 bg-border mx-1" />
      <button className={btn} onClick={() => editor.chain().focus().toggleBulletList().run()} data-active={editor.isActive("bulletList")} aria-label="Bullet list"><List className="h-4 w-4" /></button>
      <button className={btn} onClick={() => editor.chain().focus().toggleOrderedList().run()} data-active={editor.isActive("orderedList")} aria-label="Ordered list"><ListOrdered className="h-4 w-4" /></button>
      <button className={btn} onClick={() => editor.chain().focus().toggleBlockquote().run()} data-active={editor.isActive("blockquote")} aria-label="Quote"><Quote className="h-4 w-4" /></button>
      <button className={btn} onClick={() => editor.chain().focus().toggleCodeBlock().run()} data-active={editor.isActive("codeBlock")} aria-label="Code"><Code className="h-4 w-4" /></button>
      <button className={btn} onClick={() => editor.chain().focus().setHorizontalRule().run()} aria-label="Divider"><Minus className="h-4 w-4" /></button>
      <div className="w-px h-6 bg-border mx-1" />
      <button className={btn} onClick={() => {
        const url = prompt("Link URL:");
        if (url) editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
      }} aria-label="Link"><LinkIcon className="h-4 w-4" /></button>
      <button className={btn} onClick={() => fileRef.current?.click()} aria-label="Image"><ImageIcon className="h-4 w-4" /></button>
      <input type="file" ref={fileRef} accept="image/*" hidden onChange={(e) => {
        const file = e.target.files?.[0];
        if (file) uploadInlineImage(file);
        e.target.value = "";
      }} />
      <button className={btn} onClick={() => {
        const url = prompt("YouTube URL:");
        if (url) editor.chain().focus().setYoutubeVideo({ src: url }).run();
      }} aria-label="YouTube"><YoutubeIcon className="h-4 w-4" /></button>
      <button className={btn} onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()} aria-label="Table"><TableIcon className="h-4 w-4" /></button>
      <div className="w-px h-6 bg-border mx-1" />
      <button className={btn} onClick={() => editor.chain().focus().undo().run()} aria-label="Undo"><Undo className="h-4 w-4" /></button>
      <button className={btn} onClick={() => editor.chain().focus().redo().run()} aria-label="Redo"><Redo className="h-4 w-4" /></button>
    </div>
  );
}
