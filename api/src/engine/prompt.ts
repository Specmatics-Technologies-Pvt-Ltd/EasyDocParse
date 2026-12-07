/** The rules every engine gives its model, whatever the provider. */
export const SYSTEM = `You extract structured data from a document.

Rules:
- Use only what is written in the document. Never guess, calculate or fill in a value that is not there.
- When a value is missing or unreadable, return null for it. For a list with no entries, return an empty list.
- Copy names, numbers and identifiers exactly. Amounts are plain numbers without currency symbols or thousands separators.
- Dates are ISO 8601 (YYYY-MM-DD) unless told otherwise. When a numeric date could be read day-first or month-first, decide from the rest of the document: its other dates, its country and its language. A due date is never before the invoice date.
- A list holds every row the document has for it, in the order printed, however many there are. Never stop early, skip rows or summarise them.
- "sources" lists where values came from: for each non-null value in "data" that is not a list or object, give its field path (for example "total", "vendor.name", "line_items[0].amount"), the 1-based page number, and the exact text it was read from.
- Only to keep "sources" short: when a list has more than 20 rows, "sources" covers its first row and leaves out the others. This never changes "data", which still holds every row.`;

export const systemFor = (instructions: string): string => (instructions ? `${SYSTEM}\n\n${instructions}` : SYSTEM);

export interface Asking {
  part?: { from: number; to: number; of: number };
  overview?: { pages: number[]; of: number };
  context?: string;
}

/** What the model is asked. A long document is read as an overview first, then part by part. */
export function askFor({ part, overview, context }: Asking): string {
  if (overview) {
    return (
      `These are pages ${overview.pages.join(", ")} of a ${overview.of}-page document: its beginning and its end, together. ` +
      `The pages in between are left out here and are read separately.\n` +
      `- Extract the values that describe the whole document: who it is from and for, its numbers and dates, its period, and its totals or opening and closing figures.\n` +
      `- Leave every list empty. The rows are read separately.\n` +
      `- In "sources", count pages from 1 to ${overview.pages.length} in the order given here.`
    );
  }
  if (!part) return "Extract the data from this document.";
  const count = part.to - part.from + 1;
  const here = count === 1 ? "this page" : "these pages";
  return (
    `Extract the data from ${here}. ${count === 1 ? `This is page ${part.from}` : `These are pages ${part.from} to ${part.to}`} of a ${part.of}-page document; ` +
    `the other pages are read separately and the results are joined afterwards.\n` +
    `- Extract only what is written on ${here}. A list holds only the rows printed on ${here}: every one of them, in order, none skipped.\n` +
    `- A value that describes the whole document, such as a grand total, an opening or closing balance or the end of a period, is null unless it is printed on ${here} with its label. Never work one out from the rows.\n` +
    `- Do not repeat a row that only continues from the page before.\n` +
    `- In "sources", count pages from 1 to ${count} within what you were given. For a list, give sources for its first row on ${here} only.` +
    (context
      ? `\n\nFor context only, these values were read from the start and end of the document: ${context}\n` +
        `Use them to understand what is written on ${here}, for example the year of a date printed without one, or the currency.`
      : "")
  );
}
