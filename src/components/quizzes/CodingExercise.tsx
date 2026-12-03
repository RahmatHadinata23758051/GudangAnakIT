import React, { useState } from "react";

export interface CodingExerciseProps {
  title: string;
  prompt: string;
  filename: string;
  requirements: string[];
  hints: string[];
  solutionCode: string;
  solutionExplanation: string;
}

export const CodingExercise: React.FC<CodingExerciseProps> = ({
  title,
  prompt,
  filename,
  requirements,
  hints,
  solutionCode,
  solutionExplanation,
}) => {
  const [revealedHints, setRevealedHints] = useState(0);
  const [showSolution, setShowSolution] = useState(false);

  return (
    <section
      className="layer-companion layer-companion--collapsible"
      aria-label={`Latihan Mandiri: ${title}`}
    >
      <div className="layer-badge layer-badge--companion">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polyline points="16 18 22 12 16 6"></polyline>
          <polyline points="8 6 2 12 8 18"></polyline>
        </svg>
        <span>Latihan Mandiri · VS Code &amp; WSL</span>
      </div>
      <h3 style={{ marginTop: "0.15rem", marginBottom: "0.55rem", fontSize: "1.22rem", fontWeight: 700, letterSpacing: "-0.015em" }}>
        {title}
      </h3>
      <p style={{ marginBottom: "0.65rem" }}>{prompt}</p>
      <p style={{ marginBottom: "0.75rem" }}>
        <strong>Target Berkas:</strong> <code className="mono">{filename}</code>
      </p>

      <div
        style={{
          marginBottom: "1rem",
          padding: "0.85rem 1rem",
          backgroundColor: "var(--bg-surface)",
          border: "1px solid var(--border-subtle)",
          borderRadius: "var(--radius-sm)",
        }}
      >
        <strong>Kriteria Keberhasilan:</strong>
        <ul style={{ marginTop: "0.4rem", marginBottom: 0 }}>
          {requirements.map((r, i) => (
            <li key={i}>{r}</li>
          ))}
        </ul>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem" }}>
        {revealedHints < hints.length && (
          <button
            type="button"
            className="btn btn--gold"
            onClick={() => setRevealedHints((n) => n + 1)}
          >
            Tampilkan Hint {revealedHints + 1} dari {hints.length}
          </button>
        )}
        <button
          type="button"
          className="btn"
          onClick={() => setShowSolution((v) => !v)}
          aria-expanded={showSolution}
        >
          {showSolution ? "Sembunyikan Solusi Referensi" : "Buka Solusi Referensi (Manual)"}
        </button>
      </div>

      {revealedHints > 0 && (
        <div style={{ marginTop: "0.9rem", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
          {hints.slice(0, revealedHints).map((h, i) => (
            <div
              key={i}
              style={{
                padding: "0.7rem 0.95rem",
                backgroundColor: "var(--bg-surface)",
                border: "1px solid var(--accent-gold-border)",
                borderLeft: "3px solid var(--accent-gold)",
                borderRadius: "0 var(--radius-sm) var(--radius-sm) 0",
                fontSize: "0.94rem",
              }}
            >
              <strong>Hint {i + 1}:</strong> {h}
            </div>
          ))}
        </div>
      )}

      {showSolution && (
        <div style={{ marginTop: "0.95rem" }}>
          <pre style={{ marginBottom: "0.65rem" }}>
            <code>{solutionCode}</code>
          </pre>
          <p style={{ margin: 0, fontSize: "0.94rem", color: "var(--text-secondary)" }}>
            <strong>Mengapa solusi ini bekerja:</strong> {solutionExplanation}
          </p>
        </div>
      )}
    </section>
  );
};
