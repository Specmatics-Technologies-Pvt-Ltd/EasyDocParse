import { PDFDict, PDFDocument, PDFName } from "pdf-lib";

/**
 * True when any page of the PDF has no text of its own, as in a scan or a photo saved as a PDF.
 * Such pages can only be read by looking at them, which some models do much better than others.
 */
export async function hasPagesWithoutText(file: Buffer): Promise<boolean> {
  const pdf = await PDFDocument.load(file, { updateMetadata: false });
  return pdf.getPages().some((page) => {
    const fonts = page.node.Resources()?.lookup(PDFName.of("Font"));
    return !(fonts instanceof PDFDict) || fonts.keys().length === 0;
  });
}

/** Some consecutive pages of a document, as a file of their own. Page numbers count from 1. */
export interface Part {
  file: Buffer;
  from: number;
  to: number;
}

/** Cuts a PDF into files of at most `size` pages each. `firstPage` is the number of the PDF's own first page. */
export async function splitPdf(file: Buffer, size: number, firstPage = 1): Promise<Part[]> {
  const source = await PDFDocument.load(file, { updateMetadata: false });
  const total = source.getPageCount();
  const parts: Part[] = [];
  for (let start = 0; start < total; start += size) {
    const end = Math.min(start + size, total);
    const piece = await PDFDocument.create();
    const indexes = Array.from({ length: end - start }, (_, i) => start + i);
    for (const page of await piece.copyPages(source, indexes)) piece.addPage(page);
    parts.push({ file: Buffer.from(await piece.save()), from: firstPage + start, to: firstPage + end - 1 });
  }
  return parts;
}

export interface Source {
  field: string;
  page: number;
  text: string;
}

export interface PartOutput {
  /** The number, in the whole document, of the first page this output was read from. */
  from: number;
  data: unknown;
  sources: Source[];
}

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

/** What a part's output says about the document as a whole: its single values, without lists or blanks. */
export function singleValues(data: unknown): unknown {
  if (Array.isArray(data) || data === null || data === undefined) return undefined;
  if (!isObject(data)) return data;
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(data)) {
    const kept = singleValues(value);
    if (kept !== undefined && !(isObject(kept) && Object.keys(kept).length === 0)) out[key] = kept;
  }
  return out;
}

/**
 * Joins `next` onto `into`. Lists are appended, objects are merged field by field, and for a single
 * value the first one found wins. `offsets` receives, for each list that grew, how many rows it had before.
 */
function join(into: unknown, next: unknown, path: string, offsets: Map<string, number>): unknown {
  if (Array.isArray(into) && Array.isArray(next)) {
    if (next.length > 0) offsets.set(path, into.length);
    return into.concat(next);
  }
  if (isObject(into) && isObject(next)) {
    const out: Record<string, unknown> = { ...into };
    for (const [key, value] of Object.entries(next)) {
      out[key] = key in into ? join(into[key], value, path ? `${path}.${key}` : key, offsets) : value;
    }
    return out;
  }
  return into ?? next;
}

/**
 * Puts the outputs of a document's parts back together, in page order. Page numbers and list
 * positions in the sources are moved to where they sit in the whole document.
 */
export function mergeParts(parts: PartOutput[]): { data: unknown; sources: Source[] } {
  const ordered = [...parts].sort((a, b) => a.from - b.from);
  let data: unknown = undefined;
  const sources: Source[] = [];
  const seen = new Set<string>();

  for (const part of ordered) {
    const offsets = new Map<string, number>();
    data = data === undefined ? part.data : join(data, part.data, "", offsets);
    // Longest list path first, so "a.rows" is matched before "a".
    const lists = [...offsets.entries()].sort((a, b) => b[0].length - a[0].length);
    for (const source of part.sources) {
      let field = source.field;
      for (const [path, offset] of lists) {
        if (field.startsWith(`${path}[`)) {
          const close = field.indexOf("]", path.length);
          const position = Number(field.slice(path.length + 1, close));
          if (close > 0 && Number.isInteger(position)) field = `${path}[${position + offset}]${field.slice(close + 1)}`;
          break;
        }
      }
      if (seen.has(field)) continue; // the first page a value was found on is the one reported
      seen.add(field);
      sources.push({ field, page: source.page + part.from - 1, text: source.text });
    }
  }
  return { data, sources };
}

/** The given pages (numbered from 1) of a PDF, as a file of their own. */
export async function pickPages(file: Buffer, pages: number[]): Promise<Buffer> {
  const source = await PDFDocument.load(file, { updateMetadata: false });
  const piece = await PDFDocument.create();
  for (const page of await piece.copyPages(source, pages.map((n) => n - 1))) piece.addPage(page);
  return Buffer.from(await piece.save());
}

/**
 * Lays the overview of a document (read from its first and last pages together) over what its
 * parts found. The overview decides every single value it has; the parts supply all the lists,
 * and any single value the overview did not find.
 */
export function withOverview(
  overview: { data: unknown; sources: Source[]; pages: number[] },
  parts: { data: unknown; sources: Source[] },
): { data: unknown; sources: Source[] } {
  const decided = new Set<string>();
  const lay = (top: unknown, under: unknown, path: string): unknown => {
    if (Array.isArray(under) || Array.isArray(top)) return under ?? [];
    if (isObject(top) && isObject(under)) {
      return Object.fromEntries(Object.keys(under).map((key) => [key, lay(top[key], under[key], path ? `${path}.${key}` : key)]));
    }
    if (top !== null && top !== undefined && !isObject(top)) {
      decided.add(path);
      return top;
    }
    return under ?? null;
  };
  const data = lay(overview.data, parts.data, "");
  const sources = parts.sources.filter((source) => !decided.has(source.field));
  for (const source of overview.sources) {
    if (decided.has(source.field)) sources.push({ ...source, page: overview.pages[source.page - 1] ?? source.page });
  }
  return { data, sources };
}

/** Runs at most `limit` tasks at once. Shared by every extraction, so one long document cannot take all the capacity. */
export class Limiter {
  private running = 0;
  private waiting: Array<() => void> = [];

  constructor(private limit: number) {}

  async run<T>(task: () => Promise<T>): Promise<T> {
    // A finishing task hands its place straight to the next one waiting, so the count never passes the limit.
    if (this.running >= this.limit) await new Promise<void>((resolve) => this.waiting.push(resolve));
    else this.running++;
    try {
      return await task();
    } finally {
      const next = this.waiting.shift();
      if (next) next();
      else this.running--;
    }
  }
}
