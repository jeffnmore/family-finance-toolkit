import { money } from "../../calculations";
import type { BudgetItem, ExpenseCategory, SectionKey, StatusField } from "../../types";
import {
  compactHeaderStyle,
  dangerButtonStyle,
  inputStyle,
  primaryButtonStyle,
  sectionStyle,
  smallMutedTextStyle,
} from "../shared";

type Props = {
  title: string;
  accent: string;
  addLabel: string;
  sectionKey: SectionKey;
  items: BudgetItem[];
  categories: ExpenseCategory[];
  total: number;
  onAdd: (sectionKey: SectionKey, addLabel: string) => void;
  onUpdate: (sectionKey: SectionKey, itemId: number, field: keyof BudgetItem, value: string) => void;
  onStatus: (sectionKey: SectionKey, itemId: number, field: StatusField, checked: boolean) => void;
  onRemove: (sectionKey: SectionKey, itemId: number) => void;
};

export function ItemSection({
  title,
  accent,
  addLabel,
  sectionKey,
  items,
  categories,
  total,
  onAdd,
  onUpdate,
  onStatus,
  onRemove,
}: Props) {

  return (
    <section style={sectionStyle(accent)}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 10 }}>
        <h3 style={{ margin: 0, fontSize: 18 }}>{title}</h3>
        <button type="button" onClick={() => onAdd(sectionKey, addLabel)} style={primaryButtonStyle}>
          + Add
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "120px 1.4fr 150px 110px 92px 92px 84px", gap: 8, marginBottom: 8, ...compactHeaderStyle }}>
        <div>Date</div>
        <div>Description</div>
        <div>Category</div>
        <div>Amount</div>
        <div>Pending</div>
        <div>Posted</div>
        <div></div>
      </div>

      <div style={{ display: "grid", gap: 8 }}>
        {items.map((item) => (
          <div key={item.id} style={{ display: "grid", gridTemplateColumns: "120px 1.4fr 150px 110px 92px 92px 84px", gap: 8, alignItems: "end" }}>
            <input type="date" value={item.date} onChange={(e) => onUpdate(sectionKey, item.id, "date", e.target.value)} style={inputStyle} />
            <input type="text" value={item.description} onChange={(e) => onUpdate(sectionKey, item.id, "description", e.target.value)} style={inputStyle} placeholder="Description" />
            <select value={item.category || categories[0] || "General"} onChange={(e) => onUpdate(sectionKey, item.id, "category", e.target.value)} style={inputStyle}>
              {categories.map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
            <input type="number" step="0.01" value={item.amount} onChange={(e) => onUpdate(sectionKey, item.id, "amount", e.target.value)} style={inputStyle} placeholder="0.00" />
            <label style={{ fontSize: 12, color: "#475569", display: "flex", alignItems: "center", gap: 6, minHeight: 40 }}>
              <input type="checkbox" checked={item.pending} onChange={(e) => onStatus(sectionKey, item.id, "pending", e.target.checked)} />
              Pending
            </label>
            <label style={{ fontSize: 12, color: "#475569", display: "flex", alignItems: "center", gap: 6, minHeight: 40 }}>
              <input type="checkbox" checked={item.posted} onChange={(e) => onStatus(sectionKey, item.id, "posted", e.target.checked)} />
              Posted
            </label>
            <button type="button" onClick={() => onRemove(sectionKey, item.id)} disabled={items.length <= 1} style={{ ...dangerButtonStyle, opacity: items.length <= 1 ? 0.45 : 1, cursor: items.length <= 1 ? "not-allowed" : "pointer" }}>X</button>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 10, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <div style={smallMutedTextStyle}>Only posted items affect totals and ending balance.</div>
        <div style={{ fontSize: 16, fontWeight: 800 }}>{money(total)}</div>
      </div>
    </section>
  );
}
