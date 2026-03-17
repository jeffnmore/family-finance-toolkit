import { money } from "../../calculations";
import type { BudgetItem, ExpenseCategory, SectionKey, StatusField } from "../../types";
import { summaryTileStyle } from "../shared";
import { ItemSection } from "./ItemSection";

type Props = {
  items: BudgetItem[];
  categories: ExpenseCategory[];
  total: number;
  budget: number;
  remaining: number;
  onAdd: (sectionKey: SectionKey, addLabel: string) => void;
  onUpdate: (sectionKey: SectionKey, itemId: number, field: keyof BudgetItem, value: string) => void;
  onStatus: (sectionKey: SectionKey, itemId: number, field: StatusField, checked: boolean) => void;
  onRemove: (sectionKey: SectionKey, itemId: number) => void;
};

export function AllowanceSection({ budget, remaining, ...props }: Props) {
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12 }}>
        <div style={summaryTileStyle("rgba(59,130,246,0.15)")}>
          <div style={{ fontSize: 12, color: "#64748b", fontWeight: 700 }}>Allowance Budget</div>
          <div style={{ fontSize: 26, fontWeight: 900, marginTop: 6 }}>{money(budget)}</div>
        </div>
        <div style={summaryTileStyle("rgba(16,185,129,0.15)")}>
          <div style={{ fontSize: 12, color: "#64748b", fontWeight: 700 }}>Allowance Remaining</div>
          <div style={{ fontSize: 26, fontWeight: 900, marginTop: 6 }}>{money(remaining)}</div>
        </div>
      </div>
      <ItemSection {...props} title="Allowance" accent="#7c3aed" addLabel="New Allowance Item" sectionKey="allowanceItems" />
    </div>
  );
}
