import type { ExpenseCategory, PayPeriod, PayPeriodTemplate, Profile } from "./types";

export const STORAGE_KEY = "budget_app_pay_periods_v9_modular";
export const DEFAULT_TEMPLATE_ID = "__blank__";

export const DEFAULT_EXPENSE_CATEGORIES: ExpenseCategory[] = [
  "Groceries",
  "Gas",
  "Entertainment",
  "Utilities",
  "Cell Phone",
  "Rent",
  "Clothes",
  "Amazon",
  "Allowance",
  "Credit Card",
];

export type StoredState = {
  nextId: number;
  profile: Profile;
  payPeriods: PayPeriod[];
  activePayPeriodId: number;
  templates: PayPeriodTemplate[];
  selectedTemplateId: string;
  expenseCategories: ExpenseCategory[];
};

export function loadStoredState(): Partial<StoredState> | null {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Partial<StoredState>;
  } catch {
    return null;
  }
}

export function saveStoredState(state: StoredState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
