import { expect, test } from "@playwright/test";

test.describe("GudangAnakIT Platform & Understanding C Interactive Textbook", () => {
  test("platform homepage (/), library (/library/), workspace (/learn/c/), theme toggle, and Pagefind search work", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: "GudangAnakIT" })).toBeVisible();
    await expect(page.locator("body")).toContainText("Ilmu IT, gratis untuk semua.");
    await expect(page.locator("body")).toContainText("Memahami Bahasa C");

    // Brand Logo & Book Cover load cleanly
    const mediaLoaded = await page.evaluate(() => {
      const logo = document.querySelector(".brand-logo--light") as HTMLImageElement | null;
      const cover = document.querySelector(".book-cover-img") as HTMLImageElement | null;
      return Boolean(
        logo && logo.complete && logo.naturalWidth > 0 &&
        cover && cover.complete && cover.naturalWidth > 0
      );
    });
    expect(mediaLoaded).toBe(true);

    // Theme toggle switches light -> dark -> light and swaps dark logo cleanly
    const html = page.locator("html");
    await expect(html).toHaveAttribute("data-theme", "light");
    await page.getByRole("button", { name: /Ubah tema terang atau gelap/i }).click();
    await expect(html).toHaveAttribute("data-theme", "dark");
    const darkLogoLoaded = await page.evaluate(() => {
      const img = document.querySelector(".brand-logo--dark") as HTMLImageElement | null;
      return Boolean(img && img.complete && img.naturalWidth > 0);
    });
    expect(darkLogoLoaded).toBe(true);
    await page.getByRole("button", { name: /Ubah tema terang atau gelap/i }).click();
    await expect(html).toHaveAttribute("data-theme", "light");

    // Library catalog shows only Memahami Bahasa C (no fake placeholder books) and dynamic filters work
    await page.getByRole("navigation", { name: "Navigasi Utama Platform" }).getByRole("link", { name: "Perpustakaan" }).click();
    await expect(page).toHaveURL(/\/library\/$/);
    await expect(page.getByRole("heading", { level: 1, name: "Perpustakaan" })).toBeVisible();
    await expect(page.locator(".catalog-item")).toHaveCount(1);
    await expect(page.locator(".catalog-item").first()).toContainText("Memahami Bahasa C");

    // Learning workspace /learn/c/ renders curriculum map
    await page.goto("/learn/c/");
    await expect(page.getByRole("heading", { level: 1, name: "Memahami Bahasa C" })).toBeVisible();
    await expect(page.locator("main").getByRole("link", { name: /Bab 0: Dasar Komputer/i })).toBeVisible();

    // Pagefind search works against built dist/pagefind
    await page.getByRole("button", { name: /Cari materi di buku/i }).click();
    const searchInput = page.getByPlaceholder(/Cari konsep/i);
    await expect(searchInput).toBeVisible();
    await searchInput.fill("pointer");
    await expect(page.getByRole("dialog").locator("a").first()).toBeVisible({ timeout: 8000 });
    await page.keyboard.press("Escape");
  });

  test("Chapter 0 interactive visualizers and hierarchy diagram work cleanly", async ({ page }) => {
    await page.goto("/learn/c/00-dasar-komputer/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Dasar-Dasar Komputer");

    // Bit & Byte Explorer: default is 65 ('A'), click bit 0 (value 1) -> becomes 64 ('@')
    const bit0Btn = page.getByRole("button", { name: /Bit ke-0 \(bobot 1\)/i });
    await bit0Btn.scrollIntoViewIfNeeded();
    await bit0Btn.click();
    await expect(page.locator('[aria-label*="Representasi 1 Byte"], [aria-label*="Eksplorator Interaktif Bit"]').first()).toContainText("0x40");
    await expect(page.locator('[aria-label*="Eksplorator Interaktif Bit"]').first()).toContainText("'@'");

    // Endianness visualizer shows little-endian vs big-endian for 0x12345678
    const endian = page.getByLabel("Visualizer Endianness Little-Endian vs Big-Endian");
    await endian.scrollIntoViewIfNeeded();
    await expect(endian).toContainText("78");
    await expect(endian).toContainText("12");

    // Fetch-Decode-Execute simulator advances steps
    const cpuSim = page.getByLabel("Simulator Siklus Fetch-Decode-Execute CPU");
    await cpuSim.scrollIntoViewIfNeeded();
    await cpuSim.getByRole("button", { name: "Langkah berikutnya" }).click();
    await expect(cpuSim).toContainText("Langkah 2 / 6");
    await expect(cpuSim).toContainText("DECODE");
  });

  test("Chapter 5 pointer visualizer, dual-layer mode, bookmark, progress migration, and continue reading work", async ({ page }) => {
    // Seed legacy v1 progress to verify automatic migration to v2:c
    await page.goto("/");
    await page.evaluate(() => {
      localStorage.setItem(
        "understanding-c:progress:v1",
        JSON.stringify({
          version: 1,
          completedChapters: ["ch00"],
          lastVisitedChapter: "ch05",
          completedLabs: [],
          answeredQuizzes: {},
          readingMode: "complete",
        })
      );
    });
    await page.reload();
    await expect(page.locator("#continue-reading-section")).toBeVisible();
    await expect(page.locator("#continue-chapter-title")).toContainText("Bab 05");

    await page.goto("/learn/c/05-pointer/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Pointer");

    // Verify migrated key exists in localStorage
    const migratedCount = await page.evaluate(() => {
      const raw = localStorage.getItem("gudanganakit:progress:v2:c");
      return raw ? JSON.parse(raw).completedChapters.length : 0;
    });
    expect(migratedCount).toBeGreaterThanOrEqual(1);

    // Core Pointer Stepper: int x = 10; int *p = &x; *p = 25;
    const ptrSim = page.locator('[data-visualizer="basic-pointer"]');
    await ptrSim.scrollIntoViewIfNeeded();
    await expect(ptrSim).toContainText("Langkah 1 / 5");

    const nextBtn = ptrSim.getByRole("button", { name: "Langkah berikutnya" });
    await nextBtn.click();
    await expect(ptrSim).toContainText("0A");
    await expect(ptrSim).toContainText("0x7ffd0010");

    await nextBtn.click();
    await expect(ptrSim).toContainText("int * (8 byte)");

    await nextBtn.click();
    await expect(ptrSim).toContainText("-> menunjuk ke 0x7ffd0010");
    await expect(ptrSim.locator("svg")).toBeVisible();

    await nextBtn.click();
    await expect(ptrSim).toContainText("19");
    await expect(ptrSim).toContainText("25");

    // Dual-layer toggle hides collapsible companion blocks
    const modeBtn = page.locator("#reading-mode-btn");
    await modeBtn.click();
    await expect(page.locator("html")).toHaveAttribute("data-reading-mode", "textbook-only");
    await expect(ptrSim).toBeHidden();
    await modeBtn.click();
    await expect(page.locator("html")).toHaveAttribute("data-reading-mode", "complete");
    await expect(ptrSim).toBeVisible();

    // Bookmark & chapter complete persist across reload
    const bookmarkBtn = page.locator("#chapter-bookmark-btn");
    await bookmarkBtn.click();
    await expect(bookmarkBtn).toHaveAttribute("aria-pressed", "true");

    const completeBtn = page.locator("#chapter-complete-btn");
    await completeBtn.click();
    await expect(completeBtn).toHaveAttribute("aria-pressed", "true");

    await page.reload();
    await expect(page.locator("#chapter-bookmark-btn")).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#chapter-complete-btn")).toHaveAttribute("aria-pressed", "true");
  });

  test("responsive mobile layout has drawer navigation and zero horizontal page overflow", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/learn/c/05-pointer/");

    const toggle = page.locator("#sidebar-toggle-btn");
    await expect(toggle).toBeVisible();
    await toggle.click();
    await expect(page.locator("#shell-sidebar")).toHaveClass(/is-open/);
    await toggle.click();

    const overflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth + 2;
    });
    expect(overflow).toBe(false);
  });

  test("Part III-V chapters, legacy /bab/ redirects, coverage, glossary, SEO endpoints, and search work without errors", async ({ page, request }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(`console.error: ${msg.text()}`);
    });

    // Legacy /bab/05-pointer/ redirects cleanly to /learn/c/05-pointer/
    await page.goto("/bab/05-pointer/");
    await expect(page).toHaveURL(/\/learn\/c\/05-pointer\/$/);

    // Coverage audit page reports 42 / 42 complete chapters
    await page.goto("/learn/c/coverage/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Audit Cakupan");
    await expect(page.locator("main")).toContainText("42 / 42");

    // Glossary page renders cleanly
    await page.goto("/learn/c/glossary/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    // Chapter 20 StructLayoutVisualizer interaction
    await page.goto("/learn/c/20-struct-lanjutan/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const compactBtn = page.getByRole("button", { name: /Urutan Rapi: int b; char a; char c; \(8 byte\)/i });
    await compactBtn.scrollIntoViewIfNeeded();
    await expect(page.locator("main")).toContainText("Total sizeof(struct): 12 byte");
    await compactBtn.click();
    await expect(page.locator("main")).toContainText("Total sizeof(struct): 8 byte (2 byte padding)");

    // Spot-check Part III-V chapters render dual layers without runtime errors
    for (const url of [
      "/learn/c/19-c-preprocessor/",
      "/learn/c/24-operasi-bitwise/",
      "/learn/c/39-multithreading/",
      "/learn/c/41-specifiers-dan-alignment/",
    ]) {
      await page.goto(url);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    }

    // About page & SEO endpoints are served cleanly
    await page.goto("/about/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("GudangAnakIT");
    const canonicalHome = await page.locator('link[rel="canonical"]').getAttribute("href");
    expect(canonicalHome).toBe("https://gudanganakit.web.id/about/");
    const ldCount = await page.locator('script[type="application/ld+json"]').count();
    expect(ldCount).toBeGreaterThan(0);

    // Chapter page has contextual related links, canonical, and JSON-LD
    await page.goto("/learn/c/05-pointer/");
    const ptrCanonical = await page.locator('link[rel="canonical"]').getAttribute("href");
    expect(ptrCanonical).toBe("https://gudanganakit.web.id/learn/c/05-pointer/");
    await expect(page.locator(".chapter-related")).toContainText("Aritmetika pointer");

    // 404 endpoint returns HTTP 404 with noindex
    const notFoundRes = await request.get("/halaman-tidak-ditemukan-uji-404/");
    expect(notFoundRes.status()).toBe(404);
    const notFoundBody = await notFoundRes.text();
    expect(notFoundBody).toContain("noindex");

    // Favicon & SEO endpoints are served cleanly
    const favRes = await request.get("/branding/favicon.ico");
    expect(favRes.ok()).toBe(true);
    const rootFavRes = await request.get("/favicon.ico");
    expect(rootFavRes.ok()).toBe(true);
    const appleFavRes = await request.get("/branding/apple-touch-icon.png");
    expect(appleFavRes.ok()).toBe(true);
    const ogRes = await request.get("/branding/og-image.png");
    expect(ogRes.ok()).toBe(true);
    const robotsRes = await request.get("/robots.txt");
    expect(robotsRes.ok()).toBe(true);
    const robotsBody = await robotsRes.text();
    expect(robotsBody).toContain("https://gudanganakit.web.id/sitemap.xml");
    const sitemapRes = await request.get("/sitemap.xml");
    expect(sitemapRes.ok()).toBe(true);
    const sitemapBody = await sitemapRes.text();
    expect(sitemapBody).toContain("https://gudanganakit.web.id/learn/c/05-pointer/");
    expect(sitemapBody).toContain("<lastmod>");
    expect(sitemapBody).not.toContain("pages.dev");
    expect(sitemapBody).not.toContain("/bab/");

    // Pagefind search indexes late-book concepts too
    await page.getByRole("button", { name: /Cari materi di buku/i }).click();
    const searchInput = page.getByPlaceholder(/Cari konsep/i);
    await searchInput.fill("atomic");
    await expect(page.getByRole("dialog").locator("a").first()).toBeVisible({ timeout: 8000 });
    await page.keyboard.press("Escape");

    expect(errors).toEqual([]);
  });
});
