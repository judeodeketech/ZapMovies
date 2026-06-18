import { createFileRoute, redirect } from "@tanstack/react-router";

// Alias: /categories/<slug> → /category/<slug>
export const Route = createFileRoute("/categories/$slug")({
  beforeLoad: ({ params }) => {
    throw redirect({ to: "/category/$slug", params: { slug: params.slug }, replace: true });
  },
});
