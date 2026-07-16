import React from "react";
let _actx;
function playHorn() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  const ctx = _actx || (_actx = new Ctx());
  if (ctx.state === "suspended") ctx.resume();
  const t = ctx.currentTime;
  const g = ctx.createGain();
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass"; lp.frequency.value = 1400; lp.Q.value = 2;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.22, t + 0.035);
  g.gain.setValueAtTime(0.22, t + 0.4);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.62);
  [311, 415].forEach((f) => {
    const o = ctx.createOscillator();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(f, t);
    o.frequency.setValueAtTime(f, t + 0.42);
    o.frequency.exponentialRampToValueAtTime(f * 0.88, t + 0.6);
    o.connect(lp); o.start(t); o.stop(t + 0.65);
  });
  lp.connect(g); g.connect(ctx.destination);
}
export function HonkHorn({ width = 32, title = "Honk for updates", silent = false, onHonk, style }) {
  const [honking, setHonking] = React.useState(false);
  const timer = React.useRef(null);
  const uid = React.useRef("h" + Math.random().toString(36).slice(2, 7)).current;
  const honk = () => {
    if (!silent) playHorn();
    if (timer.current) clearTimeout(timer.current);
    setHonking(true);
    timer.current = setTimeout(() => setHonking(false), 750);
    if (onHonk) onHonk();
  };
  const waves = [["M15 8 A 7 7 0 0 0 15 18", "0s"], ["M9 4.5 A 12 12 0 0 0 9 21.5", "0.14s"], ["M3 1 A 17 17 0 0 0 3 25", "0.28s"]];
  return (
    <span title={title} onClick={honk} style={{ position: "relative", display: "inline-block", cursor: "pointer", lineHeight: 0, ...style }}>
      {honking && (
        <svg width="22" height="26" viewBox="0 0 22 26" style={{ position: "absolute", right: "100%", marginRight: "1px", top: "50%", marginTop: "-13px", overflow: "visible" }}>
          {waves.map((w, i) => (
            <path key={i} d={w[0]} stroke="var(--accent)" fill="none" strokeWidth="2" strokeLinecap="round" style={{ transformOrigin: "right center", animation: "drops-wave 0.7s ease-out " + w[1] + " infinite" }} />
          ))}
        </svg>
      )}
      <svg width={width} height={Math.round(width * 18 / 32)} viewBox="0 0 72 40" style={{ display: "block", filter: "drop-shadow(0 1px 1px rgba(0,0,0,0.3))" }}>
        <defs>
          <linearGradient id={uid + "g"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f6e3a6" /><stop offset="0.4" stopColor="#dfb254" /><stop offset="1" stopColor="#8a6a2f" /></linearGradient>
          <linearGradient id={uid + "b"} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e87a42" /><stop offset="0.5" stopColor="#d4551f" /><stop offset="1" stopColor="#a53c12" /></linearGradient>
        </defs>
        <path d="M24 19 C33 15 41 16 40 23 C39 30 28 30 28.5 24 C29 18.5 38 15 47 15" fill="none" stroke={"url(#" + uid + "g)"} strokeWidth="4.5" strokeLinecap="round" />
        <path fill={"url(#" + uid + "g)"} d="M26 15.5 L11 5.5 C5 11.5 5 28.5 11 34.5 L26 24.5 Z" />
        <ellipse cx="9.6" cy="20" rx="4.4" ry="14.6" fill="#e8c26a" />
        <ellipse cx="9.6" cy="20" rx="2.7" ry="12" fill="#6e5222" />
        <rect x="44.5" y="10.5" width="6" height="9" rx="1.5" fill={"url(#" + uid + "g)"} />
        <path fill={"url(#" + uid + "b)"} d="M50 15 C50 7.5 56.5 3.5 62 5.5 C69 8 70.5 19.5 64.5 24 C58 28.8 50 24 50 15 Z" />
        <ellipse cx="58" cy="10" rx="3.4" ry="2" fill="#f09a6a" opacity="0.55" transform="rotate(-24 58 10)" />
      </svg>
    </span>
  );
}