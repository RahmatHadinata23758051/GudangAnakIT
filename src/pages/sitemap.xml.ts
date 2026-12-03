import type { APIRoute } from "astro";
import { getAllPublishedBooks } from "@/data/books";
import { getCurriculumForBook } from "@/data/curriculum";
import { withBase } from "@/lib/urls";

export const GET: APIRoute = ({ site }) => {
  const origin = (site?.toString() || "https://gudanganakit.pages.dev").replace(/\/$/, "");
  const paths: string[] = [withBase("/"), withBase("/library/")];

  for (const book of getAllPublishedBooks()) {
    paths.push(withBase(`/learn/${book.slug}/`));
    paths.push(withBase(`/learn/${book.slug}/glossary/`));
    paths.push(withBase(`/learn/${book.slug}/coverage/`));
    for (const ch of getCurriculumForBook(book.id)) {
      paths.push(withBase(`/learn/${book.slug}/${ch.slug}/`));
    }
  }

  const urls = paths
    .map(
      (p) => `  <url>
    <loc>${origin}${p}</loc>
    <changefreq>weekly</changefreq>
  </url>`
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
    },
  });
};
