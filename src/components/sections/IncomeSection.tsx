import { ItemSection } from "./ItemSection";
import type { BudgetItem, ExpenseCategory, SectionKey, StatusField } from "../../types";

type Props = {
  items: BudgetItem[];
  categories: ExpenseCategory[];
  total: number;
  onAdd: (sectionKey: SectionKey, addLabel: string) => void;
  onUpdate: (sectionKey: SectionKey, itemId: number, field: keyof BudgetItem, value: string) => void;
  onStatus: (sectionKey: SectionKey, itemId: number, field: StatusField, checked: boolean) => void;
  onRemove: (sectionKey: SectionKey, itemId: number) => void;
};

export function IncomeSection(props: Props) {
  return <ItemSection {...props} title="Income" accent="#2563eb" addLabel="New Income" sectionKey="incomeItems" />;
}
