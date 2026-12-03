/**
 * Base-path aware URL helpers for static deployment (Cloudflare Pages & GitHub Pages).
 */

export function getBasePath(): string {
  const raw = import.meta.env.BASE_URL ?? "/";
  return raw.endsWith("/") ? raw : `${raw}/`;
}

export function withBase(path: string): string {
  const base = getBasePath();
  const clean = path.startsWith("/") ? path.slice(1) : path;
  if (base === "/") {
    return `/${clean}`;
  }
  return `${base}${clean}`;
}
