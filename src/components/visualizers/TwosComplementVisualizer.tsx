import React, { useState } from "react";
import { twosComplementSteps8Bit } from "@/lib/representation";

export const TwosComplementVisualizer: React.FC = () => {
  const [value, setValue] = useState(-5);
  const res = twosComplementSteps8Bit(value);

  return (
    <section
      className="layer-companion visualizer-wide"
      aria-label="Visualizer Two's Complement 8-bit"
    >
      <div className="layer-badge layer-badge--companion">
        Simulasi Interaktif · Bilangan Negatif (Two&apos;s Complement 8-Bit)
      </div>
      <h3 style={{ marginTop: "0.2rem", marginBottom: "0.45rem" }}>
        Bagaimana Komputer Menyimpan Bilangan Negatif
      </h3>
      <p style={{ marginTop: 0, fontSize: "0.94rem", color: "var(--text-secondary)" }}>
        Pilih bilangan bulat bertanda 8-bit antara <code>-128</code> hingga <code>127</code>.
        Perhatikan langkah perubahan bit untuk bilangan negatif: mulai dari nilai positifnya,
        balik semua bit (<em>bitwise NOT</em>), lalu tambah <code>1</code>.
      </p>

      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1rem" }}>
        <label htmlFor="twos-slider" style={{ fontWeight: 600, fontSize: "0.9rem" }}>
          Nilai Signed 8-bit:
        </label>
        <input
          id="twos-slider"
          type="range"
          min={-128}
          max={127}
          value={value}
          onChange={(e) => setValue(Number(e.target.value))}
          style={{ flex: 1 }}
        />
        <span className="mono tabular-nums" style={{ fontWeight: 800, minWidth: "3.5rem", textAlign: "right" }}>
          {res.clamped}
        </span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
        {res.clamped < 0 ? (
          <>
            <div style={{ padding: "0.65rem 0.85rem", background: "var(--bg-surface)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-sm)" }}>
              <div style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>
                1. Biner dari nilai positifnya (|{res.clamped}| = {Math.abs(res.clamped)}):
              </div>
              <div className="mono tabular-nums" style={{ fontSize: "1.1rem", fontWeight: 700, letterSpacing: "0.14em" }}>
                {res.magnitudeBits.join("")}
              </div>
            </div>
            <div style={{ padding: "0.65rem 0.85rem", background: "var(--bg-surface)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-sm)" }}>
              <div style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>
                2. Balik semua bit (0 jadi 1, 1 jadi 0 — One&apos;s Complement):
              </div>
              <div className="mono tabular-nums" style={{ fontSize: "1.1rem", fontWeight: 700, letterSpacing: "0.14em" }}>
                {res.invertedBits.join("")}
              </div>
            </div>
            <div style={{ padding: "0.65rem 0.85rem", background: "var(--semantic-changed-bg)", border: "1px solid var(--semantic-changed)", borderRadius: "var(--radius-sm)" }}>
              <div style={{ fontSize: "0.82rem", fontWeight: 600 }}>
                3. Tambah 1 (Hasil Two&apos;s Complement untuk {res.clamped}):
              </div>
              <div className="mono tabular-nums" style={{ fontSize: "1.15rem", fontWeight: 800, letterSpacing: "0.14em" }}>
                {res.finalBits.join("")} (0x{res.hex})
              </div>
            </div>
          </>
        ) : (
          <div style={{ padding: "0.75rem 0.9rem", background: "var(--bg-surface)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-sm)" }}>
            <div style={{ fontSize: "0.84rem", color: "var(--text-muted)" }}>
              Bilangan non-negatif ({res.clamped} &gt;= 0) memiliki bit tanda (MSB) bernilai <code>0</code> dan disimpan langsung:
            </div>
            <div className="mono tabular-nums" style={{ fontSize: "1.15rem", fontWeight: 800, letterSpacing: "0.14em", marginTop: "0.25rem" }}>
              {res.finalBits.join("")} (0x{res.hex})
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
