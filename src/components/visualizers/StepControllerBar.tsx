import React, { useEffect } from "react";
import type { SimulationAssumptions } from "@/lib/stepper";

export interface StepControllerBarProps {
  currentStep: number;
  totalSteps: number;
  isPlaying: boolean;
  onPrev: () => void;
  onNext: () => void;
  onReset: () => void;
  onTogglePlay: () => void;
  assumptions?: SimulationAssumptions;
}

export const StepControllerBar: React.FC<StepControllerBarProps> = ({
  currentStep,
  totalSteps,
  isPlaying,
  onPrev,
  onNext,
  onReset,
  onTogglePlay,
  assumptions,
}) => {
  useEffect(() => {
    if (!isPlaying) return;
    if (currentStep >= totalSteps - 1) {
      onTogglePlay();
      return;
    }
    const id = window.setTimeout(() => {
      onNext();
    }, 1500);
    return () => window.clearTimeout(id);
  }, [isPlaying, currentStep, totalSteps, onNext, onTogglePlay]);

  return (
    <div style={{ marginBottom: "0.95rem" }}>
      {assumptions && (
        <div
          className="mono"
          style={{
            fontSize: "0.75rem",
            color: "var(--text-muted)",
            backgroundColor: "var(--bg-surface)",
            border: "1px solid var(--border-subtle)",
            borderLeft: "3px solid var(--accent-gold)",
            borderRadius: "0 var(--radius-sm) var(--radius-sm) 0",
            padding: "0.5rem 0.78rem",
            marginBottom: "0.65rem",
            lineHeight: 1.48,
          }}
        >
          <strong>Asumsi Simulasi:</strong> {assumptions.architecture} ·{" "}
          {assumptions.osAndAbi} · {assumptions.compiler} · {assumptions.endianness}.{" "}
          {assumptions.addressNote}
        </div>
      )}

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "0.55rem",
          padding: "0.6rem 0.85rem",
          backgroundColor: "var(--bg-surface)",
          border: "1px solid var(--border-subtle)",
          borderRadius: "var(--radius-sm)",
          boxShadow: "var(--shadow-xs)",
        }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>
          <button
            type="button"
            className="btn"
            onClick={onPrev}
            disabled={currentStep <= 0}
            aria-label="Mundur ke langkah sebelumnya"
          >
            <span aria-hidden="true">&#8592;</span>
            <span>Mundur</span>
          </button>
          <button
            type="button"
            className="btn btn--primary"
            onClick={onNext}
            disabled={currentStep >= totalSteps - 1}
            aria-label="Maju ke langkah berikutnya"
          >
            <span>Maju</span>
            <span aria-hidden="true">&#8594;</span>
          </button>
          <button
            type="button"
            className="btn"
            onClick={onTogglePlay}
            aria-label={isPlaying ? "Jeda simulasi" : "Putar simulasi otomatis"}
          >
            <span>{isPlaying ? "Jeda" : "Putar"}</span>
          </button>
          <button
            type="button"
            className="btn"
            onClick={onReset}
            disabled={currentStep === 0 && !isPlaying}
            aria-label="Reset simulasi ke langkah awal"
          >
            <span>Reset</span>
          </button>
        </div>

        <div
          className="mono tabular-nums"
          style={{
            fontSize: "0.8rem",
            fontWeight: 700,
            padding: "0.2rem 0.6rem",
            borderRadius: "var(--radius-pill)",
            backgroundColor: "var(--accent-primary-soft)",
            color: "var(--accent-primary)",
          }}
        >
          Langkah {currentStep + 1} / {totalSteps}
        </div>
      </div>
    </div>
  );
};
