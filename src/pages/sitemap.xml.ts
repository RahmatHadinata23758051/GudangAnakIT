import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { getAllPublishedBooks } from "@/data/books";
import { getCurriculumForBook } from "@/data/curriculum";
import { getSiteOrigin, toAbsoluteUrl } from "@/lib/seo";
import { getChapterContentRelPath, getContentLastMod } from "@/lib/seoLastmod";
import { withBase } from "@/lib/urls";

interface SitemapEntry {
  loc: string;
  lastmod: string;
  changefreq: "weekly" | "monthly";
  priority: string;
}

export const GET: APIRoute = async ({ site }) => {
  const origin = getSiteOrigin(site);
  const fundamentals = await getCollection("fundamentals");
  const chapters = await getCollection("chapters");
  const statusByKey = new Map<string, string>(
    [...fundamentals, ...chapters].map((entry) => {
      const normalizedBookId =
        entry.data.bookId === "understanding-c" ? "c" : entry.data.bookId;
      return [`${normalizedBookId}:${entry.data.slug}`, entry.data.coverageStatus];
    })
  );

  const entries: SitemapEntry[] = [
    {
      loc: toAbsoluteUrl(origin, withBase("/")),
      lastmod: getContentLastMod("src/pages/index.astro", "2026-12-03"),
      changefreq: "weekly",
      priority: "1.0",
    },
    {
      loc: toAbsoluteUrl(origin, withBase("/library/")),
      lastmod: getContentLastMod("src/pages/library.astro", "2026-12-03"),
      changefreq: "weekly",
      priority: "0.9",
    },
    {
      loc: toAbsoluteUrl(origin, withBase("/about/")),
      lastmod: getContentLastMod("src/pages/about.astro", "2026-12-04"),
      changefreq: "monthly",
      priority: "0.7",
    },
  ];

  for (const book of getAllPublishedBooks()) {
    entries.push({
      loc: toAbsoluteUrl(origin, withBase(`/learn/${book.slug}/`)),
      lastmod: getContentLastMod("src/pages/learn/[bookSlug]/index.astro", book.updatedAt),
      changefreq: "weekly",
      priority: "0.9",
    });

    entries.push({
      loc: toAbsoluteUrl(origin, withBase(`/learn/${book.slug}/glossary/`)),
      lastmod: getContentLastMod("src/data/glossary.ts", book.updatedAt),
      changefreq: "monthly",
      priority: "0.6",
    });

    entries.push({
      loc: toAbsoluteUrl(origin, withBase(`/learn/${book.slug}/coverage/`)),
      lastmod: getContentLastMod("src/pages/learn/[bookSlug]/coverage.astro", book.updatedAt),
      changefreq: "monthly",
      priority: "0.5",
    });

    for (const ch of getCurriculumForBook(book.id)) {
      const status = statusByKey.get(`${book.id}:${ch.slug}`);
      // Exclude incomplete/draft chapters that have no published content yet
      if (!status || status === "Pending") {
        continue;
      }
      entries.push({
        loc: toAbsoluteUrl(origin, withBase(`/learn/${book.slug}/${ch.slug}/`)),
        lastmod: getContentLastMod(
          getChapterContentRelPath(ch.chapterNumber, ch.slug),
          book.updatedAt
        ),
        changefreq: "monthly",
        priority: ch.chapterNumber <= 12 ? "0.8" : "0.7",
      });
    }
  }

  const urls = entries
    .map(
      (item) => `  <url>
    <loc>${item.loc}</loc>
    <lastmod>${item.lastmod}</lastmod>
    <changefreq>${item.changefreq}</changefreq>
    <priority>${item.priority}</priority>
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
