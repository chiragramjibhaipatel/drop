import React from "react";
export function Kicker({ children, dash = true, style }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "12px", fontFamily: "var(--font-body)", fontSize: "var(--type-kicker-size)", letterSpacing: "var(--type-kicker-ls)", textTransform: "uppercase", color: "var(--accent-hi)", ...style }}>
      {dash && <span style={{ width: "var(--rule-w)", height: "var(--rule-h)", background: "var(--accent)", flexShrink: 0 }}></span>}
      {children}
    </div>
  );
}