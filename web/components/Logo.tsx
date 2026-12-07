/** Wordmark with the mark: a document whose lines run out of the page and end in circuit pins, like the Specmatics chip. */
export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <svg width="30" height="30" viewBox="0 0 48 48" aria-hidden="true">
        <rect width="48" height="48" rx="11" fill="#0f62fe" />
        <path d="M12 9h12l6 6v24H12z" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M24 9v6h6" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M17 21h19M17 28h19M17 35h19" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
        <g fill="#0f62fe" stroke="#fff" strokeWidth="2.2">
          <circle cx="38.5" cy="21" r="2.4" />
          <circle cx="38.5" cy="28" r="2.4" />
          <circle cx="38.5" cy="35" r="2.4" />
        </g>
      </svg>
      <span className={`text-lg font-semibold tracking-tight ${dark ? "text-white" : "text-ink"}`}>EasyDocParse</span>
    </span>
  );
}
