import { money } from "../../calculations";
import type { SpendChartRow } from "../../types";
import { panelStyle } from "../shared";

const PALETTE = ["#2563eb", "#7c3aed", "#0f766e", "#ea580c", "#16a34a", "#dc2626", "#0891b2", "#d97706", "#64748b"];

type Props = {
  rows: SpendChartRow[];
};

export function SpendingChart({ rows }: Props) {
  const total = rows.reduce((sum, row) => sum + row.amount, 0);
  let running = 0;

  return (
    <section style={panelStyle}>
      <h3 style={{ margin: 0, fontSize: 18 }}>Spending Breakdown</h3>
      <div style={{ color: "#64748b", fontSize: 13, marginTop: 6 }}>
        Posted spending for the active pay period.
      </div>
      {total <= 0 ? (
        <div style={{ marginTop: 16, color: "#64748b" }}>No posted spending yet.</div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "minmax(220px, 320px) 1fr", gap: 20, alignItems: "center", marginTop: 14 }}>
          <svg viewBox="0 0 120 120" style={{ width: "100%", maxWidth: 280, justifySelf: "center" }}>
            {rows.map((row, index) => {
              const fraction = row.amount / total;
              const start = running;
              running += fraction;
              const startAngle = start * Math.PI * 2 - Math.PI / 2;
              const endAngle = running * Math.PI * 2 - Math.PI / 2;
              const x1 = 60 + 50 * Math.cos(startAngle);
              const y1 = 60 + 50 * Math.sin(startAngle);
              const x2 = 60 + 50 * Math.cos(endAngle);
              const y2 = 60 + 50 * Math.sin(endAngle);
              const largeArc = fraction > 0.5 ? 1 : 0;
              const color = PALETTE[index % PALETTE.length];
              return (
                <path
                  key={row.label}
                  d={`M 60 60 L ${x1} ${y1} A 50 50 0 ${largeArc} 1 ${x2} ${y2} Z`}
                  fill={color}
                  stroke="#ffffff"
                  strokeWidth="1"
                />
              );
            })}
            <circle cx="60" cy="60" r="22" fill="#ffffff" />
            <text x="60" y="56" textAnchor="middle" fontSize="6" fill="#64748b">Total</text>
            <text x="60" y="64" textAnchor="middle" fontSize="7" fontWeight="700" fill="#0f172a">{`$${Math.round(total)}`}</text>
          </svg>

          <div style={{ display: "grid", gap: 10 }}>
            {rows.map((row, index) => (
              <div key={row.label} style={{ display: "grid", gridTemplateColumns: "16px 1fr auto auto", gap: 10, alignItems: "center" }}>
                <div style={{ width: 12, height: 12, borderRadius: 999, background: PALETTE[index % PALETTE.length] }} />
                <div style={{ fontWeight: 700 }}>{row.label}</div>
                <div style={{ color: "#64748b" }}>{((row.amount / total) * 100).toFixed(1)}%</div>
                <div style={{ fontWeight: 800 }}>{money(row.amount)}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
