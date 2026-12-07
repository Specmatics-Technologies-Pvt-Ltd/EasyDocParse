import type { JsonSchema } from "../schema";

export interface Warning {
  /** Stable machine-readable code, e.g. "totals_mismatch". */
  code: string;
  message: string;
  /** Field paths the warning is about. */
  fields: string[];
}

export interface Preset {
  name: string;
  version: number;
  schema: JsonSchema;
  /** Document-type knowledge given to the engine: how to read this kind of document. */
  instructions: string;
  /** Consistency checks on the extracted data. A failed check flags doubt; it never alters data. */
  check?: (data: any) => Warning[];
}

const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

/** Sum of a numeric field across rows, or null when any row is missing it. */
export function sumField(rows: unknown, field: string): number | null {
  if (!Array.isArray(rows) || rows.length === 0) return null;
  let total = 0;
  for (const row of rows) {
    const value = (row as Record<string, unknown> | null)?.[field];
    if (!isNum(value)) return null;
    total += value;
  }
  return total;
}

/** True when two amounts differ by more than rounding (2 cents, or 0.1% on large amounts). */
export function differs(a: number | null | undefined, b: number | null | undefined): boolean {
  if (!isNum(a) || !isNum(b)) return false;
  return Math.abs(a - b) > Math.max(0.02, Math.abs(b) * 0.001);
}

export const num = (v: unknown): number => (isNum(v) ? v : 0);
