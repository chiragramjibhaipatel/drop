import React from "react";
function NavLink({ label, onClick }) {
  const [hover, setHover] = React.useState(false);
  return <a href="#" onClick={(e) => { e.preventDefault(); onClick && onClick(label); }} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
    style={{ fontSize: "13px", color: hover ? "var(--text)" : "var(--muted)", textDecoration: "none" }}>{label}</a>;
}
export function NavBar({ name = "Chirag", links = ["Writing", "Builds", "Now"], contactLabel = "Contact", onNavigate, style }) {
  const [hover, setHover] = React.useState(false);
  return (
    <nav style={{ display: "flex", alignItems: "center", gap: "24px", padding: "18px var(--gutter-page)", fontFamily: "var(--font-body)",
      background: "var(--hairline-fade) no-repeat bottom / 100% 1px", ...style }}>
      <span style={{ fontWeight: 500, fontSize: "15px", color: "var(--text)", marginRight: "auto", display: "flex", alignItems: "center", gap: "10px" }}>
        <span style={{ width: "18px", height: "2px", background: "var(--accent)", display: "inline-block" }}></span>{name}
      </span>
      {links.map((l) => <NavLink key={l} label={l} onClick={onNavigate} />)}
      <a href="#" onClick={(e) => { e.preventDefault(); onNavigate && onNavigate(contactLabel); }} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
        style={{ fontSize: "13px", color: "var(--accent-hi)", border: "1px solid var(--accent)", borderRadius: "var(--radius-md)", padding: "7px 14px", textDecoration: "none", background: hover ? "var(--accent-wash)" : "transparent" }}>{contactLabel}</a>
    </nav>
  );
}