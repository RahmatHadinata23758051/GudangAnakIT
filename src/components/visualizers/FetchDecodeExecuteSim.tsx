import React, { useState } from "react";
import { nextStepIndex, prevStepIndex } from "@/lib/stepper";
import { StepControllerBar } from "./StepControllerBar";

interface CpuStep {
  phase: "FETCH" | "DECODE" | "EXECUTE" | "WRITEBACK";
  title: string;
  explanation: string;
  rip: string;
  ir: string;
  rax: string;
  rbx: string;
  aluActive: boolean;
  aluText: string;
  highlightSlot: "rip" | "ir" | "rax" | "rbx" | "ram" | "alu";
}

const CPU_STEPS: CpuStep[] = [
  {
    phase: "FETCH",
    title: "1. Fetch: Ambil instruksi dari RAM pada alamat RIP",
    explanation:
      "Register RIP (Instruction Pointer) menunjuk ke alamat instruksi berikutnya di RAM (0x401000). Control Unit menyalin instruksi tersebut ke Instruction Register (IR) dan memajukan RIP.",
    rip: "0x401000 -> 0x401003",
    ir: "LOAD RAX, [0x7ffd0010]",
    rax: "0",
    rbx: "5",
    aluActive: false,
    aluText: "Idle",
    highlightSlot: "ir",
  },
  {
    phase: "DECODE",
    title: "2. Decode: Terjemahkan opcode & operan",
    explanation:
      "Decoder CPU membaca isi IR: operasi membaca 4 byte dari alamat RAM 0x7ffd0010 (yang bernilai 10) untuk dimasukkan ke register RAX.",
    rip: "0x401003",
    ir: "LOAD RAX, [0x7ffd0010]",
    rax: "0",
    rbx: "5",
    aluActive: false,
    aluText: "Menerjemahkan LOAD",
    highlightSlot: "ram",
  },
  {
    phase: "EXECUTE",
    title: "3. Execute: Salin data dari RAM ke Register RAX",
    explanation:
      "Nilai 10 diambil dari memori dan dimuat ke register RAX. Mengakses register jauh lebih cepat daripada mengakses RAM.",
    rip: "0x401003",
    ir: "LOAD RAX, [0x7ffd0010]",
    rax: "10",
    rbx: "5",
    aluActive: false,
    aluText: "Transfer Memory -> RAX",
    highlightSlot: "rax",
  },
  {
    phase: "FETCH",
    title: "4. Fetch Instruksi Berikutnya: ADD RAX, RBX",
    explanation:
      "Siklus berulang. Control Unit mengambil instruksi berikutnya di 0x401003 ke IR dan memajukan RIP.",
    rip: "0x401003 -> 0x401006",
    ir: "ADD RAX, RBX",
    rax: "10",
    rbx: "5",
    aluActive: false,
    aluText: "Menunggu Decode",
    highlightSlot: "rip",
  },
  {
    phase: "EXECUTE",
    title: "5. Execute di ALU: Hitung 10 + 5 = 15",
    explanation:
      "Arithmetic Logic Unit (ALU) menerima input dari RAX (10) dan RBX (5), lalu menghitung hasilnya (15).",
    rip: "0x401006",
    ir: "ADD RAX, RBX",
    rax: "10",
    rbx: "5",
    aluActive: true,
    aluText: "10 + 5 = 15",
    highlightSlot: "alu",
  },
  {
    phase: "WRITEBACK",
    title: "6. Writeback: Simpan hasil 15 ke Register RAX",
    explanation:
      "Hasil dari ALU ditulis kembali ke register RAX. Kini RAX bernilai 15, siap dipakai instruksi selanjutnya.",
    rip: "0x401006",
    ir: "ADD RAX, RBX",
    rax: "15",
    rbx: "5",
    aluActive: false,
    aluText: "Selesai",
    highlightSlot: "rax",
  },
];

export const FetchDecodeExecuteSim: React.FC = () => {
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const s = CPU_STEPS[idx];

  const boxStyle = (slot: CpuStep["highlightSlot"]) => ({
    padding: "0.7rem 0.85rem",
    borderRadius: "var(--radius-sm)",
    border: `1.5px solid ${
      s.highlightSlot === slot ? "var(--semantic-changed)" : "var(--border-strong)"
    }`,
    backgroundColor:
      s.highlightSlot === slot ? "var(--semantic-changed-bg)" : "var(--bg-surface)",
  });

  return (
    <section
      className="layer-companion visualizer-wide"
      aria-label="Simulator Siklus Fetch-Decode-Execute CPU"
    >
      <div className="layer-badge layer-badge--companion">
        Simulasi Arsitektur · Siklus Fetch-Decode-Execute CPU
      </div>
      <h3 style={{ marginTop: "0.2rem", marginBottom: "0.65rem" }}>
        Bagaimana CPU, Register, ALU, dan RAM Bekerja Bersama
      </h3>

      <StepControllerBar
        currentStep={idx}
        totalSteps={CPU_STEPS.length}
        isPlaying={playing}
        onPrev={() => setIdx((i) => prevStepIndex(i, CPU_STEPS.length))}
        onNext={() => setIdx((i) => nextStepIndex(i, CPU_STEPS.length))}
        onReset={() => {
          setPlaying(false);
          setIdx(0);
        }}
        onTogglePlay={() => setPlaying((p) => !p)}
        assumptions={{
          architecture: "Model konseptual x86-64",
          osAndAbi: "Ilustrasi register & instruksi",
          compiler: "Bahasa mesin ilustratif",
          endianness: "little-endian",
          addressNote: "Alamat & instruksi disederhanakan untuk kejelasan konseptual.",
        }}
      />

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "0.75rem",
          marginBottom: "0.85rem",
        }}
      >
        <div style={boxStyle("rip")}>
          <div style={{ fontSize: "0.74rem", color: "var(--text-muted)" }}>Register RIP (Instruction Pointer)</div>
          <div className="mono tabular-nums" style={{ fontWeight: 700 }}>{s.rip}</div>
        </div>
        <div style={boxStyle("ir")}>
          <div style={{ fontSize: "0.74rem", color: "var(--text-muted)" }}>Instruction Register (IR)</div>
          <div className="mono" style={{ fontWeight: 700 }}>{s.ir}</div>
        </div>
        <div style={boxStyle("rax")}>
          <div style={{ fontSize: "0.74rem", color: "var(--text-muted)" }}>Register RAX</div>
          <div className="mono tabular-nums" style={{ fontWeight: 700, fontSize: "1.1rem" }}>{s.rax}</div>
        </div>
        <div style={boxStyle("rbx")}>
          <div style={{ fontSize: "0.74rem", color: "var(--text-muted)" }}>Register RBX</div>
          <div className="mono tabular-nums" style={{ fontWeight: 700, fontSize: "1.1rem" }}>{s.rbx}</div>
        </div>
        <div style={boxStyle("alu")}>
          <div style={{ fontSize: "0.74rem", color: "var(--text-muted)" }}>ALU (Arithmetic Logic Unit)</div>
          <div className="mono" style={{ fontWeight: 700 }}>{s.aluText}</div>
        </div>
        <div style={boxStyle("ram")}>
          <div style={{ fontSize: "0.74rem", color: "var(--text-muted)" }}>RAM (Alamat Data &amp; Kode)</div>
          <div className="mono tabular-nums" style={{ fontSize: "0.84rem" }}>
            [0x7ffd0010] = 10
          </div>
        </div>
      </div>

      <div
        style={{
          padding: "0.85rem 1rem",
          backgroundColor: "var(--bg-surface)",
          border: "1px solid var(--border-subtle)",
          borderRadius: "var(--radius-md)",
        }}
      >
        <div className="mono" style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--accent-companion)" }}>
          FASE: {s.phase}
        </div>
        <div style={{ fontWeight: 700, marginBottom: "0.3rem" }}>{s.title}</div>
        <p style={{ margin: 0, fontSize: "0.94rem", color: "var(--text-secondary)" }}>
          {s.explanation}
        </p>
      </div>
    </section>
  );
};
