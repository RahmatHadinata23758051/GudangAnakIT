import React, { useState } from "react";

export interface WalkthroughLine {
  lineNumber: number;
  code: string;
  note?: string;
}

export interface CodeWalkthroughProps {
  title: string;
  lines: WalkthroughLine[];
}

export const CodeWalkthrough: React.FC<CodeWalkthroughProps> = ({ title, lines }) => {
  const firstAnnotated = lines.findIndex((l) => Boolean(l.note));
  const [activeIdx, setActiveIdx] = useState(firstAnnotated >= 0 ? firstAnnotated : 0);

  const annotatedIndices = lines
    .map((l, idx) => (l.note ? idx : -1))
    .filter((idx) => idx >= 0);

  const currentPos = annotatedIndices.indexOf(activeIdx);
  const activeLine = lines[activeIdx];

  const moveAnnotated = (delta: number) => {
    if (annotatedIndices.length === 0) return;
    const nextPos = Math.max(
      0,
      Math.min(annotatedIndices.length - 1, (currentPos === -1 ? 0 : currentPos) + delta)
    );
    setActiveIdx(annotatedIndices[nextPos]);
  };

  return (
    <section
      className="layer-companion layer-companion--collapsible"
      aria-label={`Bedah Kode: ${title}`}
    >
      <div className="layer-badge layer-badge--companion">
        Pendamping · Bedah Kode Baris demi Baris
      </div>
      <h3 style={{ marginTop: "0.2rem", marginBottom: "0.75rem" }}>{title}</h3>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 1.35fr) minmax(0, 1fr)",
          gap: "1rem",
          alignItems: "start",
        }}
      >
        <div
          style={{
            backgroundColor: "var(--bg-code)",
            color: "var(--text-on-code)",
            borderRadius: "var(--radius-md)",
            border: "1px solid var(--border-subtle)",
            padding: "0.75rem 0",
            overflowX: "auto",
          }}
        >
          {lines.map((line, idx) => {
            const isActive = idx === activeIdx;
            const clickable = Boolean(line.note);
            return (
              <button
                key={line.lineNumber}
                type="button"
                disabled={!clickable}
                onClick={() => clickable && setActiveIdx(idx)}
                style={{
                  display: "flex",
                  width: "100%",
                  textAlign: "left",
                  border: "none",
                  background: isActive ? "rgba(96, 165, 250, 0.22)" : "transparent",
                  color: "inherit",
                  padding: "0.18rem 0.9rem",
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.86rem",
                  lineHeight: 1.55,
                  cursor: clickable ? "pointer" : "default",
                  borderLeft: isActive
                    ? "3px solid #60a5fa"
                    : "3px solid transparent",
                }}
              >
                <span
                  className="tabular-nums"
                  style={{
                    width: "2.2rem",
                    flexShrink: 0,
                    opacity: 0.55,
                    userSelect: "none",
                  }}
                >
                  {line.lineNumber}
                </span>
                <span style={{ whiteSpace: "pre" }}>{line.code || " "}</span>
              </button>
            );
          })}
        </div>

        <div
          style={{
            backgroundColor: "var(--bg-surface)",
            border: "1px solid var(--border-subtle)",
            borderRadius: "var(--radius-md)",
            padding: "1rem",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "0.65rem",
              gap: "0.5rem",
            }}
          >
            <span className="mono" style={{ fontSize: "0.82rem", fontWeight: 700 }}>
              Baris {activeLine?.lineNumber}
            </span>
            <div style={{ display: "flex", gap: "0.4rem" }}>
              <button
                type="button"
                className="btn"
                onClick={() => moveAnnotated(-1)}
                disabled={currentPos <= 0}
              >
                Sebelumnya
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => moveAnnotated(1)}
                disabled={currentPos >= annotatedIndices.length - 1}
              >
                Berikutnya
              </button>
            </div>
          </div>
          <p style={{ margin: 0, fontSize: "0.95rem" }}>
            {activeLine?.note ?? "Pilih baris yang memiliki penjelasan untuk melihat detailnya."}
          </p>
        </div>
      </div>
    </section>
  );
};
