import React, { useState } from "react";
import { DEFAULT_LINUX_X64_ASSUMPTIONS, nextStepIndex, prevStepIndex } from "@/lib/stepper";
import { StepControllerBar } from "./StepControllerBar";

interface HeapBlock {
  id: string;
  offset: number;
  size: number;
  status: "free" | "allocated" | "leaked" | "freed-dangling";
  label: string;
  contents: string;
}

interface HeapScenarioStep {
  title: string;
  explanation: string;
  code: string;
  pointerText: string;
  blocks: HeapBlock[];
}

const SCENARIOS: Record<
  "lifecycle" | "leak" | "uaf-double-free",
  { label: string; steps: HeapScenarioStep[] }
> = {
  lifecycle: {
    label: "malloc -> calloc -> realloc -> free",
    steps: [
      {
        title: "1. malloc(16): Alokasi blok 16 byte tanpa inisialisasi",
        explanation:
          "malloc(16) mencari celah kosong di heap dan mengembalikan alamat awal (0x55550000). Isi memorinya belum dibersihkan (indeterminate / sisa data lama).",
        code: "int *a = malloc(4 * sizeof(int));",
        pointerText: "a = 0x55550000",
        blocks: [
          { id: "b1", offset: 0, size: 16, status: "allocated", label: "Blok A (16B)", contents: "?? ?? ?? ?? ... (uninitialized)" },
          { id: "b2", offset: 16, size: 48, status: "free", label: "Kosong (48B)", contents: "tersedia" },
        ],
      },
      {
        title: "2. calloc(4, sizeof(int)): Alokasi 16 byte bernilai nol semua",
        explanation:
          "Berbeda dari malloc, calloc memastikan seluruh byte di blok hasil alokasi diisi 0x00.",
        code: "int *b = calloc(4, sizeof(int));",
        pointerText: "a = 0x55550000 | b = 0x55550010",
        blocks: [
          { id: "b1", offset: 0, size: 16, status: "allocated", label: "Blok A (16B)", contents: "diisi oleh program" },
          { id: "b2", offset: 16, size: 16, status: "allocated", label: "Blok B (16B)", contents: "00 00 00 00 ... (zeroed)" },
          { id: "b3", offset: 32, size: 32, status: "free", label: "Kosong (32B)", contents: "tersedia" },
        ],
      },
      {
        title: "3. realloc(b, 32): Memperbesar blok B (bisa pindah alamat!)",
        explanation:
          "Karena setelah Blok B ada 32B kosong, allocator bisa memperluasnya di tempat atau memindahkannya ke ruang baru yang cukup lalu menyalin isinya. Selalu tampung hasil realloc di pointer sementara!",
        code: "int *tmp = realloc(b, 8 * sizeof(int));",
        pointerText: "a = 0x55550000 | b = 0x55550010 (32B)",
        blocks: [
          { id: "b1", offset: 0, size: 16, status: "allocated", label: "Blok A (16B)", contents: "aktif" },
          { id: "b2", offset: 16, size: 32, status: "allocated", label: "Blok B (32B, resized)", contents: "data lama disalin + ruang baru" },
          { id: "b3", offset: 48, size: 16, status: "free", label: "Kosong (16B)", contents: "tersedia" },
        ],
      },
      {
        title: "4. free(a); free(b); — Membebaskan seluruh blok + Fragmentasi",
        explanation:
          "Jika hanya Blok A yang dibebaskan sementara Blok B masih terpakai, muncul celah kosong terpisah (fragmentasi). Setelah kedua blok dibebaskan, allocator dapat menggabungkannya kembali (coalescing).",
        code: "free(a); a = NULL; free(b); b = NULL;",
        pointerText: "a = NULL | b = NULL",
        blocks: [
          { id: "b1", offset: 0, size: 64, status: "free", label: "Kosong Tergabung (64B)", contents: "siap dipakai lagi" },
        ],
      },
    ],
  },
  leak: {
    label: "Memory Leak & Fragmentasi",
    steps: [
      {
        title: "1. Mengalokasikan Blok A dan Blok B",
        explanation: "Program memegang pointer p ke Blok A dan q ke Blok B.",
        code: "char *p = malloc(16); char *q = malloc(16);",
        pointerText: "p -> Blok A | q -> Blok B",
        blocks: [
          { id: "b1", offset: 0, size: 16, status: "allocated", label: "Blok A (16B)", contents: "dipegang p" },
          { id: "b2", offset: 16, size: 16, status: "allocated", label: "Blok B (16B)", contents: "dipegang q" },
          { id: "b3", offset: 32, size: 32, status: "free", label: "Kosong (32B)", contents: "tersedia" },
        ],
      },
      {
        title: "2. p ditimpa alamat baru tanpa free(p) -> MEMORY LEAK!",
        explanation:
          "Pointer p kini menunjuk ke Blok C (0x55550020). Tidak ada lagi variabel yang menyimpan alamat Blok A! Blok A tidak pernah bisa di-free sampai proses berakhir (memory leak), dan celah di antara blok menyebabkan fragmentasi.",
        code: "p = malloc(16); // Alamat Blok A hilang!",
        pointerText: "p -> Blok C | q -> Blok B | (Blok A yatim piatu!)",
        blocks: [
          { id: "b1", offset: 0, size: 16, status: "leaked", label: "Blok A (LEAKED 16B)", contents: "tak ada pointer ke sini!" },
          { id: "b2", offset: 16, size: 16, status: "allocated", label: "Blok B (16B)", contents: "dipegang q" },
          { id: "b3", offset: 32, size: 16, status: "allocated", label: "Blok C (16B)", contents: "dipegang p" },
          { id: "b4", offset: 48, size: 16, status: "free", label: "Kosong (16B)", contents: "tersedia" },
        ],
      },
    ],
  },
  "uaf-double-free": {
    label: "Use-After-Free & Double Free",
    steps: [
      {
        title: "1. Blok dialokasikan oleh p",
        explanation: "p memegang alamat valid 0x55550000.",
        code: "int *p = malloc(sizeof(int)); *p = 77;",
        pointerText: "p = 0x55550000",
        blocks: [
          { id: "b1", offset: 0, size: 16, status: "allocated", label: "Blok (16B)", contents: "*p = 77" },
          { id: "b2", offset: 16, size: 48, status: "free", label: "Kosong (48B)", contents: "tersedia" },
        ],
      },
      {
        title: "2. free(p) tanpa p = NULL -> Use-After-Free / Double Free Risk",
        explanation:
          "Memanggil *p setelah free(p) adalah Use-After-Free (UB + celah keamanan kritis!). Memanggil free(p) kedua kalinya adalah Double Free (merusak struktur internal heap allocator dan memicu abort).",
        code: "free(p); printf(\"%d\", *p); // UB: Use-After-Free!\nfree(p); // UB: Double Free!",
        pointerText: "p = 0x55550000 (DANGLING!)",
        blocks: [
          { id: "b1", offset: 0, size: 16, status: "freed-dangling", label: "Blok (FREED — Dangling ref dari p)", contents: "metadata allocator / tak sah diakses!" },
          { id: "b2", offset: 16, size: 48, status: "free", label: "Kosong (48B)", contents: "tersedia" },
        ],
      },
    ],
  },
};

export const HeapAllocatorSim: React.FC = () => {
  const [scenarioKey, setScenarioKey] = useState<keyof typeof SCENARIOS>("lifecycle");
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  const scenario = SCENARIOS[scenarioKey];
  const step = scenario.steps[idx] ?? scenario.steps[0];

  const switchScenario = (k: keyof typeof SCENARIOS) => {
    setPlaying(false);
    setScenarioKey(k);
    setIdx(0);
  };

  return (
    <section
      className="layer-companion visualizer-wide"
      aria-label="Simulator Heap Allocator"
    >
      <div className="layer-badge layer-badge--companion">
        Simulasi Memori · Dynamic Heap Allocation (64-Byte Pool Ilustratif)
      </div>
      <h3 style={{ marginTop: "0.2rem", marginBottom: "0.55rem" }}>
        Cara Kerja Heap: malloc, calloc, realloc, free, dan Bug Memori
      </h3>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem", marginBottom: "0.85rem" }}>
        {(Object.keys(SCENARIOS) as (keyof typeof SCENARIOS)[]).map((k) => (
          <button
            key={k}
            type="button"
            className={`btn ${scenarioKey === k ? "btn--primary" : ""}`}
            onClick={() => switchScenario(k)}
          >
            {SCENARIOS[k].label}
          </button>
        ))}
      </div>

      <StepControllerBar
        currentStep={idx}
        totalSteps={scenario.steps.length}
        isPlaying={playing}
        onPrev={() => setIdx((i) => prevStepIndex(i, scenario.steps.length))}
        onNext={() => setIdx((i) => nextStepIndex(i, scenario.steps.length))}
        onReset={() => {
          setPlaying(false);
          setIdx(0);
        }}
        onTogglePlay={() => setPlaying((p) => !p)}
        assumptions={DEFAULT_LINUX_X64_ASSUMPTIONS}
      />

      <pre style={{ marginTop: 0, marginBottom: "0.8rem" }}>
        <code>{step.code}</code>
      </pre>

      <div className="mono" style={{ fontSize: "0.84rem", marginBottom: "0.75rem", color: "var(--semantic-pointer)", fontWeight: 700 }}>
        Pointer aktif: {step.pointerText}
      </div>

      {/* Visual proportional heap bar */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "0.35rem",
          marginBottom: "0.9rem",
        }}
      >
        {step.blocks.map((b) => {
          const isBad = b.status === "leaked" || b.status === "freed-dangling";
          const isAlloc = b.status === "allocated";
          return (
            <div
              key={b.id}
              style={{
                flex: `${b.size} 1 110px`,
                padding: "0.65rem 0.75rem",
                borderRadius: "var(--radius-sm)",
                border: `1.5px solid ${
                  isBad
                    ? "var(--semantic-danger)"
                    : isAlloc
                      ? "var(--accent-primary)"
                      : "var(--border-strong)"
                }`,
                backgroundColor: isBad
                  ? "var(--semantic-danger-bg)"
                  : isAlloc
                    ? "var(--accent-primary-soft)"
                    : "var(--bg-surface)",
              }}
            >
              <div className="mono" style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>
                0x{(0x55550000 + b.offset).toString(16)}
              </div>
              <div style={{ fontWeight: 700, fontSize: "0.88rem" }}>{b.label}</div>
              <div className="mono" style={{ fontSize: "0.76rem", color: "var(--text-secondary)", marginTop: "0.2rem" }}>
                {b.contents}
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ padding: "0.85rem 1rem", background: "var(--bg-surface)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-md)" }}>
        <div style={{ fontWeight: 700, marginBottom: "0.25rem" }}>{step.title}</div>
        <p style={{ margin: 0, fontSize: "0.92rem", color: "var(--text-secondary)" }}>
          {step.explanation}
        </p>
      </div>
    </section>
  );
};
