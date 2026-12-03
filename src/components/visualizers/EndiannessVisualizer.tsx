import React, { useState } from "react";
import { formatHexBytes, uint32ToBytes } from "@/lib/representation";

export const EndiannessVisualizer: React.FC = () => {
  const [hexInput, setHexInput] = useState("12345678");
  const parsed = Number.parseInt(hexInput.replace(/^0x/i, ""), 16);
  const safeVal = Number.isFinite(parsed) ? parsed >>> 0 : 0x12345678;

  const littleBytes = formatHexBytes(uint32ToBytes(safeVal, "little"));
  const bigBytes = formatHexBytes(uint32ToBytes(safeVal, "big"));
  const baseAddr = 0x1000;

  return (
    <section
      className="layer-companion visualizer-wide"
      aria-label="Visualizer Endianness Little-Endian vs Big-Endian"
    >
      <div className="layer-badge layer-badge--companion">
        Simulasi Interaktif · Urutan Byte di Memori (Endianness)
      </div>
      <h3 style={{ marginTop: "0.2rem", marginBottom: "0.45rem" }}>
        Little-Endian vs Big-Endian untuk Bilangan 32-Bit
      </h3>
      <p style={{ marginTop: 0, fontSize: "0.94rem", color: "var(--text-secondary)" }}>
        Satu <code>uint32_t</code> membutuhkan 4 byte di memori. Masukkan nilai heksadesimal 32-bit
        untuk melihat bagaimana x86-64 (<strong>little-endian</strong>) menaruh byte paling
        kecil signifikansinya di alamat terendah, berbeda dari <strong>big-endian</strong>.
      </p>

      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.6rem", marginBottom: "1rem" }}>
        <label htmlFor="endian-hex" style={{ fontWeight: 600, fontSize: "0.9rem" }}>
          Nilai 32-bit: 0x
        </label>
        <input
          id="endian-hex"
          type="text"
          maxLength={8}
          value={hexInput}
          onChange={(e) => setHexInput(e.target.value.replace(/[^0-9a-fA-F]/g, ""))}
          className="mono"
          style={{
            width: "120px",
            padding: "0.35rem 0.55rem",
            borderRadius: "var(--radius-sm)",
            border: "1px solid var(--border-strong)",
            backgroundColor: "var(--bg-surface)",
            color: "var(--text-primary)",
            fontWeight: 700,
          }}
        />
        <button type="button" className="btn" onClick={() => setHexInput("12345678")}>
          0x12345678
        </button>
        <button type="button" className="btn" onClick={() => setHexInput("0000000A")}>
          10 (0x0000000A)
        </button>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          gap: "1rem",
        }}
      >
        {[
          {
            title: "Little-Endian (x86-64 / Linux / WSL)",
            desc: "Byte paling tidak signifikan (LSB) diletakkan di alamat terendah.",
            bytes: littleBytes,
          },
          {
            title: "Big-Endian (Network Byte Order)",
            desc: "Byte paling signifikan (MSB) diletakkan di alamat terendah.",
            bytes: bigBytes,
          },
        ].map((panel) => (
          <div
            key={panel.title}
            style={{
              padding: "0.85rem",
              backgroundColor: "var(--bg-surface)",
              border: "1px solid var(--border-subtle)",
              borderRadius: "var(--radius-md)",
            }}
          >
            <div style={{ fontWeight: 700, fontSize: "0.95rem", marginBottom: "0.2rem" }}>
              {panel.title}
            </div>
            <p style={{ margin: "0 0 0.7rem", fontSize: "0.83rem", color: "var(--text-muted)" }}>
              {panel.desc}
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "0.35rem" }}>
              {panel.bytes.map((b, i) => (
                <div
                  key={i}
                  style={{
                    padding: "0.45rem 0.25rem",
                    border: "1px solid var(--border-strong)",
                    borderRadius: "4px",
                    backgroundColor: "var(--bg-canvas)",
                    textAlign: "center",
                  }}
                >
                  <div className="mono tabular-nums" style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>
                    0x{(baseAddr + i).toString(16)}
                  </div>
                  <div className="mono tabular-nums" style={{ fontSize: "1.05rem", fontWeight: 800 }}>
                    {b}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
