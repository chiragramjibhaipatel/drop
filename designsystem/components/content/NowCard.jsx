import React from "react";
import { HonkHorn } from "../quirks/HonkHorn.jsx";
export function NowCard({ tag, children, horn = false, onHonk, style }) {
  return (
    <div style={{ position: "relative", background: "var(--surface-card)", borderRadius: "var(--radius-md)", padding: horn ? "16px 58px 16px 18px" : "16px 18px", display: "flex", flexDirection: "column", gap: "6px", fontFamily: "var(--font-body)", ...style }}>
      <span style={{ fontSize: "var(--type-tag-size)", letterSpacing: "var(--type-tag-ls)", textTransform: "uppercase", color: "var(--accent)" }}>{tag}</span>
      <span style={{ fontSize: "var(--type-card-size)", lineHeight: "var(--type-card-lh)", color: "var(--text-body)" }}>{children}</span>
      {horn && <HonkHorn onHonk={onHonk} style={{ position: "absolute", top: "12px", right: "12px" }} />}
    </div>
  );
}