import type { CSSProperties } from "react";

export const shellStyle: CSSProperties = {
  minHeight: "100vh",
  background: "linear-gradient(180deg, #f8fafc 0%, #eef2ff 100%)",
  padding: 16,
  color: "#0f172a",
};

export const appStyle: CSSProperties = {
  maxWidth: 1440,
  margin: "0 auto",
  display: "grid",
  gap: 14,
};

export const panelStyle: CSSProperties = {
  background: "#ffffff",
  border: "1px solid #dbe4f0",
  borderRadius: 18,
  boxShadow: "0 10px 30px rgba(15,23,42,0.06)",
  padding: 16,
};

export function sectionStyle(accent: string): CSSProperties {
  return {
    ...panelStyle,
    borderTop: `5px solid ${accent}`,
  };
}

export const compactHeaderStyle: CSSProperties = {
  fontSize: 12,
  fontWeight: 800,
  color: "#64748b",
  textTransform: "uppercase",
  letterSpacing: 0.3,
};

export const inputStyle: CSSProperties = {
  width: "100%",
  boxSizing: "border-box",
  border: "1px solid #cbd5e1",
  borderRadius: 12,
  padding: "10px 12px",
  fontSize: 14,
  background: "#ffffff",
  color: "#0f172a",
};

export const primaryButtonStyle: CSSProperties = {
  border: "1px solid #2563eb",
  background: "#2563eb",
  color: "#ffffff",
  borderRadius: 12,
  padding: "10px 14px",
  fontSize: 14,
  fontWeight: 700,
  cursor: "pointer",
};

export const secondaryButtonStyle: CSSProperties = {
  border: "1px solid #cbd5e1",
  background: "#ffffff",
  color: "#0f172a",
  borderRadius: 12,
  padding: "10px 14px",
  fontSize: 14,
  fontWeight: 700,
  cursor: "pointer",
};

export const dangerButtonStyle: CSSProperties = {
  border: "1px solid #dc2626",
  background: "#ffffff",
  color: "#dc2626",
  borderRadius: 12,
  padding: "10px 14px",
  fontSize: 14,
  fontWeight: 700,
  cursor: "pointer",
};

export const smallMutedTextStyle: CSSProperties = {
  fontSize: 12,
  color: "#64748b",
};

export function summaryTileStyle(accent: string): CSSProperties {
  return {
    background: `linear-gradient(135deg, ${accent} 0%, #ffffff 140%)`,
    border: "1px solid #dbe4f0",
    borderRadius: 16,
    padding: 14,
  };
}
