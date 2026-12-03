/**
 * Pure functions for binary, hexadecimal, decimal, ASCII, two's complement,
 * and endianness representations used across Chapter 0 and C chapters.
 */

export interface ByteBreakdown {
  value: number; // 0..255
  bits: number[]; // MSB -> LSB, length 8
  hex: string; // e.g. "0A"
  octal: string; // e.g. "012"
  signedInt8: number; // -128..127 (two's complement)
  ascii: string; // printable character or control label
  isPrintableAscii: boolean;
}

const ASCII_CONTROL_NAMES: Record<number, string> = {
  0: "NUL",
  7: "BEL",
  8: "BS",
  9: "TAB (\\t)",
  10: "LF (\\n)",
  13: "CR (\\r)",
  27: "ESC",
  32: "SPACE",
  127: "DEL",
};

export function clampByte(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return ((Math.trunc(value) % 256) + 256) % 256;
}

export function byteToBits(value: number): number[] {
  const b = clampByte(value);
  const bits: number[] = [];
  for (let shift = 7; shift >= 0; shift--) {
    bits.push((b >> shift) & 1);
  }
  return bits;
}

export function bitsToByte(bits: readonly number[]): number {
  let acc = 0;
  for (let i = 0; i < 8; i++) {
    const bit = bits[i] ? 1 : 0;
    acc = (acc << 1) | bit;
  }
  return acc;
}

export function toSignedInt8(unsignedByte: number): number {
  const b = clampByte(unsignedByte);
  return b >= 128 ? b - 256 : b;
}

export function fromSignedInt8(signedValue: number): number {
  const clamped = Math.max(-128, Math.min(127, Math.trunc(signedValue)));
  return clamped < 0 ? 256 + clamped : clamped;
}

export function describeAscii(byteValue: number): {
  label: string;
  printable: boolean;
} {
  const b = clampByte(byteValue);
  if (b in ASCII_CONTROL_NAMES) {
    return { label: ASCII_CONTROL_NAMES[b], printable: b === 32 };
  }
  if (b >= 33 && b <= 126) {
    return { label: `'${String.fromCharCode(b)}'`, printable: true };
  }
  if (b < 32) {
    return { label: `CTRL (0x${b.toString(16).toUpperCase().padStart(2, "0")})`, printable: false };
  }
  return { label: "Non-ASCII (>127)", printable: false };
}

export function inspectByte(value: number): ByteBreakdown {
  const b = clampByte(value);
  const asciiInfo = describeAscii(b);
  return {
    value: b,
    bits: byteToBits(b),
    hex: b.toString(16).toUpperCase().padStart(2, "0"),
    octal: b.toString(8).padStart(3, "0"),
    signedInt8: toSignedInt8(b),
    ascii: asciiInfo.label,
    isPrintableAscii: asciiInfo.printable,
  };
}

export type Endianness = "little" | "big";

export function uint32ToBytes(
  value: number,
  endianness: Endianness = "little"
): number[] {
  const u = value >>> 0;
  const big = [
    (u >>> 24) & 0xff,
    (u >>> 16) & 0xff,
    (u >>> 8) & 0xff,
    u & 0xff,
  ];
  return endianness === "little" ? [...big].reverse() : big;
}

export function int32ToBytes(
  value: number,
  endianness: Endianness = "little"
): number[] {
  return uint32ToBytes(value | 0, endianness);
}

export function uint64ToBytes(
  value: bigint,
  endianness: Endianness = "little"
): number[] {
  const mask = 0xffn;
  const big: number[] = [];
  for (let shift = 56n; shift >= 0n; shift -= 8n) {
    big.push(Number((value >> shift) & mask));
  }
  return endianness === "little" ? [...big].reverse() : big;
}

export function formatHexBytes(bytes: readonly number[]): string[] {
  return bytes.map((b) => clampByte(b).toString(16).toUpperCase().padStart(2, "0"));
}

export function twosComplementSteps8Bit(signedValue: number): {
  valid: boolean;
  clamped: number;
  magnitudeBits: number[];
  invertedBits: number[];
  finalBits: number[];
  hex: string;
} {
  const valid = signedValue >= -128 && signedValue <= 127;
  const clamped = Math.max(-128, Math.min(127, Math.trunc(signedValue)));
  if (clamped >= 0) {
    const bits = byteToBits(clamped);
    return {
      valid,
      clamped,
      magnitudeBits: bits,
      invertedBits: bits,
      finalBits: bits,
      hex: clamped.toString(16).toUpperCase().padStart(2, "0"),
    };
  }
  const absVal = Math.abs(clamped);
  const magBits = byteToBits(absVal);
  const invBits = magBits.map((b) => (b === 1 ? 0 : 1));
  const finalByte = fromSignedInt8(clamped);
  return {
    valid,
    clamped,
    magnitudeBits: magBits,
    invertedBits: invBits,
    finalBits: byteToBits(finalByte),
    hex: finalByte.toString(16).toUpperCase().padStart(2, "0"),
  };
}
