import React, { useState } from "react";
import { bitsToByte, inspectByte } from "@/lib/representation";

const PRESETS: { label: string; value: number }[] = [
  { label: "0", value: 0 },
  { label: "10 (\\n)", value: 10 },
  { label: "42", value: 42 },
  { label: "65 ('A')", value: 65 },
  { label: "127 (DEL)", value: 127 },
  { label: "255 (All 1s)", value: 255 },
];

export const BitByteExplorer: React.FC = () => {
  const [byteVal, setByteVal] = useState(65);
  const info = inspectByte(byteVal);

  const toggleBit = (indexFromMsb: number) => {
    const nextBits = [...info.bits];
    nextBits[indexFromMsb] = nextBits[indexFromMsb] === 1 ? 0 : 1;
    setByteVal(bitsToByte(nextBits));
  };

  return (
    <section
      className="layer-companion visualizer-wide"
      aria-label="Eksplorator Interaktif Bit, Byte, Heksadesimal, dan ASCII"
    >
      <div className="layer-badge layer-badge--companion">
        Simulasi Interaktif · Representasi 1 Byte (8 Bit)
      </div>
      <h3 style={{ marginTop: "0.2rem", marginBottom: "0.45rem" }}>
        Bit &amp; Byte Explorer
      </h3>
      <p style={{ marginTop: 0, fontSize: "0.94rem", color: "var(--text-secondary)" }}>
        Klik salah satu kotak bit di bawah ini untuk mengubah nilainya antara <code>0</code> dan{" "}
        <code>1</code>, lalu amati bagaimana satu pola bit yang sama ditafsirkan sebagai desimal,
        heksadesimal, bilangan bertanda (<em>two&apos;s complement</em>), dan karakter ASCII.
      </p>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginBottom: "1rem" }}>
        {PRESETS.map((p) => (
          <button
            key={p.value}
            type="button"
            className={`btn ${byteVal === p.value ? "btn--primary" : ""}`}
            onClick={() => setByteVal(p.value)}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* 8-bit interactive row */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(8, minmax(0, 1fr))",
          gap: "0.4rem",
          marginBottom: "1rem",
        }}
      >
        {info.bits.map((bit, idx) => {
          const power = 7 - idx;
          const weight = 1 << power;
          return (
            <button
              key={power}
              type="button"
              onClick={() => toggleBit(idx)}
              aria-label={`Bit ke-${power} (bobot ${weight}), saat ini ${bit}`}
              aria-pressed={bit === 1}
              style={{
                padding: "0.55rem 0.25rem",
                borderRadius: "var(--radius-sm)",
                border: `1.5px solid ${bit === 1 ? "var(--accent-primary)" : "var(--border-strong)"}`,
                backgroundColor: bit === 1 ? "var(--accent-primary-soft)" : "var(--bg-surface)",
                color: "var(--text-primary)",
                cursor: "pointer",
                textAlign: "center",
              }}
            >
              <div className="mono" style={{ fontSize: "0.68rem", color: "var(--text-muted)" }}>
                2^{power} ({weight})
              </div>
              <div
                className="mono tabular-nums"
                style={{ fontSize: "1.35rem", fontWeight: 800, marginTop: "0.15rem" }}
              >
                {bit}
              </div>
            </button>
          );
        })}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1rem" }}>
        <label htmlFor="byte-slider" style={{ fontSize: "0.88rem", fontWeight: 600 }}>
          Nilai Desimal (0–255):
        </label>
        <input
          id="byte-slider"
          type="range"
          min={0}
          max={255}
          value={byteVal}
          onChange={(e) => setByteVal(Number(e.target.value))}
          style={{ flex: 1 }}
        />
        <input
          type="number"
          min={0}
          max={255}
          value={byteVal}
          onChange={(e) => setByteVal(Number(e.target.value))}
          aria-label="Input angka byte 0 sampai 255"
          className="mono tabular-nums"
          style={{
            width: "74px",
            padding: "0.3rem 0.45rem",
            borderRadius: "var(--radius-sm)",
            border: "1px solid var(--border-strong)",
            backgroundColor: "var(--bg-surface)",
            color: "var(--text-primary)",
          }}
        />
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
          gap: "0.65rem",
        }}
      >
        <div style={{ padding: "0.65rem 0.8rem", background: "var(--bg-surface)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-sm)" }}>
          <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Unsigned (uint8_t)</div>
          <div className="mono tabular-nums" style={{ fontSize: "1.15rem", fontWeight: 700 }}>{info.value}</div>
        </div>
        <div style={{ padding: "0.65rem 0.8rem", background: "var(--bg-surface)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-sm)" }}>
          <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Signed Two&apos;s Comp (int8_t)</div>
          <div className="mono tabular-nums" style={{ fontSize: "1.15rem", fontWeight: 700 }}>{info.signedInt8}</div>
        </div>
        <div style={{ padding: "0.65rem 0.8rem", background: "var(--bg-surface)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-sm)" }}>
          <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Hexadecimal</div>
          <div className="mono tabular-nums" style={{ fontSize: "1.15rem", fontWeight: 700 }}>0x{info.hex}</div>
        </div>
        <div style={{ padding: "0.65rem 0.8rem", background: "var(--bg-surface)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-sm)" }}>
          <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Interpretasi ASCII</div>
          <div className="mono" style={{ fontSize: "1.05rem", fontWeight: 700 }}>{info.ascii}</div>
        </div>
      </div>
    </section>
  );
};
