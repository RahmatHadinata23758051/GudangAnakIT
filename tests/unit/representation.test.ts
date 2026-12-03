import { describe, expect, it } from "vitest";
import {
  bitsToByte,
  byteToBits,
  describeAscii,
  formatHexBytes,
  fromSignedInt8,
  inspectByte,
  int32ToBytes,
  toSignedInt8,
  twosComplementSteps8Bit,
  uint32ToBytes,
} from "@/lib/representation";

describe("representation utilities", () => {
  it("converts between byte and 8 bits (MSB to LSB)", () => {
    expect(byteToBits(10)).toEqual([0, 0, 0, 0, 1, 0, 1, 0]);
    expect(byteToBits(255)).toEqual([1, 1, 1, 1, 1, 1, 1, 1]);
    expect(bitsToByte([0, 1, 0, 0, 0, 0, 0, 1])).toBe(65);
  });

  it("handles 8-bit two's complement signed/unsigned conversions", () => {
    expect(toSignedInt8(0)).toBe(0);
    expect(toSignedInt8(127)).toBe(127);
    expect(toSignedInt8(128)).toBe(-128);
    expect(toSignedInt8(255)).toBe(-1);
    expect(fromSignedInt8(-1)).toBe(255);
    expect(fromSignedInt8(-128)).toBe(128);
    expect(fromSignedInt8(42)).toBe(42);
  });

  it("computes step-by-step two's complement for negative values", () => {
    const res = twosComplementSteps8Bit(-5);
    expect(res.clamped).toBe(-5);
    expect(res.magnitudeBits).toEqual([0, 0, 0, 0, 0, 1, 0, 1]);
    expect(res.invertedBits).toEqual([1, 1, 1, 1, 1, 0, 1, 0]);
    expect(res.finalBits).toEqual([1, 1, 1, 1, 1, 0, 1, 1]);
    expect(res.hex).toBe("FB");
  });

  it("describes ASCII printable and control characters accurately", () => {
    expect(describeAscii(65)).toEqual({ label: "'A'", printable: true });
    expect(describeAscii(10)).toEqual({ label: "LF (\\n)", printable: false });
    expect(describeAscii(0)).toEqual({ label: "NUL", printable: false });
    expect(inspectByte(65).hex).toBe("41");
  });

  it("formats little-endian and big-endian 32-bit integers", () => {
    expect(formatHexBytes(uint32ToBytes(0x12345678, "little"))).toEqual([
      "78",
      "56",
      "34",
      "12",
    ]);
    expect(formatHexBytes(uint32ToBytes(0x12345678, "big"))).toEqual([
      "12",
      "34",
      "56",
      "78",
    ]);
    expect(formatHexBytes(int32ToBytes(10, "little"))).toEqual([
      "0A",
      "00",
      "00",
      "00",
    ]);
    expect(formatHexBytes(int32ToBytes(25, "little"))).toEqual([
      "19",
      "00",
      "00",
      "00",
    ]);
  });
});
