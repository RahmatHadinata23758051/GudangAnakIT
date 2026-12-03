/**
 * Reusable execution-step state machine and simulation data contracts.
 * All visualizers that step through CPU, Memory, Pointer, Stack, Heap,
 * or Virtual Memory states share these interfaces.
 */

export interface SimulationAssumptions {
  architecture: string;
  osAndAbi: string;
  compiler: string;
  endianness: "little-endian" | "big-endian";
  addressNote: string;
}

export const DEFAULT_LINUX_X64_ASSUMPTIONS: SimulationAssumptions = {
  architecture: "x86-64 (64-bit, LP64)",
  osAndAbi: "Linux (System V AMD64 ABI)",
  compiler: "GCC (standar C17)",
  endianness: "little-endian",
  addressNote:
    "Seluruh alamat memori pada simulasi ini adalah alamat virtual ilustratif, bukan alamat proses OS nyata.",
};

export interface MemoryObject {
  id: string;
  name: string;
  typeLabel: string;
  address: string; // e.g. "0x7ffd0010"
  addressNum: number;
  sizeBytes: number;
  bytesHex: string[]; // ordered from low address to high address
  interpretedValue: string;
  region: "stack" | "heap" | "data" | "rodata" | "text" | "register";
  pointsToId?: string;
  pointsToAddress?: string;
  status?: "active" | "uninitialized" | "freed" | "dangling" | "null" | "leaked";
}

export interface SimulationStep<TState> {
  stepIndex: number;
  title: string;
  explanation: string;
  codeHighlightLine?: number;
  changedIds: string[];
  state: TState;
}

export interface SimulationTrace<TState> {
  id: string;
  title: string;
  codeLines: string[];
  assumptions: SimulationAssumptions;
  steps: SimulationStep<TState>[];
}

export function clampStepIndex(index: number, totalSteps: number): number {
  if (totalSteps <= 0) return 0;
  if (index < 0) return 0;
  if (index >= totalSteps) return totalSteps - 1;
  return index;
}

export function nextStepIndex(current: number, totalSteps: number): number {
  return clampStepIndex(current + 1, totalSteps);
}

export function prevStepIndex(current: number, totalSteps: number): number {
  return clampStepIndex(current - 1, totalSteps);
}
