import React, { useEffect, useState } from "react";
import { loadProgress, recordQuizAnswer, saveProgress } from "@/lib/progress";

export interface KnowledgeOption {
  label: string;
  feedback: string;
}

export interface KnowledgeCheckProps {
  bookId?: string;
  quizId: string;
  question: string;
  codeSnippet?: string;
  options: KnowledgeOption[];
  correctIndex: number;
}

export const KnowledgeCheck: React.FC<KnowledgeCheckProps> = ({
  bookId = "c",
  quizId,
  question,
  codeSnippet,
  options,
  correctIndex,
}) => {
  const [selected, setSelected] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const p = loadProgress(bookId);
    const saved = p.answeredQuizzes[quizId];
    if (saved) {
      setSelected(saved.selectedIndex);
      setSubmitted(true);
    }
  }, [bookId, quizId]);

  const handleSubmit = () => {
    if (selected === null) return;
    setSubmitted(true);
    const p = loadProgress(bookId);
    const next = recordQuizAnswer(p, quizId, selected, selected === correctIndex);
    saveProgress(next);
  };

  const handleReset = () => {
    setSelected(null);
    setSubmitted(false);
  };

  const isCorrect = submitted && selected === correctIndex;

  return (
    <section
      className="layer-companion layer-companion--collapsible"
      aria-label="Uji Pemahaman"
    >
      <div className="layer-badge layer-badge--companion">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M9 11l3 3L22 4"></path>
          <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>
        </svg>
        <span>Uji Pemahaman · Prediksi &amp; Diagnosis</span>
      </div>
      <p style={{ fontWeight: 700, fontSize: "1.03rem", marginTop: 0, marginBottom: "0.85rem", color: "var(--text-primary)" }}>
        {question}
      </p>

      {codeSnippet && (
        <pre style={{ marginBottom: "0.95rem" }}>
          <code>{codeSnippet}</code>
        </pre>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: "0.55rem" }}>
        {options.map((opt, idx) => {
          const checked = selected === idx;
          const showRight = submitted && idx === correctIndex;
          const showWrong = submitted && checked && idx !== correctIndex;
          return (
            <label
              key={idx}
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: "0.7rem",
                padding: "0.72rem 0.95rem",
                borderRadius: "var(--radius-sm)",
                border: `1.5px solid ${
                  showRight
                    ? "var(--semantic-ok)"
                    : showWrong
                      ? "var(--semantic-danger)"
                      : checked
                        ? "var(--accent-primary)"
                        : "var(--border-subtle)"
                }`,
                backgroundColor: showRight
                  ? "var(--semantic-ok-bg)"
                  : showWrong
                    ? "var(--semantic-danger-bg)"
                    : checked
                      ? "var(--accent-primary-soft)"
                      : "var(--bg-surface)",
                boxShadow: checked ? "var(--shadow-xs)" : "none",
                cursor: "pointer",
                transition: "border-color 0.14s ease, background-color 0.14s ease",
              }}
            >
              <input
                type="radio"
                name={`quiz-${quizId}`}
                checked={checked}
                onChange={() => {
                  setSelected(idx);
                  setSubmitted(false);
                }}
                style={{ marginTop: "0.28rem", accentColor: "var(--accent-primary)" }}
              />
              <span style={{ lineHeight: 1.5 }}>{opt.label}</span>
            </label>
          );
        })}
      </div>

      <div style={{ display: "flex", gap: "0.6rem", marginTop: "0.95rem" }}>
        <button
          type="button"
          className="btn btn--primary"
          disabled={selected === null}
          onClick={handleSubmit}
        >
          Periksa Jawaban
        </button>
        {submitted && (
          <button type="button" className="btn" onClick={handleReset}>
            Coba Ulang
          </button>
        )}
      </div>

      {submitted && selected !== null && (
        <div
          role="status"
          style={{
            marginTop: "0.95rem",
            padding: "0.85rem 1.05rem",
            borderRadius: "var(--radius-sm)",
            border: `1px solid ${isCorrect ? "var(--semantic-ok)" : "var(--semantic-danger)"}`,
            backgroundColor: isCorrect
              ? "var(--semantic-ok-bg)"
              : "var(--semantic-danger-bg)",
          }}
        >
          <strong>{isCorrect ? "Tepat!" : "Belum tepat."}</strong>{" "}
          {options[selected]?.feedback}
        </div>
      )}
    </section>
  );
};
