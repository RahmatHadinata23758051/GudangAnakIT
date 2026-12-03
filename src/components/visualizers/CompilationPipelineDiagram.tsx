import React, { useState } from "react";

interface StageInfo {
  id: string;
  name: string;
  input: string;
  output: string;
  command: string;
  role: string;
}

const STAGES: StageInfo[] = [
  {
    id: "source",
    name: "1. Source Code",
    input: "Teks C yang ditulis programmer",
    output: "main.c",
    command: "code main.c",
    role: "Kode C masih berupa teks ASCII/UTF-8 yang dapat dibaca manusia, belum bisa langsung dieksekusi oleh CPU.",
  },
  {
    id: "preprocessor",
    name: "2. Preprocessor (cpp)",
    input: "main.c",
    output: "main.i (translation unit)",
    command: "gcc -E main.c -o main.i",
    role: "Menyisipkan isi header (#include <stdio.h>), memperluas makro (#define), dan menghapus komentar sebelum compiler bekerja.",
  },
  {
    id: "compiler",
    name: "3. Compiler (cc1)",
    input: "main.i",
    output: "main.s (Assembly)",
    command: "gcc -S main.c -o main.s",
    role: "Memeriksa sintaks serta aturan tipe bahasa C, melakukan optimasi, lalu menerjemahkan ke instruksi assembly target (mis. x86-64).",
  },
  {
    id: "assembler",
    name: "4. Assembler (as)",
    input: "main.s",
    output: "main.o (Object File)",
    command: "gcc -c main.c -o main.o",
    role: "Mengubah instruksi assembly menjadi kode mesin biner (opcodes), tetapi rujukan ke fungsi eksternal seperti printf belum terhubung.",
  },
  {
    id: "linker",
    name: "5. Linker (ld)",
    input: "main.o + libc",
    output: "main (ELF Executable)",
    command: "gcc main.c -o main",
    role: "Menggabungkan file objek dengan pustaka standar C (glibc) dan menyusun format ELF executable yang siap dimuat Linux.",
  },
  {
    id: "loader",
    name: "6. OS Loader & Process",
    input: "./main",
    output: "Proses aktif di Virtual Memory",
    command: "./main",
    role: "Kernel Linux membuat proses baru, memetakan segmen kode/data ke ruang alamat virtual, menyiapkan stack, lalu melompat ke titik awal hingga memanggil main().",
  },
];

export const CompilationPipelineDiagram: React.FC = () => {
  const [selected, setSelected] = useState(0);
  const stage = STAGES[selected];

  return (
    <section
      className="layer-companion visualizer-wide"
      aria-label="Diagram Alur Source Code menjadi Executable"
    >
      <div className="layer-badge layer-badge--companion">
        Diagram Interaktif · Pipeline Kompilasi GCC di Linux
      </div>
      <h3 style={{ marginTop: "0.2rem", marginBottom: "0.45rem" }}>
        Perjalanan dari Source Code C Menjadi Program yang Berjalan
      </h3>
      <p style={{ marginTop: 0, fontSize: "0.94rem", color: "var(--text-secondary)" }}>
        Klik tiap tahap di bawah ini untuk melihat input, output, perintah GCC yang bisa
        kamu coba langsung di WSL Ubuntu, beserta perannya masing-masing.
      </p>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(125px, 1fr))",
          gap: "0.45rem",
          marginBottom: "1rem",
        }}
      >
        {STAGES.map((st, idx) => {
          const active = idx === selected;
          return (
            <button
              key={st.id}
              type="button"
              onClick={() => setSelected(idx)}
              style={{
                padding: "0.6rem 0.55rem",
                textAlign: "left",
                borderRadius: "var(--radius-sm)",
                border: `1.5px solid ${active ? "var(--accent-primary)" : "var(--border-strong)"}`,
                backgroundColor: active ? "var(--accent-primary-soft)" : "var(--bg-surface)",
                color: "var(--text-primary)",
                cursor: "pointer",
              }}
            >
              <div style={{ fontSize: "0.82rem", fontWeight: 700 }}>{st.name}</div>
              <div className="mono" style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginTop: "0.2rem" }}>
                {st.output}
              </div>
            </button>
          );
        })}
      </div>

      <div
        style={{
          padding: "1rem",
          backgroundColor: "var(--bg-surface)",
          border: "1px solid var(--border-subtle)",
          borderRadius: "var(--radius-md)",
        }}
      >
        <div style={{ fontWeight: 750, fontSize: "1.02rem", marginBottom: "0.45rem" }}>
          {stage.name}
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: "0.6rem",
            marginBottom: "0.75rem",
            fontSize: "0.86rem",
          }}
        >
          <div>
            <strong>Input:</strong> <span className="mono">{stage.input}</span>
          </div>
          <div>
            <strong>Output:</strong> <span className="mono">{stage.output}</span>
          </div>
          <div>
            <strong>Perintah WSL:</strong> <code className="mono">{stage.command}</code>
          </div>
        </div>
        <p style={{ margin: 0, fontSize: "0.94rem", color: "var(--text-secondary)" }}>
          {stage.role}
        </p>
      </div>
    </section>
  );
};
