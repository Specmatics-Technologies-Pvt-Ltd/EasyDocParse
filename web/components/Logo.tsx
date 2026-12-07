/** Wordmark with a small document-to-data mark. */
export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true">
        <rect width="30" height="30" rx="7" fill="#0f62fe" />
        <path d="M9 7h8l4 4v12H9z" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M12 14h6M12 17h6M12 20h4" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
      <span className={`text-lg font-semibold tracking-tight ${dark ? "text-white" : "text-ink"}`}>EasyDocParse</span>
    </span>
  );
}
