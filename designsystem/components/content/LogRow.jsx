import React from "react";
export function LogRow({ kind, title, tag, len, href = "#", onClick, last = false, style }) {
  const [hover, setHover] = React.useState(false);
  return (
    <a href={href} onClick={onClick} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      style={{ display: "grid", gridTemplateColumns: kind ? "76px 1fr auto auto" : "1fr auto auto", gap: "24px", alignItems: "baseline", padding: "15px 0", textDecoration: "none", fontFamily: "var(--font-body)", color: hover ? "var(--accent-hi)" : "var(--text)",
        background: last ? "none" : "var(--hairline-fade-soft) no-repeat bottom / 100% 1px", ...style }}>
      {kind && <span style={{ fontSize: "var(--type-label-size)", letterSpacing: "var(--type-label-ls)", textTransform: "uppercase", color: "var(--accent)" }}>{kind}</span>}
      <span style={{ fontSize: "var(--type-row-title-size)", fontWeight: 400 }}>{title}</span>
      <span style={{ fontSize: "var(--type-meta-size)", color: "var(--soft)" }}>{tag}</span>
      <span style={{ fontSize: "var(--type-meta-size)", color: "var(--soft)", fontVariantNumeric: "tabular-nums", minWidth: "48px", textAlign: "right" }}>{len}</span>
    </a>
  );
}