import React from "react";
export function BuildCard({ title, meta, href = "#", onClick, style }) {
  const [hover, setHover] = React.useState(false);
  return (
    <a href={href} onClick={onClick} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      style={{ display: "flex", flexDirection: "column", gap: "10px", background: "var(--surface-card)", borderRadius: "var(--radius-md)", padding: "18px", textDecoration: "none", color: "var(--text)", fontFamily: "var(--font-body)", boxShadow: hover ? "inset 0 0 0 1px var(--accent)" : "none", ...style }}>
      <span style={{ width: "24px", height: "2px", background: "var(--accent)" }}></span>
      <span style={{ fontSize: "14.5px", fontWeight: 500, lineHeight: 1.4 }}>{title}</span>
      <span style={{ fontSize: "var(--type-meta-size)", color: "var(--soft)", fontVariantNumeric: "tabular-nums", marginTop: "auto" }}>{meta}</span>
    </a>
  );
}