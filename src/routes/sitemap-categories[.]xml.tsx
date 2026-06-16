import { createFileRoute } from "@tanstack/react-router";
import { BASE_URL, isoDate, xmlResponse } from "@/lib/sitemap-utils";

const categorySlugs = [
  "action","adventure","animation","comedy","crime","documentary",
  "drama","family","fantasy","history","horror","music","mystery",
  "romance","sci-fi","thriller","war","western",
];

export const Route = createFileRoute("/sitemap-categories.xml")({
  server: {
    handlers: {
      GET: async () => {
        const today = isoDate();
        const urls = categorySlugs
          .map(
            (s) =>
              `  <url><loc>${BASE_URL}/category/${s}</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>0.7</priority></url>`,
          )
          .join("\n");
        return xmlResponse(
          `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`,
        );
      },
    },
  },
});
