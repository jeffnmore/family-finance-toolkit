import { money, statusColor } from "../../calculations";
import type { SavingsDetail, SavingsFund } from "../../types";
import {
  compactHeaderStyle,
  dangerButtonStyle,
  inputStyle,
  primaryButtonStyle,
  sectionStyle,
  smallMutedTextStyle,
} from "../shared";

type Props = {
  funds: SavingsFund[];
  details: SavingsDetail[];
  totalActual: number;
  totalTarget: number;
  onAdd: () => void;
  onUpdate: (fundId: number, field: keyof SavingsFund, value: string) => void;
  onRemove: (fundId: number) => void;
};

export function SavingsSection({ funds, details, totalActual, totalTarget, onAdd, onUpdate, onRemove }: Props) {
  return (
    <section style={sectionStyle("#16a34a")}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 10 }}>
        <h3 style={{ margin: 0, fontSize: 18 }}>Savings</h3>
        <button type="button" onClick={onAdd} style={primaryButtonStyle}>+ Add Savings Item</button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12, marginBottom: 12 }}>
        <div><div style={smallMutedTextStyle}>Target This Period</div><div style={{ fontSize: 22, fontWeight: 900 }}>{money(totalTarget)}</div></div>
        <div><div style={smallMutedTextStyle}>Saved This Period</div><div style={{ fontSize: 22, fontWeight: 900 }}>{money(totalActual)}</div></div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.2fr 100px 100px 100px 130px 120px 90px", gap: 8, marginBottom: 8, ...compactHeaderStyle }}>
        <div>Name</div>
        <div>Target</div>
        <div>Actual</div>
        <div>Used</div>
        <div>Running Total</div>
        <div>Progress</div>
        <div></div>
      </div>
      <div style={{ display: "grid", gap: 8 }}>
        {funds.map((fund) => {
          const detail = details.find((item) => item.id === fund.id);
          const percent = detail?.percent ?? 0;
          return (
            <div key={fund.id} style={{ display: "grid", gridTemplateColumns: "1.2fr 100px 100px 100px 130px 120px 90px", gap: 8, alignItems: "end" }}>
              <input type="text" value={fund.name} onChange={(e) => onUpdate(fund.id, "name", e.target.value)} style={inputStyle} placeholder="Savings name" />
              <input type="number" step="0.01" value={fund.target} onChange={(e) => onUpdate(fund.id, "target", e.target.value)} style={inputStyle} placeholder="0.00" />
              <input type="number" step="0.01" value={fund.actual} onChange={(e) => onUpdate(fund.id, "actual", e.target.value)} style={inputStyle} placeholder="0.00" />
              <input type="number" step="0.01" value={fund.used} onChange={(e) => onUpdate(fund.id, "used", e.target.value)} style={inputStyle} placeholder="0.00" />
              <div style={{ ...inputStyle, display: "flex", alignItems: "center", fontWeight: 800 }}>{money(detail?.total ?? 0)}</div>
              <div style={{ display: "grid", gap: 6 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: statusColor(percent) }}>{Math.round(percent)}%</div>
                <div style={{ height: 10, borderRadius: 999, background: "#e2e8f0", overflow: "hidden" }}>
                  <div style={{ width: `${Math.min(percent, 100)}%`, height: "100%", background: statusColor(percent), borderRadius: 999 }} />
                </div>
              </div>
              <button type="button" onClick={() => onRemove(fund.id)} disabled={funds.length <= 1} style={{ ...dangerButtonStyle, opacity: funds.length <= 1 ? 0.45 : 1, cursor: funds.length <= 1 ? "not-allowed" : "pointer" }}>X</button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
