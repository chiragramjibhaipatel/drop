import React from "react";
export function SectionHeading({ title, note, size = "md", style }) {
  return (
    <div style={{ display: "flex", alignItems: "baseline", gap: "14px", ...style }}>
      <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 300, fontSize: size === "lg" ? "var(--type-h2-lg-size)" : "var(--type-h2-size)", margin: 0, color: "var(--text-heading)" }}>{title}</h2>
      {note && <span style={{ fontFamily: "var(--font-body)", fontSize: "var(--type-meta-size)", color: "var(--soft)" }}>{note}</span>}
    </div>
  );
}