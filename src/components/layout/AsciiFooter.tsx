"use client";

import React, { useEffect, useRef } from "react";
import { withBase } from "@/lib/urls";

export interface AsciiFooterProps {
  bookTitle?: string;
  bookSlug?: string;
  attribution?: string;
  sourceTitle?: string;
  sourceUrl?: string;
  sourceVersion?: string;
}

const ASCII_RAMP = " .:-=+*#%@";

export const AsciiFooter: React.FC<AsciiFooterProps> = ({
  bookTitle,
  bookSlug,
  attribution,
  sourceTitle,
  sourceUrl,
  sourceVersion,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let ink = getComputedStyle(canvas).color || "#626158";
    const monoFont =
      getComputedStyle(document.documentElement)
        .getPropertyValue("--font-mono")
        .trim() || "ui-monospace, monospace";

    const cellW = 10;
    const cellH = 13;
    let cols = 0;
    let rows = 0;
    let heat: Float32Array = new Float32Array(0);
    let raf = 0;
    let lastTick = 0;

    const setup = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(240, rect.width);
      const height = Math.max(56, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = `11px ${monoFont}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      cols = Math.max(12, Math.floor(width / cellW));
      rows = Math.max(4, Math.floor(height / cellH));
      heat = new Float32Array(cols * rows);

      // Seed bottom floor with subtle embers so both reduced-motion and live frames look balanced
      for (let x = 0; x < cols; x++) {
        heat[(rows - 1) * cols + x] = 0.55 + 0.4 * Math.sin(x * 0.45);
      }
      for (let step = 0; step < rows * 2; step++) {
        propagate();
      }
    };

    const propagate = () => {
      for (let x = 0; x < cols; x++) {
        const wave = 0.55 + 0.35 * Math.sin(x * 0.31 + performance.now() * 0.0016);
        heat[(rows - 1) * cols + x] = Math.min(1, Math.max(0.15, wave + (Math.random() - 0.5) * 0.25));
      }
      for (let y = 0; y < rows - 1; y++) {
        for (let x = 0; x < cols; x++) {
          const left = heat[(y + 1) * cols + Math.max(0, x - 1)]!;
          const below = heat[(y + 1) * cols + x]!;
          const right = heat[(y + 1) * cols + Math.min(cols - 1, x + 1)]!;
          const avg = (left + below * 1.4 + right) / 3.4;
          const decay = 0.14 + Math.random() * 0.08;
          heat[y * cols + x] = Math.max(0, avg - decay);
        }
      }
    };

    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      ctx.clearRect(0, 0, rect.width, rect.height);
      ctx.fillStyle = ink;

      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const v = heat[y * cols + x]!;
          if (v <= 0.06) continue;
          const ch = ASCII_RAMP[Math.min(ASCII_RAMP.length - 1, Math.floor(v * (ASCII_RAMP.length - 1)))];
          if (!ch || ch === " ") continue;
          ctx.globalAlpha = Math.min(0.65, 0.1 + v * 0.52);
          ctx.fillText(ch, x * cellW + cellW / 2, y * cellH + cellH / 2);
        }
      }
      ctx.globalAlpha = 1;
    };

    setup();
    draw();

    const frame = (now: number) => {
      if (now - lastTick >= 75) {
        lastTick = now;
        propagate();
        draw();
      }
      raf = requestAnimationFrame(frame);
    };

    if (!reduced) {
      raf = requestAnimationFrame(frame);
    }

    const onResize = () => {
      setup();
      draw();
    };
    window.addEventListener("resize", onResize);

    const observer = new MutationObserver(() => {
      ink = getComputedStyle(canvas).color || "#626158";
      draw();
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme", "class"],
    });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      observer.disconnect();
    };
  }, []);

  return (
    <footer className="ascii-footer-shell">
      <div className="ascii-footer-rail">
        <div className="ascii-cad-hatch" aria-hidden="true" />

        <div className="ascii-meta-grid">
          <div className="ascii-col">
            <div className="ascii-col-heading">GudangAnakIT</div>
            <p className="ascii-col-copy">
              Ilmu IT, gratis untuk semua. Perpustakaan pemrograman dan sistem komputer berbahasa Indonesia tanpa akun atau iklan.
            </p>
          </div>

          <div className="ascii-col">
            <div className="ascii-col-heading">Navigasi</div>
            <ul className="ascii-link-list">
              <li><a href={withBase("/")}>Beranda</a></li>
              <li><a href={withBase("/library/")}>Perpustakaan</a></li>
              <li><a href={withBase("/learn/c/")}>Memahami Bahasa C</a></li>
              <li><a href={withBase("/about/")}>Tentang &amp; Lisensi</a></li>
            </ul>
          </div>

          <div className="ascii-col">
            <div className="ascii-col-heading">Referensi</div>
            <ul className="ascii-link-list">
              <li><a href={withBase(`/learn/${bookSlug || "c"}/00-dasar-komputer/`)}>Bab 0: Dasar Komputer</a></li>
              <li><a href={withBase(`/learn/${bookSlug || "c"}/glossary/`)}>Glosarium Istilah</a></li>
              <li><a href={withBase(`/learn/${bookSlug || "c"}/coverage/`)}>Audit Cakupan</a></li>
            </ul>
          </div>

          <div className="ascii-col">
            <div className="ascii-col-heading">Edisi &amp; Akses</div>
            <p className="ascii-col-copy">
              {bookTitle ? (
                <>
                  Sedang membaca: {bookTitle}.{" "}
                  {sourceTitle && sourceUrl ? (
                    <>
                      Referensi silabus:{" "}
                      <a href={sourceUrl} target="_blank" rel="noreferrer">{sourceTitle}</a>{" "}
                      {sourceVersion ? `(${sourceVersion})` : ""}.
                    </>
                  ) : null}
                </>
              ) : (
                "Static-first, pencarian luring via Pagefind, progres tersimpan di browser lokal."
              )}
            </p>
            {attribution ? <p className="ascii-col-note">{attribution}</p> : null}
          </div>
        </div>

        <div className="ascii-wordmark-stage" aria-hidden="true">
          <div className="ascii-outlined-title">GudangAnakIT</div>
          <canvas ref={canvasRef} className="ascii-fire-canvas" />
        </div>
      </div>
    </footer>
  );
};
