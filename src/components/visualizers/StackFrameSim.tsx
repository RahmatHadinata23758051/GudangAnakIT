import React, { useState } from "react";
import { DEFAULT_LINUX_X64_ASSUMPTIONS, nextStepIndex, prevStepIndex } from "@/lib/stepper";
import { StepControllerBar } from "./StepControllerBar";

interface StackFrameEntry {
  id: string;
  funcName: string;
  returnAddr: string;
  args: { name: string; val: string }[];
  locals: { name: string; val: string; addr: string }[];
}

interface StackStep {
  title: string;
  explanation: string;
  codeLine?: number;
  changedFrameId?: string;
  rsp: string;
  frames: StackFrameEntry[];
}

const CODE_LINES = [
  "int tambah(int a, int b) {",
  "    int hasil = a + b;",
  "    return hasil;",
  "}",
  "int main(void) {",
  "    int x = 3;",
  "    int y = tambah(x, 4);",
  "    return 0;",
  "}",
];

const STACK_STEPS: StackStep[] = [
  {
    title: "main() aktif di Call Stack",
    explanation:
      "Saat program dimulai, OS dan runtime C memanggil main(). Stack tumbuh ke arah alamat lebih rendah. Variabel lokal x = 3 berada di frame main().",
    codeLine: 6,
    changedFrameId: "main",
    rsp: "0x7ffd0100",
    frames: [
      {
        id: "main",
        funcName: "main()",
        returnAddr: "0x400540 (_start)",
        args: [],
        locals: [
          { name: "x", val: "3", addr: "0x7ffd011c" },
          { name: "y", val: "(belum diisi)", addr: "0x7ffd0118" },
        ],
      },
    ],
  },
  {
    title: "main() memanggil tambah(3, 4) — Stack Frame baru didorong (push)",
    explanation:
      "Instruksi CALL menyimpan Return Address (0x40115a, instruksi setelah pemanggilan di main) lalu mengalokasikan stack frame baru untuk tambah() di alamat lebih rendah. Argumen a=3 dan b=4 disalin (pass-by-value).",
    codeLine: 1,
    changedFrameId: "tambah",
    rsp: "0x7ffd00d0",
    frames: [
      {
        id: "main",
        funcName: "main()",
        returnAddr: "0x400540 (_start)",
        args: [],
        locals: [
          { name: "x", val: "3", addr: "0x7ffd011c" },
          { name: "y", val: "(menunggu return)", addr: "0x7ffd0118" },
        ],
      },
      {
        id: "tambah",
        funcName: "tambah(a=3, b=4)",
        returnAddr: "0x40115a (baris 7 main)",
        args: [
          { name: "a", val: "3" },
          { name: "b", val: "4" },
        ],
        locals: [{ name: "hasil", val: "(belum diisi)", addr: "0x7ffd00ec" }],
      },
    ],
  },
  {
    title: "tambah() menghitung int hasil = a + b",
    explanation:
      "Variabel lokal hasil di dalam frame tambah() diisi dengan 7. Perubahan ini terisolasi di dalam frame tambah().",
    codeLine: 2,
    changedFrameId: "tambah",
    rsp: "0x7ffd00d0",
    frames: [
      {
        id: "main",
        funcName: "main()",
        returnAddr: "0x400540 (_start)",
        args: [],
        locals: [
          { name: "x", val: "3", addr: "0x7ffd011c" },
          { name: "y", val: "(menunggu return)", addr: "0x7ffd0118" },
        ],
      },
      {
        id: "tambah",
        funcName: "tambah(a=3, b=4)",
        returnAddr: "0x40115a (baris 7 main)",
        args: [
          { name: "a", val: "3" },
          { name: "b", val: "4" },
        ],
        locals: [{ name: "hasil", val: "7", addr: "0x7ffd00ec" }],
      },
    ],
  },
  {
    title: "tambah() return 7 — Stack Unwinding (frame dilepas)",
    explanation:
      "Nilai kembalian 7 diserahkan ke pemanggil (di x86-64 System V ABI lewat register EAX/RAX), stack frame tambah() dilepas (RSP naik kembali ke 0x7ffd0100), dan CPU melompat kembali ke Return Address 0x40115a untuk mengisi y = 7. Variabel lokal hasil kini tidak lagi hidup!",
    codeLine: 7,
    changedFrameId: "main",
    rsp: "0x7ffd0100",
    frames: [
      {
        id: "main",
        funcName: "main()",
        returnAddr: "0x400540 (_start)",
        args: [],
        locals: [
          { name: "x", val: "3", addr: "0x7ffd011c" },
          { name: "y", val: "7", addr: "0x7ffd0118" },
        ],
      },
    ],
  },
];

export const StackFrameSim: React.FC = () => {
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const step = STACK_STEPS[idx];

  return (
    <section
      className="layer-companion visualizer-wide"
      aria-label="Simulator Call Stack dan Stack Frame"
    >
      <div className="layer-badge layer-badge--companion">
        Simulasi Memori · Call Stack &amp; Stack Frame
      </div>
      <h3 style={{ marginTop: "0.2rem", marginBottom: "0.65rem" }}>
        Pertumbuhan &amp; Pelepasan Stack Frame Saat Pemanggilan Fungsi
      </h3>

      <StepControllerBar
        currentStep={idx}
        totalSteps={STACK_STEPS.length}
        isPlaying={playing}
        onPrev={() => setIdx((i) => prevStepIndex(i, STACK_STEPS.length))}
        onNext={() => setIdx((i) => nextStepIndex(i, STACK_STEPS.length))}
        onReset={() => {
          setPlaying(false);
          setIdx(0);
        }}
        onTogglePlay={() => setPlaying((p) => !p)}
        assumptions={{
          ...DEFAULT_LINUX_X64_ASSUMPTIONS,
          addressNote:
            "Catatan penting: compiler dengan optimasi (-O2) dapat menyimpan variabel di register atau meng-inline fungsi; di sini diasumsikan tanpa optimasi (-O0 -g).",
        }}
      />

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1.35fr)",
          gap: "1rem",
          alignItems: "start",
        }}
      >
        <div>
          <div
            style={{
              backgroundColor: "var(--bg-code)",
              color: "var(--text-on-code)",
              borderRadius: "var(--radius-md)",
              padding: "0.65rem 0",
              marginBottom: "0.85rem",
              overflowX: "auto",
            }}
          >
            {CODE_LINES.map((line, i) => {
              const ln = i + 1;
              const active = step.codeLine === ln;
              return (
                <div
                  key={ln}
                  style={{
                    display: "flex",
                    padding: "0.18rem 0.85rem",
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.84rem",
                    backgroundColor: active ? "rgba(251, 191, 36, 0.22)" : "transparent",
                    borderLeft: active ? "3px solid #fbbf24" : "3px solid transparent",
                  }}
                >
                  <span className="tabular-nums" style={{ width: "1.8rem", opacity: 0.55 }}>
                    {ln}
                  </span>
                  <span style={{ whiteSpace: "pre" }}>{line}</span>
                </div>
              );
            })}
          </div>
          <div
            style={{
              padding: "0.85rem 1rem",
              background: "var(--bg-surface)",
              border: "1px solid var(--border-subtle)",
              borderRadius: "var(--radius-md)",
            }}
          >
            <div style={{ fontWeight: 700, marginBottom: "0.3rem" }}>{step.title}</div>
            <p style={{ margin: 0, fontSize: "0.92rem", color: "var(--text-secondary)" }}>
              {step.explanation}
            </p>
          </div>
        </div>

        <div
          style={{
            padding: "0.9rem",
            background: "var(--bg-surface)",
            border: "1px solid var(--border-subtle)",
            borderRadius: "var(--radius-md)",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: "0.8rem",
              color: "var(--text-muted)",
              marginBottom: "0.65rem",
            }}
          >
            <span>Alamat Tinggi (dasar stack)</span>
            <span className="mono">RSP aktif: <strong>{step.rsp}</strong></span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            {step.frames.map((frame) => {
              const changed = step.changedFrameId === frame.id;
              return (
                <div
                  key={frame.id}
                  style={{
                    padding: "0.8rem",
                    borderRadius: "var(--radius-sm)",
                    border: `1.5px solid ${
                      changed ? "var(--semantic-changed)" : "var(--border-strong)"
                    }`,
                    backgroundColor: changed
                      ? "var(--semantic-changed-bg)"
                      : "var(--bg-canvas)",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.4rem" }}>
                    <strong className="mono">{frame.funcName}</strong>
                    <span className="mono" style={{ fontSize: "0.76rem", color: "var(--text-muted)" }}>
                      RetAddr: {frame.returnAddr}
                    </span>
                  </div>
                  {frame.args.length > 0 && (
                    <div className="mono" style={{ fontSize: "0.82rem", marginBottom: "0.3rem" }}>
                      Argumen: {frame.args.map((a) => `${a.name}=${a.val}`).join(", ")}
                    </div>
                  )}
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
                    {frame.locals.map((loc) => (
                      <div
                        key={loc.name}
                        className="mono"
                        style={{
                          fontSize: "0.83rem",
                          padding: "0.25rem 0.5rem",
                          background: "var(--bg-surface)",
                          border: "1px solid var(--border-subtle)",
                          borderRadius: "3px",
                          display: "flex",
                          justifyContent: "space-between",
                        }}
                      >
                        <span>
                          {loc.name} = <strong>{loc.val}</strong>
                        </span>
                        <span style={{ color: "var(--text-muted)" }}>{loc.addr}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginTop: "0.65rem" }}>
            Arah pertumbuhan stack: menuju alamat lebih rendah (ke bawah pada diagram ini).
          </div>
        </div>
      </div>
    </section>
  );
};
