import React, { useState } from "react";

interface PageEntry {
  vpn: string;
  pfn: string | null;
  present: boolean;
  permissions: string;
  note: string;
}

const PAGE_TABLE: PageEntry[] = [
  { vpn: "0x00401", pfn: "0x01A20", present: true, permissions: "R-X (Baca & Eksekusi)", note: "Segmen Kode (.text) — terlindungi Read-Only dari penimpaan." },
  { vpn: "0x00602", pfn: "0x03F10", present: true, permissions: "RW- (Baca & Tulis)", note: "Segmen Data / Heap — diizinkan untuk dibaca & ditulis." },
  { vpn: "0x7ffd0", pfn: null, present: false, permissions: "RW- (Belum dipetakan ke RAM)", note: "Page Fault! Kernel mengalokasikan frame RAM fisik baru lalu mengulang instruksi." },
  { vpn: "0x00000", pfn: null, present: false, permissions: "--- (Unmapped / Guard Page)", note: "Alamat NULL! Tidak ada pemetaan -> MMU memicu exception -> OS mengirim SIGSEGV (Segmentation Fault)." },
];

export const VirtualMemoryMMUSim: React.FC = () => {
  const [selectedIdx, setSelectedIdx] = useState(1);
  const [offsetHex, setOffsetHex] = useState("2A4");
  const entry = PAGE_TABLE[selectedIdx];
  const cleanOffset = offsetHex.padStart(3, "0").toUpperCase();
  const virtualAddr = `${entry.vpn}${cleanOffset}`;
  const physicalAddr = entry.present && entry.pfn ? `${entry.pfn}${cleanOffset}` : "TIDAK ADA DI RAM";

  return (
    <section
      className="layer-companion visualizer-wide"
      aria-label="Simulator Virtual Memory, MMU, dan Page Table"
    >
      <div className="layer-badge layer-badge--companion">
        Simulasi Sistem &amp; Hardware · Virtual Memory, MMU, &amp; Page Table
      </div>
      <h3 style={{ marginTop: "0.2rem", marginBottom: "0.45rem" }}>
        Mengapa Alamat Pointer seperti <code>0x7ff...</code> Bukan Alamat RAM Fisik Langsung
      </h3>
      <p style={{ marginTop: 0, fontSize: "0.94rem", color: "var(--text-secondary)" }}>
        Setiap proses mendapat ruang alamat virtual terpisah. Perangkat keras{" "}
        <strong>MMU (Memory Management Unit)</strong> dibantu cache cepat <strong>TLB</strong>{" "}
        menerjemahkan <em>Virtual Page Number (VPN)</em> menjadi <em>Physical Frame Number (PFN)</em>{" "}
        di RAM fisik sambil mempertahankan <em>Page Offset</em> (3 digit hex terakhir untuk ukuran page 4 KiB).
      </p>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem", marginBottom: "0.9rem" }}>
        {PAGE_TABLE.map((p, i) => (
          <button
            key={p.vpn}
            type="button"
            className={`btn ${selectedIdx === i ? "btn--primary" : ""}`}
            onClick={() => setSelectedIdx(i)}
          >
            VPN {p.vpn} ({p.present ? "Mapped" : p.pfn === null && p.vpn === "0x00000" ? "NULL/SIGSEGV" : "Page Fault"})
          </button>
        ))}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "1rem" }}>
        <label htmlFor="vm-offset" style={{ fontSize: "0.88rem", fontWeight: 600 }}>
          Page Offset (12-bit, 0x000–0xFFF): 0x
        </label>
        <input
          id="vm-offset"
          type="text"
          maxLength={3}
          value={offsetHex}
          onChange={(e) => setOffsetHex(e.target.value.replace(/[^0-9a-fA-F]/g, "") || "0")}
          className="mono"
          style={{
            width: "76px",
            padding: "0.3rem 0.5rem",
            borderRadius: "var(--radius-sm)",
            border: "1px solid var(--border-strong)",
            backgroundColor: "var(--bg-surface)",
            color: "var(--text-primary)",
          }}
        />
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
          gap: "0.75rem",
          marginBottom: "0.9rem",
        }}
      >
        <div style={{ padding: "0.75rem", background: "var(--bg-surface)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-sm)" }}>
          <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Virtual Address (di Program C)</div>
          <div className="mono" style={{ fontSize: "1.05rem", fontWeight: 800 }}>{virtualAddr}</div>
          <div className="mono" style={{ fontSize: "0.76rem", color: "var(--text-secondary)" }}>
            VPN={entry.vpn} | Offset={cleanOffset}
          </div>
        </div>
        <div style={{ padding: "0.75rem", background: "var(--bg-surface)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-sm)" }}>
          <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Proteksi Page Table / TLB</div>
          <div className="mono" style={{ fontSize: "0.92rem", fontWeight: 700 }}>{entry.permissions}</div>
          <div className="mono" style={{ fontSize: "0.76rem", color: "var(--text-secondary)" }}>
            Present bit: {entry.present ? "1 (di RAM)" : "0"}
          </div>
        </div>
        <div
          style={{
            padding: "0.75rem",
            background: entry.present ? "var(--semantic-ok-bg)" : "var(--semantic-danger-bg)",
            border: `1px solid ${entry.present ? "var(--semantic-ok)" : "var(--semantic-danger)"}`,
            borderRadius: "var(--radius-sm)",
          }}
        >
          <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Physical Address (RAM Fisik)</div>
          <div className="mono" style={{ fontSize: "1.05rem", fontWeight: 800 }}>{physicalAddr}</div>
        </div>
      </div>

      <div style={{ padding: "0.85rem 1rem", background: "var(--bg-surface)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-md)" }}>
        <strong>Hasil Terjemahan MMU:</strong> {entry.note}
      </div>
    </section>
  );
};
