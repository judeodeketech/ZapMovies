import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { PostEditorForm } from "@/components/blog/PostEditorForm";
import { useServerFn } from "@tanstack/react-start";
import { upsertBlogPost } from "@/lib/api/blog.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/posts/new")({
  component: NewPost,
});

function NewPost() {
  const save = useServerFn(upsertBlogPost);
  const navigate = useNavigate();
  return (
    <PostEditorForm
      onSubmit={async (payload) => {
        try {
          const r = await save({ data: payload });
          toast.success("Saved");
          navigate({ to: "/admin/posts/$id", params: { id: r.id! } });
        } catch (e) { toast.error(e instanceof Error ? e.message : "Save failed"); }
      }}
    />
  );
}
