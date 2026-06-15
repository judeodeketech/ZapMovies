import { createFileRoute, redirect } from "@tanstack/react-router";
import { movieDetailQuery, movieSlug } from "@/lib/api/movies-api";

export const Route = createFileRoute("/movies/tmdb/$id")({
  loader: async ({ context, params }) => {
    const m = await context.queryClient.ensureQueryData(movieDetailQuery(params.id));
    throw redirect({
      to: "/movie/$slug",
      params: { slug: movieSlug(m.title, m.releaseDate) },
      statusCode: 301,
    });
  },
  component: () => null,
});
