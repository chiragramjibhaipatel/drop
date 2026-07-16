import React from "react";
export function Button({ variant = "primary", href, onClick, children, style }) {
  const [hover, setHover] = React.useState(false);
  const V = {
    primary: { border: "1px solid var(--accent)", color: "var(--accent-hi)", background: hover ? "var(--accent-wash)" : "transparent", padding: "9px 18px" },
    ghost: { border: "1px solid transparent", color: "var(--accent)", background: hover ? "var(--accent-wash-soft)" : "transparent", padding: "9px 12px" },
    neutral: { border: "1px solid " + (hover ? "var(--accent)" : "var(--border-hairline)"), color: "var(--text-2)", background: "var(--surface)", padding: "7px 14px", fontSize: "12.5px" },
    fab: { border: "1px solid " + (hover ? "var(--accent)" : "var(--border-hairline)"), color: "var(--text)", background: "var(--surface)", padding: "10px 16px", fontSize: "12.5px", borderRadius: "var(--radius-pill)", boxShadow: "var(--shadow-fab)" },
    "fab-accent": { border: "1px solid var(--accent)", color: "var(--accent-hi)", background: hover ? "var(--accent-wash)" : "var(--surface)", padding: "10px 16px", fontSize: "12.5px", borderRadius: "var(--radius-pill)", boxShadow: "var(--shadow-fab)" }
  };
  const Tag = href ? "a" : "button";
  return (
    <Tag href={href} onClick={onClick} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "8px", fontFamily: "var(--font-body)", fontSize: "13.5px", fontWeight: 500, borderRadius: "var(--radius-md)", cursor: "pointer", textDecoration: "none", boxSizing: "border-box", ...(V[variant] || V.primary), ...style }}>
      {children}
    </Tag>
  );
}