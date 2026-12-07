/** Wordmark with the mark: a document whose lines run out of the page and end in circuit pins, like the Specmatics chip. */
export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <svg width="30" height="30" viewBox="0 0 48 48" aria-hidden="true">
        <rect width="48" height="48" rx="11" fill="#000" />
        <path d="M12 9h12l6 6v24H12z" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M24 9v6h6" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M17 21h19M17 28h19M17 35h19" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
        <g fill="#000" stroke="#fff" strokeWidth="2.2">
          <circle cx="38.5" cy="21" r="2.4" />
          <circle cx="38.5" cy="28" r="2.4" />
          <circle cx="38.5" cy="35" r="2.4" />
        </g>
      </svg>
      <span className={`text-lg font-semibold tracking-tight ${dark ? "text-white" : "text-ink"}`}>EasyDocParse</span>
    </span>
  );
}

/** The GitHub mark, for links to the source code. */
export function GitHubMark({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
    </svg>
  );
}
