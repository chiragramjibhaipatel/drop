import React from "react";
export function Hairline({ soft = false, style }) {
  return <div style={{ height: "1px", background: soft ? "var(--hairline-fade-soft)" : "var(--hairline-fade)", ...style }}></div>;
}