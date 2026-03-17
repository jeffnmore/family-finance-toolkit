import { BudgetedSection } from "./BudgetedSection";
import type { BudgetItem, ExpenseCategory, SectionKey, StatusField } from "../../types";

type Props = {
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

export function GroceriesSection(props: Props) {
  return <BudgetedSection {...props} title="Groceries" accent="#0f766e" addLabel="New Grocery Item" sectionKey="groceryItems" budgetLabel="Groceries Budget" />;
}
