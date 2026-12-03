import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const chapterSchema = z.object({
  bookId: z.string().default("understanding-c"),
  chapterId: z.string(),
  chapterNumber: z.number().int().min(0),
  slug: z.string(),
  title: z.string(),
  originalTitle: z.string(),
  sourceFile: z.string().nullable().default(null),
  sourceCommit: z.string().optional(),
  coverageStatus: z
    .enum([
      "Pending",
      "Translated",
      "Reviewed",
      "Technically validated",
      "Complete",
    ])
    .default("Pending"),
  part: z.string(),
  prerequisites: z.array(z.string()).default([]),
  learningObjectives: z.array(z.string()).default([]),
});

const fundamentals = defineCollection({
  loader: glob({ pattern: "**/*.mdx", base: "./src/content/fundamentals" }),
  schema: chapterSchema,
});

const chapters = defineCollection({
  loader: glob({ pattern: "**/*.mdx", base: "./src/content/chapters" }),
  schema: chapterSchema,
});

export const collections = { fundamentals, chapters };
