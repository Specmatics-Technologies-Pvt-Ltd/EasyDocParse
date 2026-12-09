import { ImageResponse } from "next/og";
import { product } from "@/lib/content";

export const alt = "EasyDocParse: turn any document into clean JSON with one API call";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The picture shown when a page of this site is shared in chat or on social networks. */
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "#0b1f33", color: "#fff", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <svg width="76" height="76" viewBox="0 0 48 48">
            <rect width="48" height="48" rx="11" fill="#000" stroke="#fff" strokeWidth="1" />
            <path d="M12 9h12l6 6v24H12z" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M24 9v6h6" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M17 21h19M17 28h19M17 35h19" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="38.5" cy="21" r="2.4" fill="#000" stroke="#fff" strokeWidth="2.2" />
            <circle cx="38.5" cy="28" r="2.4" fill="#000" stroke="#fff" strokeWidth="2.2" />
            <circle cx="38.5" cy="35" r="2.4" fill="#000" stroke="#fff" strokeWidth="2.2" />
          </svg>
          <div style={{ fontSize: 44, fontWeight: 700 }}>{product.name}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ fontSize: 68, fontWeight: 700, lineHeight: 1.1, letterSpacing: -1.5 }}>Turn any document into clean JSON with one API call</div>
          <div style={{ fontSize: 30, color: "#b6c5d6" }}>Open-source document extraction API. A source for every value.</div>
        </div>
        <div style={{ display: "flex", fontSize: 26, color: "#7dd3fc" }}>easydocparse.com</div>
      </div>
    ),
    size,
  );
}
