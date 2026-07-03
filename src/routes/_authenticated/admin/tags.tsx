import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { listTags, upsertTag, deleteTag } from "@/lib/api/blog.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Trash2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/tags")({ component: Tags });

function Tags() {
  const list = useServerFn(listTags);
  const up = useServerFn(upsertTag);
  const del = useServerFn(deleteTag);
  const qc = useQueryClient();
  const { data = [] } = useQuery({ queryKey: ["blog","tags"], queryFn: () => list() });
  const [name, setName] = useState("");

  return (
    <div>
      <h1 className="text-3xl font-black mb-6">Tags</h1>
      <div className="flex gap-2 mb-6">
        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="New tag" />
        <Button onClick={async () => { if (!name.trim()) return; await up({ data: { name: name.trim() } }); setName(""); qc.invalidateQueries({ queryKey: ["blog","tags"] }); }}>Add</Button>
      </div>
      <div className="flex flex-wrap gap-2">
        {data.map((t) => (
          <span key={t.id} className="flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-sm">
            #{t.name}
            <button onClick={async () => { await del({ data: { id: t.id } }); qc.invalidateQueries({ queryKey: ["blog","tags"] }); }} className="text-muted-foreground hover:text-destructive"><Trash2 className="h-3 w-3" /></button>
          </span>
        ))}
      </div>
    </div>
  );
}
