import React, { useState } from "react";
import {
  DEFAULT_LINUX_X64_ASSUMPTIONS,
  type MemoryObject,
  type SimulationTrace,
  nextStepIndex,
  prevStepIndex,
} from "@/lib/stepper";
import { StepControllerBar } from "./StepControllerBar";
import { MemoryGrid } from "./MemoryGrid";

export type PointerPresetKey = "basic-pointer" | "pointer-arithmetic" | "null-dangling";

const TRACES: Record<PointerPresetKey, SimulationTrace<{ objects: MemoryObject[]; output?: string }>> = {
  "basic-pointer": {
    id: "basic-pointer",
    title: "Simulasi Memori Pointer Dasar: int x = 10; int *p = &x; *p = 25;",
    assumptions: DEFAULT_LINUX_X64_ASSUMPTIONS,
    codeLines: [
      "int x = 10;",
      "int *p = &x;",
      "*p = 25;",
    ],
    steps: [
      {
        stepIndex: 0,
        title: "Sebelum baris pertama dieksekusi",
        explanation:
          "Fungsi main() telah memiliki stack frame, tetapi variabel x dan p belum diinisialisasi pada langkah ini.",
        codeHighlightLine: undefined,
        changedIds: [],
        state: { objects: [] },
      },
      {
        stepIndex: 1,
        title: "Pembuatan objek x dan penyimpanan nilai 10",
        explanation:
          "Variabel x bertipe int (4 byte pada x86-64) menempati alamat ilustratif 0x7ffd0010..0x7ffd0013. Nilai desimal 10 (0x0000000A) disimpan dalam urutan little-endian: byte terendah 0A diletakkan di 0x7ffd0010, diikuti 00 00 00.",
        codeHighlightLine: 1,
        changedIds: ["x"],
        state: {
          objects: [
            {
              id: "x",
              name: "x",
              typeLabel: "int",
              address: "0x7ffd0010",
              addressNum: 0x7ffd0010,
              sizeBytes: 4,
              bytesHex: ["0A", "00", "00", "00"],
              interpretedValue: "10",
              region: "stack",
              status: "active",
            },
          ],
        },
      },
      {
        stepIndex: 2,
        title: "Pembuatan objek pointer p (alokasi ruang 8 byte)",
        explanation:
          "Variabel pointer p bertipe int * (8 byte pada sistem 64-bit) dibuat di alamat ilustratif 0x7ffd0018..0x7ffd001f. Sebelum ekspresi &x selesai dievaluasi dan disalin ke dalamnya, p adalah objek memori nyata dengan alamatnya sendiri.",
        codeHighlightLine: 2,
        changedIds: ["p"],
        state: {
          objects: [
            {
              id: "x",
              name: "x",
              typeLabel: "int",
              address: "0x7ffd0010",
              addressNum: 0x7ffd0010,
              sizeBytes: 4,
              bytesHex: ["0A", "00", "00", "00"],
              interpretedValue: "10",
              region: "stack",
              status: "active",
            },
            {
              id: "p",
              name: "p",
              typeLabel: "int *",
              address: "0x7ffd0018",
              addressNum: 0x7ffd0018,
              sizeBytes: 8,
              bytesHex: ["??", "??", "??", "??", "??", "??", "??", "??"],
              interpretedValue: "(belum terisi)",
              region: "stack",
              status: "uninitialized",
            },
          ],
        },
      },
      {
        stepIndex: 3,
        title: "Operator &x menghasilkan alamat x dan menyimpannya ke dalam p",
        explanation:
          "Ekspresi &x mengambil alamat awal objek x (0x7ffd0010) dan menyalin 8-byte alamat tersebut ke dalam p (little-endian: 10 00 fd 7f 00 00 00 00). Sekarang p menunjuk langsung ke x.",
        codeHighlightLine: 2,
        changedIds: ["p"],
        state: {
          objects: [
            {
              id: "x",
              name: "x",
              typeLabel: "int",
              address: "0x7ffd0010",
              addressNum: 0x7ffd0010,
              sizeBytes: 4,
              bytesHex: ["0A", "00", "00", "00"],
              interpretedValue: "10",
              region: "stack",
              status: "active",
            },
            {
              id: "p",
              name: "p",
              typeLabel: "int *",
              address: "0x7ffd0018",
              addressNum: 0x7ffd0018,
              sizeBytes: 8,
              bytesHex: ["10", "00", "FD", "7F", "00", "00", "00", "00"],
              interpretedValue: "0x7ffd0010",
              region: "stack",
              pointsToId: "x",
              pointsToAddress: "0x7ffd0010",
              status: "active",
            },
          ],
        },
      },
      {
        stepIndex: 4,
        title: "Dereferencing (*p = 25) mengubah nilai di alamat tujuan",
        explanation:
          "Operator *p membaca alamat di dalam p (0x7ffd0010), lalu menulis nilai 25 (0x19) ke alamat tersebut. Perhatikan bahwa isi p tidak berubah — yang berubah adalah byte di dalam x (0A -> 19), sehingga x kini bernilai 25!",
        codeHighlightLine: 3,
        changedIds: ["x"],
        state: {
          objects: [
            {
              id: "x",
              name: "x",
              typeLabel: "int",
              address: "0x7ffd0010",
              addressNum: 0x7ffd0010,
              sizeBytes: 4,
              bytesHex: ["19", "00", "00", "00"],
              interpretedValue: "25",
              region: "stack",
              status: "active",
            },
            {
              id: "p",
              name: "p",
              typeLabel: "int *",
              address: "0x7ffd0018",
              addressNum: 0x7ffd0018,
              sizeBytes: 8,
              bytesHex: ["10", "00", "FD", "7F", "00", "00", "00", "00"],
              interpretedValue: "0x7ffd0010",
              region: "stack",
              pointsToId: "x",
              pointsToAddress: "0x7ffd0010",
              status: "active",
            },
          ],
        },
      },
    ],
  },

  "pointer-arithmetic": {
    id: "pointer-arithmetic",
    title: "Simulasi Aritmetika Pointer & Array",
    assumptions: DEFAULT_LINUX_X64_ASSUMPTIONS,
    codeLines: [
      "int a[3] = {10, 20, 30};",
      "int *p = a;",
      "p = p + 1;",
      "*p = 99;",
    ],
    steps: [
      {
        stepIndex: 0,
        title: "Array a[3] dialokasikan bersebelahan di memori",
        explanation:
          "Ketiga elemen int (masing-masing 4 byte) diletakkan bersebelahan: a[0] di 0x7ffd0020, a[1] di 0x7ffd0024, dan a[2] di 0x7ffd0028.",
        codeHighlightLine: 1,
        changedIds: ["a0", "a1", "a2"],
        state: {
          objects: [
            { id: "a0", name: "a[0]", typeLabel: "int", address: "0x7ffd0020", addressNum: 0x7ffd0020, sizeBytes: 4, bytesHex: ["0A", "00", "00", "00"], interpretedValue: "10", region: "stack" },
            { id: "a1", name: "a[1]", typeLabel: "int", address: "0x7ffd0024", addressNum: 0x7ffd0024, sizeBytes: 4, bytesHex: ["14", "00", "00", "00"], interpretedValue: "20", region: "stack" },
            { id: "a2", name: "a[2]", typeLabel: "int", address: "0x7ffd0028", addressNum: 0x7ffd0028, sizeBytes: 4, bytesHex: ["1E", "00", "00", "00"], interpretedValue: "30", region: "stack" },
          ],
        },
      },
      {
        stepIndex: 1,
        title: "int *p = a menunjuk ke elemen pertama (a[0])",
        explanation:
          "Dalam ekspresi ini, array a meluruh (array decay) menjadi pointer ke elemen pertamanya &a[0] = 0x7ffd0020.",
        codeHighlightLine: 2,
        changedIds: ["p"],
        state: {
          objects: [
            { id: "a0", name: "a[0]", typeLabel: "int", address: "0x7ffd0020", addressNum: 0x7ffd0020, sizeBytes: 4, bytesHex: ["0A", "00", "00", "00"], interpretedValue: "10", region: "stack" },
            { id: "a1", name: "a[1]", typeLabel: "int", address: "0x7ffd0024", addressNum: 0x7ffd0024, sizeBytes: 4, bytesHex: ["14", "00", "00", "00"], interpretedValue: "20", region: "stack" },
            { id: "a2", name: "a[2]", typeLabel: "int", address: "0x7ffd0028", addressNum: 0x7ffd0028, sizeBytes: 4, bytesHex: ["1E", "00", "00", "00"], interpretedValue: "30", region: "stack" },
            { id: "p", name: "p", typeLabel: "int *", address: "0x7ffd0030", addressNum: 0x7ffd0030, sizeBytes: 8, bytesHex: ["20", "00", "FD", "7F", "00", "00", "00", "00"], interpretedValue: "0x7ffd0020", region: "stack", pointsToId: "a0", pointsToAddress: "0x7ffd0020" },
          ],
        },
      },
      {
        stepIndex: 2,
        title: "p = p + 1 melompat 1 x sizeof(int) = 4 byte!",
        explanation:
          "Karena p bertipe int *, menambah 1 menggeser alamat sebesar 4 byte (bukan 1 byte!): 0x7ffd0020 + 4 = 0x7ffd0024, tepat ke a[1].",
        codeHighlightLine: 3,
        changedIds: ["p"],
        state: {
          objects: [
            { id: "a0", name: "a[0]", typeLabel: "int", address: "0x7ffd0020", addressNum: 0x7ffd0020, sizeBytes: 4, bytesHex: ["0A", "00", "00", "00"], interpretedValue: "10", region: "stack" },
            { id: "a1", name: "a[1]", typeLabel: "int", address: "0x7ffd0024", addressNum: 0x7ffd0024, sizeBytes: 4, bytesHex: ["14", "00", "00", "00"], interpretedValue: "20", region: "stack" },
            { id: "a2", name: "a[2]", typeLabel: "int", address: "0x7ffd0028", addressNum: 0x7ffd0028, sizeBytes: 4, bytesHex: ["1E", "00", "00", "00"], interpretedValue: "30", region: "stack" },
            { id: "p", name: "p", typeLabel: "int *", address: "0x7ffd0030", addressNum: 0x7ffd0030, sizeBytes: 8, bytesHex: ["24", "00", "FD", "7F", "00", "00", "00", "00"], interpretedValue: "0x7ffd0024", region: "stack", pointsToId: "a1", pointsToAddress: "0x7ffd0024" },
          ],
        },
      },
      {
        stepIndex: 3,
        title: "*p = 99 mengubah a[1]",
        explanation:
          "Dereferencing p menulis 99 (0x63) ke alamat 0x7ffd0024, sehingga a[1] berubah menjadi 99.",
        codeHighlightLine: 4,
        changedIds: ["a1"],
        state: {
          objects: [
            { id: "a0", name: "a[0]", typeLabel: "int", address: "0x7ffd0020", addressNum: 0x7ffd0020, sizeBytes: 4, bytesHex: ["0A", "00", "00", "00"], interpretedValue: "10", region: "stack" },
            { id: "a1", name: "a[1]", typeLabel: "int", address: "0x7ffd0024", addressNum: 0x7ffd0024, sizeBytes: 4, bytesHex: ["63", "00", "00", "00"], interpretedValue: "99", region: "stack" },
            { id: "a2", name: "a[2]", typeLabel: "int", address: "0x7ffd0028", addressNum: 0x7ffd0028, sizeBytes: 4, bytesHex: ["1E", "00", "00", "00"], interpretedValue: "30", region: "stack" },
            { id: "p", name: "p", typeLabel: "int *", address: "0x7ffd0030", addressNum: 0x7ffd0030, sizeBytes: 8, bytesHex: ["24", "00", "FD", "7F", "00", "00", "00", "00"], interpretedValue: "0x7ffd0024", region: "stack", pointsToId: "a1", pointsToAddress: "0x7ffd0024" },
          ],
        },
      },
    ],
  },

  "null-dangling": {
    id: "null-dangling",
    title: "Bahaya Pointer: NULL Pointer dan Dangling Pointer",
    assumptions: DEFAULT_LINUX_X64_ASSUMPTIONS,
    codeLines: [
      "int *p = NULL;",
      "int *q = malloc(sizeof(int));",
      "*q = 42;",
      "free(q); // q kini dangling!",
    ],
    steps: [
      {
        stepIndex: 0,
        title: "NULL pointer tidak menunjuk ke objek sah mana pun",
        explanation:
          "p berisi nilai null pointer (biasanya 0x0). Melakukan *p (dereference) adalah Undefined Behavior dan di Linux modern memicu Segmentation Fault (SIGSEGV).",
        codeHighlightLine: 1,
        changedIds: ["p"],
        state: {
          objects: [
            { id: "p", name: "p", typeLabel: "int *", address: "0x7ffd0040", addressNum: 0x7ffd0040, sizeBytes: 8, bytesHex: ["00", "00", "00", "00", "00", "00", "00", "00"], interpretedValue: "NULL (0x0)", region: "stack", status: "null" },
          ],
        },
      },
      {
        stepIndex: 1,
        title: "malloc mengalokasikan 4 byte di Heap dan q menyimpan alamatnya",
        explanation:
          "malloc(sizeof(int)) memesan 4 byte di Heap (alamat ilustratif 0x555500a0) dan *q = 42 mengisinya dengan nilai 42 (0x2A).",
        codeHighlightLine: 3,
        changedIds: ["q", "heap_obj"],
        state: {
          objects: [
            { id: "p", name: "p", typeLabel: "int *", address: "0x7ffd0040", addressNum: 0x7ffd0040, sizeBytes: 8, bytesHex: ["00", "00", "00", "00", "00", "00", "00", "00"], interpretedValue: "NULL (0x0)", region: "stack", status: "null" },
            { id: "q", name: "q", typeLabel: "int *", address: "0x7ffd0048", addressNum: 0x7ffd0048, sizeBytes: 8, bytesHex: ["A0", "00", "55", "55", "00", "00", "00", "00"], interpretedValue: "0x555500a0", region: "stack", pointsToId: "heap_obj", pointsToAddress: "0x555500a0" },
            { id: "heap_obj", name: "*q (blok heap)", typeLabel: "int (heap)", address: "0x555500a0", addressNum: 0x555500a0, sizeBytes: 4, bytesHex: ["2A", "00", "00", "00"], interpretedValue: "42", region: "heap", status: "active" },
          ],
        },
      },
      {
        stepIndex: 2,
        title: "Setelah free(q): Dangling Pointer!",
        explanation:
          "free(q) mengembalikan blok 0x555500a0 ke allocator, tetapi variabel q MASIH menyimpan angka 0x555500a0! q kini adalah dangling pointer; membaca atau menulis *q sekarang adalah Use-After-Free (Undefined Behavior). Praktik aman: segera set q = NULL; setelah free(q).",
        codeHighlightLine: 4,
        changedIds: ["q", "heap_obj"],
        state: {
          objects: [
            { id: "p", name: "p", typeLabel: "int *", address: "0x7ffd0040", addressNum: 0x7ffd0040, sizeBytes: 8, bytesHex: ["00", "00", "00", "00", "00", "00", "00", "00"], interpretedValue: "NULL (0x0)", region: "stack", status: "null" },
            { id: "q", name: "q (DANGLING)", typeLabel: "int *", address: "0x7ffd0048", addressNum: 0x7ffd0048, sizeBytes: 8, bytesHex: ["A0", "00", "55", "55", "00", "00", "00", "00"], interpretedValue: "0x555500a0 (tak sah!)", region: "stack", pointsToId: "heap_obj", pointsToAddress: "0x555500a0 (freed)", status: "dangling" },
            { id: "heap_obj", name: "blok heap (FREED)", typeLabel: "sudah dibebaskan", address: "0x555500a0", addressNum: 0x555500a0, sizeBytes: 4, bytesHex: ["??", "??", "??", "??"], interpretedValue: "tidak lagi milik program", region: "heap", status: "freed" },
          ],
        },
      },
    ],
  },
};

export interface CodeMemoryStepperProps {
  preset?: PointerPresetKey;
}

export const CodeMemoryStepper: React.FC<CodeMemoryStepperProps> = ({
  preset = "basic-pointer",
}) => {
  const trace = TRACES[preset];
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const step = trace.steps[stepIdx];

  return (
    <section
      className="layer-companion visualizer-wide"
      aria-label={trace.title}
      data-visualizer={trace.id}
    >
      <div className="layer-badge layer-badge--companion">
        Simulasi Eksekusi &amp; Memori · Langkah demi Langkah
      </div>
      <h3 style={{ marginTop: "0.2rem", marginBottom: "0.65rem" }}>{trace.title}</h3>

      <StepControllerBar
        currentStep={stepIdx}
        totalSteps={trace.steps.length}
        isPlaying={isPlaying}
        onPrev={() => setStepIdx((s) => prevStepIndex(s, trace.steps.length))}
        onNext={() => setStepIdx((s) => nextStepIndex(s, trace.steps.length))}
        onReset={() => {
          setIsPlaying(false);
          setStepIdx(0);
        }}
        onTogglePlay={() => setIsPlaying((p) => !p)}
        assumptions={trace.assumptions}
      />

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1.45fr)",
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
              border: "1px solid var(--border-subtle)",
              padding: "0.65rem 0",
              marginBottom: "0.85rem",
              overflowX: "auto",
            }}
          >
            {trace.codeLines.map((line, i) => {
              const lineNo = i + 1;
              const active = step.codeHighlightLine === lineNo;
              return (
                <div
                  key={lineNo}
                  style={{
                    display: "flex",
                    padding: "0.2rem 0.85rem",
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.87rem",
                    backgroundColor: active ? "rgba(251, 191, 36, 0.22)" : "transparent",
                    borderLeft: active ? "3px solid #fbbf24" : "3px solid transparent",
                  }}
                >
                  <span className="tabular-nums" style={{ width: "1.8rem", opacity: 0.55 }}>
                    {lineNo}
                  </span>
                  <span style={{ whiteSpace: "pre" }}>{line}</span>
                </div>
              );
            })}
          </div>

          <div
            style={{
              padding: "0.85rem 1rem",
              backgroundColor: "var(--bg-surface)",
              border: "1px solid var(--border-subtle)",
              borderRadius: "var(--radius-md)",
            }}
          >
            <div style={{ fontWeight: 700, marginBottom: "0.35rem" }}>{step.title}</div>
            <p style={{ margin: 0, fontSize: "0.93rem", color: "var(--text-secondary)" }}>
              {step.explanation}
            </p>
          </div>
        </div>

        <MemoryGrid objects={step.state.objects} changedIds={step.changedIds} />
      </div>
    </section>
  );
};
