import React from "react";
export function Chip({ label, active = false, onClick, style }) {
  const [hover, setHover] = React.useState(false);
  return (
    <button onClick={onClick} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      style={{ padding: "7px 14px", borderRadius: "var(--radius-md)", fontFamily: "var(--font-body)", fontSize: "var(--type-ui-size)", fontWeight: 500, cursor: "pointer", whiteSpace: "nowrap",
        border: "1px solid " + (active || hover ? "var(--accent)" : "var(--border-hairline)"),
        color: active ? "var(--accent-hi)" : "var(--muted)",
        background: active ? "var(--accent-wash)" : "transparent", ...style }}>
      {label}
    </button>
  );
}