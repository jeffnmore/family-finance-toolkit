import { money } from "../../calculations";
import type { BudgetItem, ExpenseCategory, SectionKey, StatusField } from "../../types";
import { inputStyle, summaryTileStyle } from "../shared";
import { ItemSection } from "./ItemSection";

type Props = {
  title: string;
  accent: string;
  addLabel: string;
  sectionKey: SectionKey;
  budgetLabel: string;
  budgetValue: string;
  budgetAmount: number;
  remainingAmount: number;
  items: BudgetItem[];
  categories: ExpenseCategory[];
  total: number;
  onBudgetChange: (value: string) => void;
  onAdd: (sectionKey: SectionKey, addLabel: string) => void;
  onUpdate: (sectionKey: SectionKey, itemId: number, field: keyof BudgetItem, value: string) => void;
  onStatus: (sectionKey: SectionKey, itemId: number, field: StatusField, checked: boolean) => void;
  onRemove: (sectionKey: SectionKey, itemId: number) => void;
};

export function BudgetedSection({
  title,
  accent,
  addLabel,
  sectionKey,
  budgetLabel,
  budgetValue,
  budgetAmount,
  remainingAmount,
  onBudgetChange,
  ...props
}: Props) {
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <div style={{ display: "grid", gridTemplateColumns: "minmax(220px, 280px) repeat(auto-fit, minmax(180px, 1fr))", gap: 12 }}>
        <div style={summaryTileStyle("rgba(59,130,246,0.12)")}>
          <div style={{ fontSize: 12, color: "#64748b", fontWeight: 700 }}>{budgetLabel}</div>
          <input type="number" step="0.01" value={budgetValue} onChange={(e) => onBudgetChange(e.target.value)} style={{ ...inputStyle, marginTop: 8 }} placeholder="0.00" />
        </div>
        <div style={summaryTileStyle("rgba(59,130,246,0.12)")}>
          <div style={{ fontSize: 12, color: "#64748b", fontWeight: 700 }}>Budgeted Amount</div>
          <div style={{ fontSize: 26, fontWeight: 900, marginTop: 6 }}>{money(budgetAmount)}</div>
        </div>
        <div style={summaryTileStyle("rgba(16,185,129,0.12)")}>
          <div style={{ fontSize: 12, color: "#64748b", fontWeight: 700 }}>Remaining Budget</div>
          <div style={{ fontSize: 26, fontWeight: 900, marginTop: 6 }}>{money(remainingAmount)}</div>
        </div>
      </div>
      <ItemSection {...props} title={title} accent={accent} addLabel={addLabel} sectionKey={sectionKey} />
    </div>
  );
}
