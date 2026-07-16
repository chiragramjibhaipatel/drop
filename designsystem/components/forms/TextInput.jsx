import React from "react";
export function TextInput({ placeholder, value, onChange, type = "text", style }) {
  return (
    <input type={type} placeholder={placeholder} value={value} onChange={onChange ? (e) => onChange(e.target.value) : undefined}
      style={{ minHeight: "var(--input-min-h)", padding: "6px 10px", fontFamily: "var(--font-body)", fontSize: "13px", color: "var(--text)", background: "var(--surface)", border: "1px solid var(--border-hairline)", borderRadius: "var(--radius-md)", boxSizing: "border-box", outline: "none", ...style }} />
  );
}