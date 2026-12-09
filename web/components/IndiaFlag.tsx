/** The flag of India, drawn inline so it looks the same on every device (flag emoji do not show on Windows). */
export function IndiaFlag({ className = "h-3.5 w-auto" }: { className?: string }) {
  const spokes = Array.from({ length: 24 }, (_, i) => i * 15);
  return (
    <svg viewBox="0 0 30 20" role="img" aria-label="Flag of India" className={`inline-block rounded-[2px] ring-1 ring-black/10 ${className}`}>
      <rect width="30" height="6.67" fill="#FF9933" />
      <rect y="6.67" width="30" height="6.66" fill="#FFFFFF" />
      <rect y="13.33" width="30" height="6.67" fill="#138808" />
      <g stroke="#000080" fill="none">
        <circle cx="15" cy="10" r="2.6" strokeWidth="0.5" />
        {spokes.map((angle) => (
          <line key={angle} x1="15" y1="10" x2="15" y2="7.4" strokeWidth="0.22" transform={`rotate(${angle} 15 10)`} />
        ))}
      </g>
    </svg>
  );
}
