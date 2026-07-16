import React from "react";
import { Button } from "../actions/Button.jsx";
const THEMES = {
  dark: [
    { id: "", name: "Nocturne", c1: "#161826", c2: "#9184d9" },
    { id: "deep-teal", name: "Deep Teal", c1: "#0f1d1c", c2: "#54c2ad" },
    { id: "ember", name: "Ember", c1: "#1f1613", c2: "#dd8c58" }
  ],
  light: [
    { id: "porcelain", name: "Porcelain", c1: "#f4f4f8", c2: "#6c5cc9" },
    { id: "sea-glass", name: "Sea Glass", c1: "#f1f6f5", c2: "#1e8a75" },
    { id: "warm-paper", name: "Warm Paper", c1: "#f7f3ee", c2: "#b96a2e" }
  ]
};
export function PalettePicker({ target, onChange, fixed = true, defaultOpen = false, style }) {
  const [mode, setMode] = React.useState("dark");
  const [idx, setIdx] = React.useState(0);
  const [open, setOpen] = React.useState(defaultOpen);
  const apply = (m, i) => {
    const t = THEMES[m][i];
    const el = (target && target.current) || document.documentElement;
    if (t.id) el.setAttribute("data-theme", t.id); else el.removeAttribute("data-theme");
    setMode(m); setIdx(i);
    if (onChange) onChange(t);
  };
  const pals = THEMES[mode];
  return (
    <div style={{ position: fixed ? "fixed" : "relative", right: fixed ? "20px" : undefined, bottom: fixed ? "20px" : undefined, zIndex: 50, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "10px", fontFamily: "var(--font-body)", ...style }}>
      {open && (
        <div style={{ background: "var(--surface)", border: "1px solid var(--border-hairline)", borderRadius: "var(--radius-lg)", padding: "14px 16px", display: "flex", flexDirection: "column", gap: "12px", boxShadow: "var(--shadow-popover)" }}>
          <span style={{ fontSize: "var(--type-tag-size)", letterSpacing: "var(--type-tag-ls)", textTransform: "uppercase", color: "var(--soft)" }}>{mode === "dark" ? "Dark palettes" : "Light palettes"}</span>
          <div style={{ display: "flex", gap: "8px" }}>
            {pals.map((p, i) => (
              <button key={p.id || p.name} onClick={() => apply(mode, i)} title={p.name}
                style={{ width: "30px", height: "30px", borderRadius: "50%", cursor: "pointer", padding: 0,
                  background: "linear-gradient(135deg, " + p.c1 + " 50%, " + p.c2 + " 50%)",
                  border: "2px solid " + (i === idx ? "var(--accent)" : "var(--border-hairline)") }}></button>
            ))}
          </div>
        </div>
      )}
      <div style={{ display: "flex", gap: "8px" }}>
        <Button variant="fab" onClick={() => setOpen(!open)}>Colors</Button>
        <Button variant="fab-accent" onClick={() => apply(mode === "dark" ? "light" : "dark", 0)}>{mode === "dark" ? "Light mode" : "Dark mode"}</Button>
      </div>
    </div>
  );
}