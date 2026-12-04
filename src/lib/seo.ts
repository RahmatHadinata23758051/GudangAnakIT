import type { BookMetadata } from "@/data/books";
import type { ChapterMeta } from "@/data/curriculum";

export const PRODUCTION_SITE_URL = "https://gudanganakit.web.id";
export const REPOSITORY_URL = "https://github.com/RahmatHadinata23758051/GudangAnakIT";
export const ISSUES_URL = `${REPOSITORY_URL}/issues`;

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export function getSiteOrigin(site?: URL | string | null): string {
  const raw = site ? site.toString() : PRODUCTION_SITE_URL;
  return raw.replace(/\/$/, "");
}

export function toAbsoluteUrl(origin: string, pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) {
    return pathOrUrl;
  }
  const cleanOrigin = origin.replace(/\/$/, "");
  const cleanPath = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return `${cleanOrigin}${cleanPath}`;
}

export function buildOrganizationSchema(origin: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${origin}/#organization`,
    name: "GudangAnakIT",
    url: `${origin}/`,
    logo: {
      "@type": "ImageObject",
      url: `${origin}/branding/apple-touch-icon.png`,
      width: 180,
      height: 180,
    },
    description:
      "Perpustakaan digital interaktif berbahasa Indonesia untuk mempelajari pemrograman, arsitektur komputer, dan sistem operasi secara gratis tanpa registrasi, iklan, atau paywall.",
    sameAs: [REPOSITORY_URL],
  };
}

export function buildWebsiteSchema(origin: string) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${origin}/#website`,
    name: "GudangAnakIT",
    alternateName: "GudangAnakIT — Perpustakaan IT Gratis Bahasa Indonesia",
    url: `${origin}/`,
    inLanguage: "id",
    publisher: {
      "@id": `${origin}/#organization`,
    },
  };
}

export function buildBreadcrumbSchema(origin: string, items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: toAbsoluteUrl(origin, item.path),
    })),
  };
}

export function buildCollectionPageSchema(origin: string, books: BookMetadata[], path = "/library/") {
  const url = toAbsoluteUrl(origin, path);
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${url}#collection`,
    name: "Perpustakaan GudangAnakIT",
    description:
      "Katalog buku teks dan materi pembelajaran pemrograman serta arsitektur komputer berbahasa Indonesia yang gratis dan terbuka.",
    url,
    inLanguage: "id",
    isPartOf: {
      "@id": `${origin}/#website`,
    },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: books.map((book, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        url: toAbsoluteUrl(origin, `/learn/${book.slug}/`),
        name: book.title,
      })),
    },
  };
}

export function buildAboutPageSchema(origin: string, path = "/about/") {
  const url = toAbsoluteUrl(origin, path);
  return {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    "@id": `${url}#about`,
    name: "Tentang GudangAnakIT",
    description:
      "Informasi misi pendidikan terbuka GudangAnakIT, tim editorial, referensi kurikulum, lisensi materi, serta mekanisme pelaporan kesalahan materi.",
    url,
    inLanguage: "id",
    isPartOf: {
      "@id": `${origin}/#website`,
    },
    about: {
      "@id": `${origin}/#organization`,
    },
  };
}

export function buildBookSchema(
  origin: string,
  book: BookMetadata,
  chaptersCount: number,
  canonicalUrl: string
) {
  const coverUrl = toAbsoluteUrl(origin, book.cover.image ?? "/branding/og-image.png");
  return {
    "@context": "https://schema.org",
    "@type": "Book",
    "@id": `${canonicalUrl}#book`,
    name: book.title,
    alternateName: book.subtitle,
    description: book.seoDescription ?? book.description,
    url: canonicalUrl,
    inLanguage: book.language || "id",
    bookEdition: `v${book.version}`,
    dateModified: book.updatedAt,
    isAccessibleForFree: true,
    numberOfPages: chaptersCount,
    image: coverUrl,
    educationalLevel: book.difficulty,
    license: book.license.url,
    author: {
      "@type": "Organization",
      name: book.author,
      url: toAbsoluteUrl(origin, "/about/"),
    },
    publisher: {
      "@id": `${origin}/#organization`,
    },
    ...(book.sourceUrl
      ? {
          isBasedOn: {
            "@type": "CreativeWork",
            name: book.originalTitle ?? book.source?.title ?? book.title,
            url: book.sourceUrl,
            ...(book.originalAuthor
              ? {
                  author: {
                    "@type": "Person",
                    name: book.originalAuthor,
                  },
                }
              : {}),
          },
        }
      : {}),
  };
}

export function buildChapterSchemas(
  origin: string,
  book: BookMetadata,
  meta: ChapterMeta,
  canonicalUrl: string,
  lastModifiedIso: string
) {
  const bookUrl = toAbsoluteUrl(origin, `/learn/${book.slug}/`);
  const imageUrl = toAbsoluteUrl(origin, book.cover.image ?? "/branding/og-image.png");
  const cleanChapterTitle = meta.title.replace(/^Bab 0:\s*/, "");

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": ["TechArticle", "LearningResource"],
    "@id": `${canonicalUrl}#article`,
    headline: meta.seoTitle ?? `Bab ${meta.chapterNumber}: ${cleanChapterTitle}`,
    name: meta.title,
    alternativeHeadline: meta.originalTitle,
    description: meta.seoDescription ?? `${meta.title} — bagian dari buku ${book.title} di GudangAnakIT.`,
    url: canonicalUrl,
    mainEntityOfPage: canonicalUrl,
    inLanguage: book.language || "id",
    dateModified: lastModifiedIso,
    educationalLevel: book.difficulty,
    learningResourceType: "Interactive Textbook Chapter",
    isAccessibleForFree: true,
    articleSection: meta.part,
    image: imageUrl,
    author: {
      "@type": "Organization",
      name: book.author,
      url: toAbsoluteUrl(origin, "/about/"),
    },
    publisher: {
      "@id": `${origin}/#organization`,
    },
    isPartOf: {
      "@type": "Book",
      "@id": `${bookUrl}#book`,
      name: book.title,
      url: bookUrl,
    },
  };

  const breadcrumbSchema = buildBreadcrumbSchema(origin, [
    { name: "Beranda", path: "/" },
    { name: "Perpustakaan", path: "/library/" },
    { name: book.title, path: `/learn/${book.slug}/` },
    { name: `Bab ${meta.chapterNumber}: ${cleanChapterTitle}`, path: `/learn/${book.slug}/${meta.slug}/` },
  ]);

  return [articleSchema, breadcrumbSchema];
}
