import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { personBySlugQuery } from "@/lib/api/movies-api";
import { Button } from "@/components/ui/button";
import { buildHead, PersonPage } from "./actor.$slug";

export const Route = createFileRoute("/director/$slug")({
  loader: ({ context, params }) => context.queryClient.ensureQueryData(personBySlugQuery(params.slug, "director")),
  head: ({ params, loaderData }) => buildHead("director", params.slug, loaderData),
  component: () => <PersonPage role="director" />,
  errorComponent: ({ error }) => (
    <SiteLayout>
      <div className="container-page py-32 text-center">
        <h1 className="text-3xl font-black">Director not found</h1>
        <p className="text-muted-foreground mt-2">{error.message}</p>
        <Button asChild className="mt-6"><Link to="/movies">Browse movies</Link></Button>
      </div>
    </SiteLayout>
  ),
  notFoundComponent: () => (
    <SiteLayout>
      <div className="container-page py-32 text-center">
        <h1 className="text-3xl font-black">Director not found</h1>
        <Button asChild className="mt-6"><Link to="/">Back home</Link></Button>
      </div>
    </SiteLayout>
  ),
});
