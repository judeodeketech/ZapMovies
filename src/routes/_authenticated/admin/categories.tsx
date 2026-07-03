import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { listCategories, upsertCategory, deleteCategory } from "@/lib/api/blog.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/categories")({ component: Cats });

function Cats() {
  const list = useServerFn(listCategories);
  const up = useServerFn(upsertCategory);
  const del = useServerFn(deleteCategory);
  const qc = useQueryClient();
  const { data = [] } = useQuery({ queryKey: ["blog","categories"], queryFn: () => list() });
  const [name, setName] = useState("");

  async function add() {
    if (!name.trim()) return;
    try { await up({ data: { name: name.trim() } }); setName(""); qc.invalidateQueries({ queryKey: ["blog","categories"] }); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Failed"); }
  }
  async function remove(id: string) {
    if (!confirm("Delete category?")) return;
    await del({ data: { id } }); qc.invalidateQueries({ queryKey: ["blog","categories"] });
  }

  return (
    <div>
      <h1 className="text-3xl font-black mb-6">Categories</h1>
      <div className="flex gap-2 mb-6">
        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="New category name" />
        <Button onClick={add}>Add</Button>
      </div>
      <div className="space-y-2">
        {data.map((c) => (
          <div key={c.id} className="flex items-center justify-between border border-border rounded-lg p-3 bg-card">
            <div><div className="font-semibold">{c.name}</div><div className="text-xs text-muted-foreground">/{c.slug}</div></div>
            <button onClick={() => remove(c.id)} className="text-muted-foreground hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
          </div>
        ))}
      </div>
    </div>
  );
}
