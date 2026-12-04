#!/usr/bin/env node
/**
 * Automated SEO regression audit for GudangAnakIT static build (`dist/`).
 * Checks: titles, descriptions, canonicals, internal links, image attributes,
 * JSON-LD structured data, heading hierarchy, noindex rules, sitemap consistency,
 * orphan pages, 404/redirect/header files, and forbidden localhost/pages.dev URLs.
 */

import fs from "node:fs";
import path from "node:path";

const DIST_DIR = path.resolve(process.cwd(), "dist");
const EXPECTED_ORIGIN = (process.env.SITE_URL || "https://gudanganakit.web.id").replace(/\/$/, "");

function fail(errors, msg) {
  errors.push(msg);
}

function walkAllFiles(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkAllFiles(full));
    } else {
      out.push(full);
    }
  }
  return out;
}

function walkHtml(dir) {
  return walkAllFiles(dir).filter((f) => f.endsWith(".html"));
}

function htmlFileToRoute(relFile) {
  const norm = relFile.replace(/\\/g, "/");
  if (norm === "index.html") return "/";
  if (norm === "404.html") return "/404.html";
  if (norm.endsWith("/index.html")) {
    return "/" + norm.slice(0, -"index.html".length);
  }
  return "/" + norm;
}

function routeExistsInDist(routePath) {
  const clean = routePath.split("#")[0].split("?")[0];
  if (!clean || clean === "/") return fs.existsSync(path.join(DIST_DIR, "index.html"));
  const trimmed = clean.replace(/^\//, "");
  const direct = path.join(DIST_DIR, trimmed);
  if (fs.existsSync(direct) && fs.statSync(direct).isFile()) return true;
  if (fs.existsSync(path.join(direct, "index.html"))) return true;
  return false;
}

function main() {
  if (!fs.existsSync(DIST_DIR)) {
    console.error("Error: dist/ directory not found. Run `npm run build` first.");
    process.exit(1);
  }

  const errors = [];
  const warnings = [];
  const allFiles = walkAllFiles(DIST_DIR);
  const htmlFiles = allFiles.filter((f) => f.endsWith(".html"));

  // Check all text-based assets in dist/ for stale pages.dev or localhost URLs
  for (const absFile of allFiles) {
    if (!/\.(html|xml|txt|js|css|json)$/i.test(absFile) && !/_headers$|_redirects$/i.test(absFile)) {
      continue;
    }
    const rel = path.relative(DIST_DIR, absFile).replace(/\\/g, "/");
    const content = fs.readFileSync(absFile, "utf8");
    if (/gudanganakit\.pages\.dev/i.test(content)) {
      fail(errors, `${rel}: contains stale gudanganakit.pages.dev reference`);
    }
    if (/\b(?:localhost|127\.0\.0\.1):\d+/i.test(content)) {
      fail(errors, `${rel}: contains hardcoded local server URL`);
    }
  }

  // 1. Essential static platform files
  if (!fs.existsSync(path.join(DIST_DIR, "404.html"))) {
    fail(errors, "Missing dist/404.html");
  }
  if (!fs.existsSync(path.join(DIST_DIR, "_headers"))) {
    fail(errors, "Missing dist/_headers (Cloudflare cache/security headers)");
  }
  if (!fs.existsSync(path.join(DIST_DIR, "_redirects"))) {
    fail(errors, "Missing dist/_redirects (Cloudflare 301 permanent redirects)");
  }

  const robotsPath = path.join(DIST_DIR, "robots.txt");
  if (!fs.existsSync(robotsPath)) {
    fail(errors, "Missing dist/robots.txt");
  } else {
    const robots = fs.readFileSync(robotsPath, "utf8");
    if (!robots.includes(`Sitemap: ${EXPECTED_ORIGIN}/sitemap.xml`)) {
      fail(errors, `robots.txt missing Sitemap: ${EXPECTED_ORIGIN}/sitemap.xml`);
    }
    if (/pages\.dev|localhost/i.test(robots)) {
      fail(errors, "robots.txt contains forbidden pages.dev or localhost URL");
    }
  }

  const sitemapPath = path.join(DIST_DIR, "sitemap.xml");
  const sitemapLocs = new Set();
  if (!fs.existsSync(sitemapPath)) {
    fail(errors, "Missing dist/sitemap.xml");
  } else {
    const xml = fs.readFileSync(sitemapPath, "utf8");
    if (/pages\.dev|localhost/i.test(xml)) {
      fail(errors, "sitemap.xml contains forbidden pages.dev or localhost URL");
    }
    const urlBlocks = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)];
    if (urlBlocks.length === 0) {
      fail(errors, "sitemap.xml contains 0 <url> entries");
    }
    for (const block of urlBlocks) {
      const locMatch = block[1].match(/<loc>([^<]+)<\/loc>/);
      const modMatch = block[1].match(/<lastmod>([^<]+)<\/lastmod>/);
      if (!locMatch) {
        fail(errors, "sitemap.xml <url> block missing <loc>");
        continue;
      }
      const loc = locMatch[1].trim();
      if (!loc.startsWith(EXPECTED_ORIGIN)) {
        fail(errors, `sitemap.xml <loc> has wrong origin: ${loc}`);
      }
      const pathname = loc.slice(EXPECTED_ORIGIN.length) || "/";
      if (!routeExistsInDist(pathname)) {
        fail(errors, `sitemap.xml references non-existent route in dist/: ${pathname}`);
      }
      if (!modMatch || !/^\d{4}-\d{2}-\d{2}/.test(modMatch[1].trim())) {
        fail(errors, `sitemap.xml missing valid ISO <lastmod> for ${pathname}`);
      }
      sitemapLocs.add(pathname);
    }
  }

  // 2. HTML audit per page
  const titleMap = new Map();
  const indexableRoutes = new Set();
  const outgoingLinks = new Map();

  for (const absFile of htmlFiles) {
    const rel = path.relative(DIST_DIR, absFile).replace(/\\/g, "/");
    const route = htmlFileToRoute(rel);
    const html = fs.readFileSync(absFile, "utf8");

    if (/127\.0\.0\.1|localhost/i.test(html)) {
      fail(errors, `${route}: contains hardcoded localhost/127.0.0.1 URL`);
    }
    if (/gudanganakit\.pages\.dev/i.test(html)) {
      fail(errors, `${route}: contains stale gudanganakit.pages.dev URL`);
    }

    const isRedirect = /http-equiv=["']refresh["']/i.test(html);
    const is404 = route === "/404.html";
    const robotsMeta = html.match(/<meta\s+name="robots"\s+content="([^"]*)"/i)?.[1] ?? "";
    if (isRedirect || is404) {
      if (!/noindex/i.test(robotsMeta)) {
        fail(errors, `${route}: redirect/404 page should include noindex robots meta`);
      }
      const canon = html.match(/<link\s+rel="canonical"\s+href="([^"]*)"/i)?.[1] ?? "";
      if (!canon.startsWith(EXPECTED_ORIGIN)) {
        fail(errors, `${route}: redirect/404 canonical must use origin ${EXPECTED_ORIGIN}, got "${canon}"`);
      }
      continue;
    }

    // Indexable content page
    indexableRoutes.add(route);

    if (/noindex/i.test(robotsMeta)) {
      fail(errors, `${route}: accidental noindex on indexable page`);
    }

    // lang="id"
    if (!/<html[^>]*\blang=["']id["']/i.test(html)) {
      fail(errors, `${route}: missing lang="id" on <html>`);
    }

    // Title checks
    const title = html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]?.trim() ?? "";
    if (!title) {
      fail(errors, `${route}: missing <title>`);
    } else {
      const existing = titleMap.get(title) || [];
      existing.push(route);
      titleMap.set(title, existing);
    }

    // Description checks
    const desc = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i)?.[1]?.trim() ?? "";
    if (!desc) {
      fail(errors, `${route}: missing meta description`);
    } else if (desc.length < 70 || desc.length > 175) {
      warnings.push(`${route}: meta description length ${desc.length} chars (target 70-165)`);
    }

    // Self-referencing canonical
    const canon = html.match(/<link\s+rel="canonical"\s+href="([^"]*)"/i)?.[1]?.trim() ?? "";
    const expectedCanon = `${EXPECTED_ORIGIN}${route}`;
    if (!canon) {
      fail(errors, `${route}: missing <link rel="canonical">`);
    } else if (canon !== expectedCanon) {
      fail(errors, `${route}: canonical mismatch -> got "${canon}", expected "${expectedCanon}"`);
    }

    // JSON-LD structured data checks
    const jsonLdMatches = [...html.matchAll(/<script\s+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
    if (jsonLdMatches.length === 0) {
      fail(errors, `${route}: missing JSON-LD structured data`);
    } else {
      for (const m of jsonLdMatches) {
        try {
          const parsed = JSON.parse(m[1]);
          if (!parsed["@context"] || !parsed["@type"]) {
            fail(errors, `${route}: JSON-LD missing @context or @type`);
          }
        } catch (err) {
          fail(errors, `${route}: invalid JSON-LD (${err.message})`);
        }
      }
    }

    // Heading hierarchy checks (exactly one h1, no skipped levels)
    const hMatches = [...html.matchAll(/<h([1-6])\b/gi)].map((m) => Number(m[1]));
    const h1Count = hMatches.filter((n) => n === 1).length;
    if (h1Count !== 1) {
      fail(errors, `${route}: expected exactly 1 <h1>, found ${h1Count}`);
    }
    for (let i = 1; i < hMatches.length; i++) {
      if (hMatches[i] - hMatches[i - 1] > 1) {
        fail(errors, `${route}: skipped heading level h${hMatches[i - 1]} -> h${hMatches[i]}`);
        break;
      }
    }

    // Image alt & width/height checks
    const imgTags = [...html.matchAll(/<img\b[^>]*>/gi)].map((m) => m[0]);
    for (const img of imgTags) {
      if (!/\balt=/i.test(img)) {
        fail(errors, `${route}: <img> missing alt attribute: ${img.slice(0, 80)}`);
      }
      if (!/\bwidth=/i.test(img) || !/\bheight=/i.test(img)) {
        fail(errors, `${route}: <img> missing explicit width/height: ${img.slice(0, 80)}`);
      }
    }

    // Internal links extraction & broken link audit
    const links = new Set();
    for (const m of html.matchAll(/<a\b[^>]*\bhref=["']([^"']+)["']/gi)) {
      const href = m[1].trim();
      if (
        href.startsWith("http://") ||
        href.startsWith("https://") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:") ||
        href.startsWith("#") ||
        href.startsWith("javascript:")
      ) {
        continue;
      }
      if (href.startsWith("/")) {
        if (!routeExistsInDist(href)) {
          fail(errors, `${route}: broken internal link "${href}"`);
        } else {
          const clean = href.split("#")[0].split("?")[0];
          links.add(clean);
        }
      }
    }
    outgoingLinks.set(route, links);
  }

  for (const [title, routes] of titleMap.entries()) {
    if (routes.length > 1) {
      fail(errors, `Duplicate title "${title}" on routes: ${routes.join(", ")}`);
    }
  }

  // 3. Sitemap <-> indexable routes consistency
  for (const route of indexableRoutes) {
    if (!sitemapLocs.has(route)) {
      fail(errors, `Indexable route missing from sitemap.xml: ${route}`);
    }
  }
  for (const loc of sitemapLocs) {
    if (!indexableRoutes.has(loc)) {
      fail(errors, `sitemap.xml includes non-indexable or redirect route: ${loc}`);
    }
  }

  // 4. Orphan page check via BFS from "/"
  const reachable = new Set();
  const queue = ["/"];
  while (queue.length > 0) {
    const cur = queue.shift();
    if (reachable.has(cur)) continue;
    reachable.add(cur);
    for (const next of outgoingLinks.get(cur) || []) {
      const normalized = next.endsWith("/") || next.includes(".") ? next : `${next}/`;
      if (!reachable.has(normalized) && indexableRoutes.has(normalized)) {
        queue.push(normalized);
      }
    }
  }
  for (const route of indexableRoutes) {
    if (!reachable.has(route)) {
      fail(errors, `Orphan page unreachable from "/" HTML navigation: ${route}`);
    }
  }

  console.log(
    `SEO Audit Summary: ${indexableRoutes.size} indexable pages, ${sitemapLocs.size} sitemap URLs, ${reachable.size} reachable pages, ${warnings.length} warnings, ${errors.length} errors`
  );
  for (const w of warnings) console.warn(`WARN: ${w}`);
  for (const e of errors) console.error(`FAIL: ${e}`);

  if (errors.length > 0) {
    process.exit(1);
  }
}

main();
