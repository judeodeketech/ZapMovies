import { createFileRoute } from "@tanstack/react-router";

/**
 * Poster/backdrop proxy.
 *
 * Some networks, ISPs and browser extensions block image.tmdb.org, which left
 * cards with broken images. Serving the same files from our own domain fixes
 * that and lets us cache them aggressively at the edge.
 *
 * URL shape: /api/public/img/w500/abc123.jpg
 */

const ALLOWED_SIZES = new Set([
  "w92", "w154", "w185", "w200", "w300", "w342", "w500", "w780", "w1280", "h632", "original",
]);

const FILE_RE = /^[A-Za-z0-9._-]+\.(jpg|jpeg|png|webp|svg)$/i;

export const Route = createFileRoute("/api/public/img/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const splat = (params as { _splat?: string })._splat ?? "";
        const [size, file] = splat.split("/");

        if (!size || !file || !ALLOWED_SIZES.has(size) || !FILE_RE.test(file)) {
          return new Response("Not found", { status: 404 });
        }

        try {
          const upstream = await fetch(`https://image.tmdb.org/t/p/${size}/${file}`, {
            headers: { accept: "image/*" },
          });
          if (!upstream.ok || !upstream.body) {
            return new Response("Not found", { status: 404 });
          }
          return new Response(upstream.body, {
            status: 200,
            headers: {
              "content-type": upstream.headers.get("content-type") ?? "image/jpeg",
              "cache-control": "public, max-age=604800, s-maxage=2592000, immutable",
            },
          });
        } catch {
          return new Response("Image unavailable", { status: 502 });
        }
      },
    },
  },
});
