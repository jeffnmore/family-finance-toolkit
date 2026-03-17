export type PayFrequency = "weekly" | "biweekly" | "bimonthly" | "monthly";
export type ExpenseCategory = string;
export type StatusField = "pending" | "posted";

export type Profile = {
  personName: string;
  payFrequency: PayFrequency;
};

export type EntryStatus = {
  pending: boolean;
  posted: boolean;
};

export type BudgetItem = EntryStatus & {
  id: number;
  date: string;
  description: string;
  amount: string;
  category?: ExpenseCategory;
};

export type ExpenseItem = BudgetItem & {
  category: ExpenseCategory;
};

export type CreditCardCharge = EntryStatus & {
  id: number;
  date: string;
  description: string;
  amount: string;
  category: ExpenseCategory;
  addBackToAllowance: boolean;
};

export type CreditCard = {
  id: number;
  name: string;
  paymentAmount: string;
  charges: CreditCardCharge[];
};

export type SavingsFund = {
  id: number;
  name: string;
  target: string;
  actual: string;
  used: string;
};

export type PayPeriod = {
  id: number;
  name: string;
  startDate: string;
  endDate: string;
  groceryBudget: string;
  gasBudget: string;
  incomeItems: BudgetItem[];
  expenseItems: ExpenseItem[];
  allowanceItems: BudgetItem[];
  groceryItems: BudgetItem[];
  gasItems: BudgetItem[];
  creditCards: CreditCard[];
  savingsFunds: SavingsFund[];
};

export type PayPeriodTemplate = {
  id: number;
  name: string;
  groceryBudget: string;
  gasBudget: string;
  incomeItems: BudgetItem[];
  expenseItems: ExpenseItem[];
  allowanceItems: BudgetItem[];
  groceryItems: BudgetItem[];
  gasItems: BudgetItem[];
  creditCards: CreditCard[];
  savingsFunds: SavingsFund[];
};

export type ConfirmState =
  | null
  | {
      title: string;
      message: string;
      confirmLabel?: string;
      onConfirm: () => void;
    };

export type SectionKey = "incomeItems" | "allowanceItems" | "groceryItems" | "gasItems";

export type SpendChartRow = {
  label: string;
  amount: number;
};

export type CardDetail = CreditCard & {
  totalCharges: number;
  addBackAmount: number;
  paymentAmountNumber: number;
  remainingBalance: number;
};

export type SavingsDetail = SavingsFund & {
  targetNumber: number;
  actualNumber: number;
  usedNumber: number;
  total: number;
  difference: number;
  percent: number;
};

export type PeriodCalculations = {
  totalIncome: number;
  totalExpenses: number;
  totalAllowancePosted: number;
  totalGroceriesPosted: number;
  totalGasPosted: number;
  totalCreditCardCharges: number;
  totalCardAddBacks: number;
  totalCardPayments: number;
  totalCardRemaining: number;
  totalSavingsTarget: number;
  totalSavingsActual: number;
  totalSavingsUsed: number;
  savingsRate: number;
  previousBalance: number;
  preAllowanceBudget: number;
  allowanceBudget: number;
  allowanceRemaining: number;
  groceryBudget: number;
  groceryRemaining: number;
  gasBudget: number;
  gasRemaining: number;
  endingBalance: number;
  cardDetails: CardDetail[];
  savingsDetails: SavingsDetail[];
  spendChartRows: SpendChartRow[];
};
