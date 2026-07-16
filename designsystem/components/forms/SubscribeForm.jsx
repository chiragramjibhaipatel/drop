import React from "react";
import { TextInput } from "./TextInput.jsx";
import { Button } from "../actions/Button.jsx";
export function SubscribeForm({ label = "New tutorials, monthly", placeholder = "you@example.com", buttonLabel = "Subscribe", onSubmit, style }) {
  const [email, setEmail] = React.useState("");
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "8px", fontFamily: "var(--font-body)", ...style }}>
      <label style={{ fontSize: "var(--type-label-size)", letterSpacing: "var(--type-label-ls)", textTransform: "uppercase", color: "var(--soft)" }}>{label}</label>
      <div style={{ display: "flex", gap: "8px" }}>
        <TextInput placeholder={placeholder} value={email} onChange={setEmail} style={{ flex: 1 }} />
        <Button onClick={() => onSubmit && onSubmit(email)} style={{ padding: "8px 16px", fontSize: "13px" }}>{buttonLabel}</Button>
      </div>
    </div>
  );
}