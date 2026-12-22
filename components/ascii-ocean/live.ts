import type { OceanEngine } from "@/lib/ascii-sharks/engine";

/** The running ocean, for anything that wants to know where the sharks are (Home's Claudes do). */
export const live: { engine: OceanEngine | null; canvas: HTMLCanvasElement | null } = { engine: null, canvas: null };
