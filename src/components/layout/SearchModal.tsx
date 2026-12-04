import React, { useEffect, useRef, useState } from "react";
import { withBase } from "@/lib/urls";

interface SearchResultItem {
  url: string;
  title: string;
  excerpt: string;
}

export const SearchModal: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "unavailable">("idle");
  const inputRef = useRef<HTMLInputElement>(null);
  const pagefindRef = useRef<any>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!open) return;
    setTimeout(() => inputRef.current?.focus(), 30);
    if (pagefindRef.current || status === "unavailable") return;
    setStatus("loading");
    const pfUrl = withBase("/pagefind/pagefind.js");
    import(/* @vite-ignore */ pfUrl)
      .then(async (pf) => {
        await pf.init();
        pagefindRef.current = pf;
        setStatus("ready");
      })
      .catch(() => {
        setStatus("unavailable");
      });
  }, [open, status]);

  useEffect(() => {
    const pf = pagefindRef.current;
    if (!pf || !query.trim()) {
      setResults([]);
      return;
    }
    let cancelled = false;
    (async () => {
      const search = await pf.search(query.trim());
      const top = await Promise.all(
        search.results.slice(0, 10).map((r: any) => r.data())
      );
      if (!cancelled) {
        setResults(
          top.map((item: any) => ({
            url: item.url,
            title: item.meta?.title ?? item.url,
            excerpt: item.excerpt ?? "",
          }))
        );
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [query]);

  return (
    <>
      <button
        type="button"
        className="nav-icon-btn"
        onClick={() => setOpen(true)}
        aria-label="Cari materi di buku (Ctrl+K)"
        title="Cari materi (Ctrl+K)"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ width: "17px", height: "17px", flexShrink: 0 }}
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="7.5"></circle>
          <line x1="20.5" y1="20.5" x2="16.4" y2="16.4"></line>
        </svg>
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Pencarian Materi"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 100,
            backgroundColor: "rgba(15, 15, 14, 0.56)",
            display: "flex",
            justifyContent: "center",
            alignItems: "flex-start",
            paddingTop: "10vh",
            paddingInline: "1rem",
          }}
        >
          <div
            style={{
              width: "100%",
              maxWidth: "620px",
              backgroundColor: "var(--bg-surface)",
              border: "1px solid var(--border-strong)",
              borderRadius: "var(--radius-lg)",
              boxShadow: "var(--shadow-lg)",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                display: "flex",
                gap: "0.6rem",
                alignItems: "center",
                padding: "0.85rem 1rem",
                borderBottom: "1px solid var(--border-subtle)",
                backgroundColor: "var(--bg-surface)",
              }}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="var(--text-secondary)"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ width: "17px", height: "17px", flexShrink: 0 }}
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7.5"></circle>
                <line x1="20.5" y1="20.5" x2="16.4" y2="16.4"></line>
              </svg>
              <input
                ref={inputRef}
                type="search"
                aria-label="Kata kunci pencarian materi"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari konsep, mis. pointer, malloc, little-endian, stack..."
                style={{
                  flex: 1,
                  minWidth: 0,
                  padding: "0.4rem 0.45rem",
                  fontFamily: "var(--font-sans)",
                  fontSize: "1rem",
                  border: "none",
                  borderRadius: "4px",
                  backgroundColor: "transparent",
                  color: "var(--text-primary)",
                }}
              />
              <button
                type="button"
                className="btn"
                onClick={() => setOpen(false)}
                style={{ minHeight: "34px", padding: "0.2rem 0.7rem", fontSize: "0.82rem" }}
              >
                Tutup
              </button>
            </div>

            <div style={{ padding: "0.75rem 1rem", maxHeight: "55vh", overflowY: "auto" }}>
              {status === "ready" && !query.trim() && (
                <p style={{ color: "var(--text-secondary)", fontSize: "0.92rem", margin: "0.35rem 0" }}>
                  Ketik kata kunci konsep, arsitektur memori, atau fungsi pustaka standar untuk membuka bab terkait.
                </p>
              )}
              {status === "unavailable" && (
                <p style={{ color: "var(--text-secondary)", fontSize: "0.92rem", margin: 0 }}>
                  Indeks pencarian statis dibuat saat production build (
                  <code className="mono">npm run build</code>). Gunakan daftar isi di sidebar saat
                  menjalankan mode dev.
                </p>
              )}
              {status === "loading" && (
                <p style={{ color: "var(--text-secondary)", fontSize: "0.92rem", margin: "0.35rem 0" }}>
                  Memuat indeks pencarian...
                </p>
              )}
              {status === "ready" && query.trim() && results.length === 0 && (
                <p style={{ color: "var(--text-secondary)", fontSize: "0.92rem", margin: "0.35rem 0" }}>
                  Tidak ada hasil untuk &ldquo;{query}&rdquo;.
                </p>
              )}
              {results.map((item) => (
                <a
                  key={item.url}
                  href={item.url}
                  onClick={() => setOpen(false)}
                  style={{
                    display: "block",
                    padding: "0.75rem 0.8rem",
                    borderRadius: "var(--radius-sm)",
                    borderBottom: "1px solid var(--border-subtle)",
                    textDecoration: "none",
                    color: "var(--text-primary)",
                  }}
                >
                  <div style={{ fontWeight: 600, color: "var(--accent-primary)", fontSize: "0.96rem" }}>
                    {item.title}
                  </div>
                  <div
                    style={{ fontSize: "0.88rem", color: "var(--text-secondary)", marginTop: "0.2rem", lineHeight: 1.5 }}
                    dangerouslySetInnerHTML={{ __html: item.excerpt }}
                  />
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
