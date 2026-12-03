import React, { useState } from "react";

interface FieldCell {
  offset: number;
  label: string;
  kind: "char" | "int" | "pad";
}

const UNOPTIMIZED: FieldCell[] = [
  { offset: 0, label: "a (char)", kind: "char" },
  { offset: 1, label: "PAD", kind: "pad" },
  { offset: 2, label: "PAD", kind: "pad" },
  { offset: 3, label: "PAD", kind: "pad" },
  { offset: 4, label: "b[0]", kind: "int" },
  { offset: 5, label: "b[1]", kind: "int" },
  { offset: 6, label: "b[2]", kind: "int" },
  { offset: 7, label: "b[3]", kind: "int" },
  { offset: 8, label: "c (char)", kind: "char" },
  { offset: 9, label: "PAD", kind: "pad" },
  { offset: 10, label: "PAD", kind: "pad" },
  { offset: 11, label: "PAD", kind: "pad" },
];

const PACKED_ORDER: FieldCell[] = [
  { offset: 0, label: "b[0]", kind: "int" },
  { offset: 1, label: "b[1]", kind: "int" },
  { offset: 2, label: "b[2]", kind: "int" },
  { offset: 3, label: "b[3]", kind: "int" },
  { offset: 4, label: "a (char)", kind: "char" },
  { offset: 5, label: "c (char)", kind: "char" },
  { offset: 6, label: "PAD", kind: "pad" },
  { offset: 7, label: "PAD", kind: "pad" },
];

export const StructLayoutVisualizer: React.FC = () => {
  const [compact, setCompact] = useState(false);
  const cells = compact ? PACKED_ORDER : UNOPTIMIZED;

  return (
    <section
      className="layer-companion visualizer-wide"
      aria-label="Visualizer Memory Alignment dan Struct Padding"
    >
      <div className="layer-badge layer-badge--companion">
        Simulasi Memori · Memory Alignment &amp; Struct Padding
      </div>
      <h3 style={{ marginTop: "0.2rem", marginBottom: "0.45rem" }}>
        Mengapa <code>sizeof(struct)</code> Bisa Lebih Besar dari Jumlah Field-nya
      </h3>
      <p style={{ marginTop: 0, fontSize: "0.94rem", color: "var(--text-secondary)" }}>
        Pada x86-64, <code>int</code> (4 byte) diselaraskan ke alamat kelipatan 4. Compiler
        menyisipkan byte kosong (<em>padding</em>) agar akses CPU tetap cepat dan selaras.
      </p>

      <div style={{ display: "flex", gap: "0.5rem", marginBottom: "0.9rem" }}>
        <button
          type="button"
          className={`btn ${!compact ? "btn--primary" : ""}`}
          onClick={() => setCompact(false)}
        >
          Urutan: char a; int b; char c; (12 byte)
        </button>
        <button
          type="button"
          className={`btn ${compact ? "btn--primary" : ""}`}
          onClick={() => setCompact(true)}
        >
          Urutan Rapi: int b; char a; char c; (8 byte)
        </button>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
          gap: "0.35rem",
          marginBottom: "0.75rem",
        }}
      >
        {cells.map((cell) => (
          <div
            key={cell.offset}
            style={{
              padding: "0.45rem 0.35rem",
              borderRadius: "4px",
              border: `1px solid ${
                cell.kind === "pad" ? "var(--border-strong)" : "var(--accent-primary)"
              }`,
              backgroundColor:
                cell.kind === "pad"
                  ? "var(--bg-subtle)"
                  : cell.kind === "int"
                    ? "var(--accent-primary-soft)"
                    : "var(--accent-companion-soft)",
              textAlign: "center",
            }}
          >
            <div className="mono" style={{ fontSize: "0.68rem", color: "var(--text-muted)" }}>
              +{cell.offset}
            </div>
            <div className="mono" style={{ fontSize: "0.84rem", fontWeight: 700 }}>
              {cell.label}
            </div>
          </div>
        ))}
      </div>

      <div className="mono" style={{ fontSize: "0.86rem", fontWeight: 700 }}>
        Total sizeof(struct): {cells.length} byte ({cells.filter((c) => c.kind === "pad").length} byte padding)
      </div>
    </section>
  );
};
