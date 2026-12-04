import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import react from "@astrojs/react";

export default defineConfig({
  site: process.env.SITE_URL || "https://gudanganakit.web.id",
  base: process.env.BASE_PATH || "/",
  integrations: [mdx(), react()],
  markdown: {
    shikiConfig: {
      themes: {
        light: "github-dark",
        dark: "github-dark",
      },
    },
  },
  build: {
    format: "directory",
    inlineStylesheets: "always",
  },
});
