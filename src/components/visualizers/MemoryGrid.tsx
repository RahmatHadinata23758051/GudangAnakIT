import React from "react";
import type { MemoryObject } from "@/lib/stepper";

export interface MemoryGridProps {
  objects: MemoryObject[];
  changedIds?: string[];
  emptyMessage?: string;
}

export const MemoryGrid: React.FC<MemoryGridProps> = ({
  objects,
  changedIds = [],
  emptyMessage = "Belum ada objek variabel yang dialokasikan di memori pada langkah ini.",
}) => {
  if (objects.length === 0) {
    return (
      <div
        style={{
          padding: "1.2rem",
          border: "1px dashed var(--border-strong)",
          borderRadius: "var(--radius-md)",
          color: "var(--text-muted)",
          fontSize: "0.9rem",
          textAlign: "center",
        }}
      >
        {emptyMessage}
      </div>
    );
  }

  // Compute SVG pointer relationships between visible objects
  const indexById = new Map(objects.map((o, idx) => [o.id, idx]));
  const pointerLinks = objects
    .map((obj, fromIdx) => {
      if (!obj.pointsToId) return null;
      const toIdx = indexById.get(obj.pointsToId);
      if (toIdx === undefined) return null;
      return { fromIdx, toIdx, fromName: obj.name, toName: objects[toIdx].name };
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
      {objects.map((obj) => {
        const isChanged = changedIds.includes(obj.id);
        const isFreedOrDangling =
          obj.status === "freed" || obj.status === "dangling" || obj.status === "leaked";
        const isNull = obj.status === "null";
        const isPointer = Boolean(obj.pointsToId || obj.pointsToAddress || isNull);

        return (
          <div
            key={obj.id}
            data-memory-obj={obj.id}
            style={{
              padding: "0.85rem 0.95rem",
              borderRadius: "var(--radius-md)",
              border: `1.5px solid ${
                isChanged
                  ? "var(--semantic-changed)"
                  : isFreedOrDangling
                    ? "var(--semantic-danger)"
                    : isPointer
                      ? "var(--semantic-pointer)"
                      : "var(--border-subtle)"
              }`,
              backgroundColor: isChanged
                ? "var(--semantic-changed-bg)"
                : isFreedOrDangling
                  ? "var(--semantic-danger-bg)"
                  : "var(--bg-surface)",
              transition: "background-color 0.15s ease, border-color 0.15s ease",
            }}
          >
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "0.5rem",
                marginBottom: "0.55rem",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                <span className="mono" style={{ fontWeight: 700, fontSize: "0.94rem" }}>
                  {obj.name}
                </span>
                <span
                  className="mono"
                  style={{
                    fontSize: "0.76rem",
                    padding: "0.1rem 0.42rem",
                    borderRadius: "3px",
                    backgroundColor: "var(--bg-subtle)",
                    border: "1px solid var(--border-subtle)",
                  }}
                >
                  {obj.typeLabel} ({obj.sizeBytes} byte)
                </span>
                <span
                  className="mono"
                  style={{
                    fontSize: "0.72rem",
                    textTransform: "uppercase",
                    color: "var(--text-muted)",
                  }}
                >
                  [{obj.region}]
                </span>
                {isChanged && (
                  <span
                    style={{
                      fontSize: "0.72rem",
                      fontWeight: 700,
                      color: "var(--semantic-changed)",
                      textTransform: "uppercase",
                    }}
                  >
                    Berubah
                  </span>
                )}
              </div>

              <div className="mono tabular-nums" style={{ fontSize: "0.82rem", color: "var(--text-secondary)" }}>
                Alamat: <strong>{obj.address}</strong>
              </div>
            </div>

            {/* Byte cells */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.3rem", marginBottom: "0.5rem" }}>
              {obj.bytesHex.map((hexByte, byteOffset) => {
                const byteAddr = `0x${(obj.addressNum + byteOffset).toString(16)}`;
                return (
                  <div
                    key={byteOffset}
                    style={{
                      minWidth: "56px",
                      padding: "0.28rem 0.4rem",
                      borderRadius: "4px",
                      border: "1px solid var(--border-strong)",
                      backgroundColor: "var(--bg-canvas)",
                      textAlign: "center",
                    }}
                  >
                    <div className="mono tabular-nums" style={{ fontSize: "0.66rem", color: "var(--text-muted)" }}>
                      {byteAddr}
                    </div>
                    <div className="mono tabular-nums" style={{ fontSize: "0.9rem", fontWeight: 700 }}>
                      {hexByte}
                    </div>
                  </div>
                );
              })}
            </div>

            <div style={{ fontSize: "0.88rem", color: "var(--text-secondary)" }}>
              <strong>Nilai terinterpretasi:</strong>{" "}
              <span className="mono">{obj.interpretedValue}</span>
              {obj.pointsToAddress && (
                <span
                  className="mono"
                  style={{
                    marginLeft: "0.65rem",
                    color: "var(--semantic-pointer)",
                    fontWeight: 700,
                  }}
                >
                  -&gt; menunjuk ke {obj.pointsToAddress}
                </span>
              )}
            </div>
          </div>
        );
      })}

      {pointerLinks.length > 0 && (
        <div
          style={{
            padding: "0.7rem 0.9rem",
            backgroundColor: "var(--semantic-pointer-bg)",
            border: "1px solid var(--semantic-pointer)",
            borderRadius: "var(--radius-sm)",
          }}
        >
          <div style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--semantic-pointer)", marginBottom: "0.35rem" }}>
            Diagram Relasi Pointer (SVG)
          </div>
          <svg
            viewBox={`0 0 560 ${Math.max(70, objects.length * 46)}`}
            width="100%"
            style={{ maxWidth: "560px", display: "block" }}
            role="img"
            aria-label="Diagram relasi alamat antara variabel pointer dan target memori"
          >
            <defs>
              <marker
                id="ptr-arrowhead"
                markerWidth="8"
                markerHeight="6"
                refX="7"
                refY="3"
                orient="auto"
              >
                <polygon points="0 0, 8 3, 0 6" fill="var(--semantic-pointer)" />
              </marker>
            </defs>
            {objects.map((o, idx) => {
              const y = 24 + idx * 42;
              return (
                <g key={o.id}>
                  <rect
                    x="14"
                    y={y - 14}
                    width="240"
                    height="28"
                    rx="4"
                    fill="var(--bg-surface)"
                    stroke={
                      changedIds.includes(o.id)
                        ? "var(--semantic-changed)"
                        : "var(--border-strong)"
                    }
                    strokeWidth="1.5"
                  />
                  <text
                    x="24"
                    y={y + 4}
                    fontSize="12"
                    fontFamily="var(--font-mono)"
                    fill="var(--text-primary)"
                  >
                    {o.name} ({o.address}) = {o.interpretedValue}
                  </text>
                </g>
              );
            })}
            {pointerLinks.map((link, i) => {
              const y1 = 24 + link.fromIdx * 42;
              const y2 = 24 + link.toIdx * 42;
              const curveX = 330 + i * 24;
              return (
                <path
                  key={`${link.fromName}-${link.toName}`}
                  d={`M 256 ${y1} C ${curveX} ${y1}, ${curveX} ${y2}, 260 ${y2}`}
                  fill="none"
                  stroke="var(--semantic-pointer)"
                  strokeWidth="2.2"
                  markerEnd="url(#ptr-arrowhead)"
                />
              );
            })}
          </svg>
        </div>
      )}
    </div>
  );
};
