import React, { useEffect, useState } from "react";
import { loadProgress, saveProgress, toggleLabComplete } from "@/lib/progress";

export interface HandsOnLabProps {
  bookId?: string;
  labId: string;
  title: string;
  goal: string;
  filename: string;
  environment?: string;
  steps: string[];
  starterCode?: string;
  compileCommand: string;
  runCommand: string;
  predictionPrompt: string;
  expectedOutput: string;
  explanation: string;
  explorationQuestions?: string[];
  modificationChallenge?: string;
}

export const HandsOnLab: React.FC<HandsOnLabProps> = ({
  bookId = "c",
  labId,
  title,
  goal,
  filename,
  environment = "VS Code + WSL Ubuntu",
  steps,
  starterCode,
  compileCommand,
  runCommand,
  predictionPrompt,
  expectedOutput,
  explanation,
  explorationQuestions = [],
  modificationChallenge,
}) => {
  const [completed, setCompleted] = useState(false);
  const [showOutput, setShowOutput] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState(false);

  useEffect(() => {
    const p = loadProgress(bookId);
    setCompleted(p.completedLabs.includes(labId));
  }, [bookId, labId]);

  const handleToggleDone = () => {
    const p = loadProgress(bookId);
    const next = toggleLabComplete(p, labId);
    saveProgress(next);
    setCompleted(next.completedLabs.includes(labId));
  };

  const handleCopyCommands = async () => {
    const cmd = `${compileCommand}\n${runCommand}`;
    try {
      await navigator.clipboard.writeText(cmd);
      setCopiedCmd(true);
      setTimeout(() => setCopiedCmd(false), 1800);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  return (
    <section
      className="layer-companion layer-companion--collapsible"
      aria-label={`Praktikum: ${title}`}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "0.75rem",
          marginBottom: "0.75rem",
        }}
      >
        <div className="layer-badge layer-badge--companion" style={{ marginBottom: 0 }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="4 17 10 11 4 5"></polyline>
            <line x1="12" y1="19" x2="20" y2="19"></line>
          </svg>
          <span>Praktikum Eksternal · {environment}</span>
        </div>
        <button
          type="button"
          className={`btn ${completed ? "btn--primary" : ""}`}
          onClick={handleToggleDone}
          aria-pressed={completed}
        >
          {completed ? (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
          ) : null}
          <span>{completed ? "Selesai Dipraktikkan" : "Tandai Praktikum Selesai"}</span>
        </button>
      </div>

      <h3 style={{ marginTop: "0.25rem", marginBottom: "0.55rem", fontSize: "1.22rem", fontWeight: 700, letterSpacing: "-0.015em" }}>
        {title}
      </h3>
      <p style={{ marginBottom: "0.65rem" }}>
        <strong>Tujuan Eksperimen:</strong> {goal}
      </p>
      <p style={{ marginBottom: "0.95rem" }}>
        <strong>Berkas Kerja:</strong> <code className="mono">{filename}</code>
      </p>

      <div style={{ marginBottom: "1rem" }}>
        <strong>Langkah Pengerjaan:</strong>
        <ol style={{ marginTop: "0.45rem", marginBottom: 0 }}>
          {steps.map((step, i) => (
            <li key={i}>{step}</li>
          ))}
        </ol>
      </div>

      {starterCode && (
        <div style={{ marginBottom: "1rem" }}>
          <strong style={{ display: "block", marginBottom: "0.4rem", fontSize: "0.9rem" }}>
            Kode Awal (<code className="mono">{filename}</code>):
          </strong>
          <pre style={{ margin: 0 }}>
            <code>{starterCode}</code>
          </pre>
        </div>
      )}

      <div style={{ marginBottom: "1.15rem" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "0.5rem",
            marginBottom: "0.45rem",
          }}
        >
          <strong style={{ fontSize: "0.92rem" }}>Perintah Terminal WSL Ubuntu:</strong>
          <button
            type="button"
            className="btn"
            onClick={handleCopyCommands}
            style={{ minHeight: "30px", padding: "0.2rem 0.65rem", fontSize: "0.78rem" }}
          >
            {copiedCmd ? "Tersalin" : "Salin Perintah"}
          </button>
        </div>
        <pre style={{ margin: 0 }}>
          <code>{`${compileCommand}\n${runCommand}`}</code>
        </pre>
      </div>

      <div
        style={{
          marginBottom: "1rem",
          paddingTop: "0.95rem",
          borderTop: "1px solid var(--border-companion)",
        }}
      >
        <strong style={{ display: "block", marginBottom: "0.35rem", color: "var(--text-primary)" }}>
          Prediksi Sebelum Menjalankan:
        </strong>
        <p style={{ margin: "0 0 0.7rem", color: "var(--text-secondary)" }}>{predictionPrompt}</p>
        <button
          type="button"
          className="btn"
          onClick={() => setShowOutput((v) => !v)}
          aria-expanded={showOutput}
        >
          {showOutput ? "Sembunyikan Expected Output & Penjelasan" : "Buka Expected Output & Penjelasan"}
        </button>

        {showOutput && (
          <div style={{ marginTop: "0.95rem", paddingTop: "0.85rem", borderTop: "1px solid var(--border-subtle)" }}>
            <strong style={{ display: "block", marginBottom: "0.35rem", fontSize: "0.9rem" }}>
              Expected Output:
            </strong>
            <pre style={{ margin: "0 0 0.8rem" }}>
              <code>{expectedOutput}</code>
            </pre>
            <p style={{ margin: 0 }}>
              <strong>Penjelasan Hasil:</strong> {explanation}
            </p>
          </div>
        )}
      </div>

      {explorationQuestions.length > 0 && (
        <div style={{ marginBottom: modificationChallenge ? "0.95rem" : 0 }}>
          <strong>Pertanyaan Eksplorasi:</strong>
          <ul style={{ marginTop: "0.4rem", marginBottom: 0 }}>
            {explorationQuestions.map((q, i) => (
              <li key={i}>{q}</li>
            ))}
          </ul>
        </div>
      )}

      {modificationChallenge && (
        <p
          style={{
            marginTop: "0.9rem",
            marginBottom: 0,
            paddingTop: "0.85rem",
            borderTop: "1px solid var(--border-companion)",
            fontSize: "0.94rem",
          }}
        >
          <strong>Tantangan Modifikasi:</strong> {modificationChallenge}
        </p>
      )}
    </section>
  );
};
