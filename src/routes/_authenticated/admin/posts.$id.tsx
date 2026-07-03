import { createFileRoute } from "@tanstack/react-router";
import { PostEditorForm } from "@/components/blog/PostEditorForm";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { getAdminPost, upsertBlogPost } from "@/lib/api/blog.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/posts/$id")({
  component: EditPost,
});

function EditPost() {
  const { id } = Route.useParams();
  const get = useServerFn(getAdminPost);
  const save = useServerFn(upsertBlogPost);
  const { data: post, isLoading, refetch } = useQuery({
    queryKey: ["admin", "post", id],
    queryFn: () => get({ data: { id } }),
  });

  if (isLoading || !post) return <div className="text-muted-foreground">Loading…</div>;

  return (
    <PostEditorForm
      initial={post}
      onSubmit={async (payload) => {
        try {
          await save({ data: { ...payload, id } });
          toast.success("Saved");
          refetch();
        } catch (e) { toast.error(e instanceof Error ? e.message : "Save failed"); }
      }}
    />
  );
}
