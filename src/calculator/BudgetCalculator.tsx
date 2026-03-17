import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";

type PayFrequency = "weekly" | "biweekly" | "bimonthly" | "monthly";
type ExpenseCategory = string;
type StatusField = "pending" | "posted";
type ItemSectionKey = "incomeItems" | "allowanceItems" | "groceriesItems" | "gasItems";

const DEFAULT_EXPENSE_CATEGORIES: ExpenseCategory[] = [
  "Groceries",
  "Gas",
  "Entertainment",
  "Utilities",
  "Cell Phone",
  "Rent",
  "Clothes",
  "Amazon",
];

const STORAGE_KEY = "budget_app_pay_periods_v17";
const CHECKING_SOURCE = "checking";
const DEFAULT_TEMPLATE_ID = "__blank__";

const SPECIAL_BUDGET_CATEGORIES = new Set<ExpenseCategory>(["Groceries", "Gas"]);

type Profile = {
  personName: string;
  payFrequency: PayFrequency;
};

type EntryStatus = {
  pending: boolean;
  posted: boolean;
};

type BudgetItem = EntryStatus & {
  id: number;
  date: string;
  description: string;
  amount: string;
  category?: ExpenseCategory;
  fundingSource?: string;
};

type ExpenseItem = EntryStatus & {
  id: number;
  date: string;
  description: string;
  amount: string;
  category: ExpenseCategory;
  fundingSource?: string;
};

type CreditCardCharge = EntryStatus & {
  id: number;
  date: string;
  description: string;
  amount: string;
  category: ExpenseCategory;
  addBackToAllowance: boolean;
};

type CreditCard = {
  id: number;
  name: string;
  paymentAmount: string;
  pointsBalance: string;
  includeInEndingBalance: boolean;
  charges: CreditCardCharge[];
};

type SavingsFund = {
  id: number;
  name: string;
  target: string;
  actual: string;
  used: string;
};

type PayPeriod = {
  id: number;
  name: string;
  year: string;
  startDate: string;
  endDate: string;
  incomeItems: BudgetItem[];
  expenseItems: ExpenseItem[];
  allowanceItems: BudgetItem[];
  groceriesItems: BudgetItem[];
  gasItems: BudgetItem[];
  creditCards: CreditCard[];
  savingsFunds: SavingsFund[];
};

type PayPeriodTemplate = {
  id: number;
  name: string;
  incomeItems: BudgetItem[];
  expenseItems: ExpenseItem[];
  allowanceItems: BudgetItem[];
  groceriesItems: BudgetItem[];
  gasItems: BudgetItem[];
  creditCards: CreditCard[];
  savingsFunds: SavingsFund[];
};

type SpendChartRow = {
  label: string;
  amount: number;
};

type ExternalBalance = {
  id: number;
  description: string;
  amount: string;
  asOfDate: string;
};

type AccountOption = {
  id: number;
  name: string;
};

type BudgetSnapshot = {
  nextId: number;
  profile: Profile;
  expenseCategories: ExpenseCategory[];
  templates: PayPeriodTemplate[];
  selectedTemplateId: string;
  payPeriods: PayPeriod[];
  activePayPeriodId: number;
  selectedYear: string;
  externalBalances: ExternalBalance[];
  includeSavingsInBalance: boolean;
};

type ConfirmState = {
  title: string;
  message: string;
  onConfirm: () => void;
} | null;

function toNumber(value: string): number {
  const parsed = parseFloat(String(value ?? "").replace(/,/g, "").trim());
  return Number.isFinite(parsed) ? parsed : 0;
}

function money(value: number): string {
  return value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function balanceColor(value: number): string {
  if (value > 0) return "#15803d";
  if (value === 0) return "#b45309";
  return "#b91c1c";
}

function postedAmount(amount: string, posted: boolean): number {
  return posted ? toNumber(amount) : 0;
}

function activeAmount(amount: string, entry: EntryStatus, includePending = false): number {
  if (entry.posted || (includePending && entry.pending)) {
    return toNumber(amount);
  }
  return 0;
}

function isBudgetExpense(item: ExpenseItem): boolean {
  return SPECIAL_BUDGET_CATEGORIES.has(item.category);
}

function createBudgetItem(
  id: number,
  description = "New Item",
  amount = "",
  date = "",
  pending = true,
  posted = false,
  category?: ExpenseCategory,
  fundingSource = CHECKING_SOURCE
): BudgetItem {
  return { id, date, description, amount, category, fundingSource, pending, posted };
}

function createExpenseItem(
  id: number,
  description = "New Expense",
  amount = "",
  category: ExpenseCategory = "Utilities",
  date = "",
  pending?: boolean,
  posted?: boolean,
  fundingSource = CHECKING_SOURCE
): ExpenseItem {
  const budgetRow = SPECIAL_BUDGET_CATEGORIES.has(category);
  return {
    id,
    date,
    description: budgetRow ? category : description,
    amount,
    category,
    fundingSource,
    pending: budgetRow ? false : pending ?? true,
    posted: budgetRow ? false : posted ?? false,
  };
}

function createCharge(
  id: number,
  description = "New Charge",
  amount = "",
  date = "",
  pending = true,
  posted = false,
  category: ExpenseCategory = "Credit Card"
): CreditCardCharge {
  return {
    id,
    date,
    description,
    amount,
    category,
    addBackToAllowance: false,
    pending,
    posted,
  };
}

function createCreditCard(id: number, defaultCategory: ExpenseCategory): CreditCard {
  return {
    id,
    name: "Card 1",
    paymentAmount: "",
    pointsBalance: "",
    includeInEndingBalance: false,
    charges: [createCharge(id * 1000 + 1, "New Charge", "", "", true, false, defaultCategory)],
  };
}

function createSavingsFund(id: number, name = "New Savings Item"): SavingsFund {
  return { id, name, target: "", actual: "", used: "" };
}

function createExternalBalance(id: number, description = "External Account", amount = "", asOfDate = ""): ExternalBalance {
  return { id, description, amount, asOfDate };
}

function normalizeExternalBalances(items: ExternalBalance[] | undefined, nextIdSource: () => number): ExternalBalance[] {
  const seen = new Set<number>();
  const rows = items?.length ? items : [createExternalBalance(nextIdSource())];
  return rows.map((item) => {
    const safeId = item.id && !seen.has(item.id) ? item.id : nextIdSource();
    seen.add(safeId);
    return {
      id: safeId,
      description: item.description ?? "External Account",
      amount: item.amount ?? "",
      asOfDate: item.asOfDate ?? "",
    };
  });
}

function currentYearValue() {
  return String(new Date().getFullYear());
}

function normalizeCreditCards(cards: CreditCard[] | undefined, nextIdSource: () => number, fallbackCategory: ExpenseCategory): CreditCard[] {
  const rows = cards?.length ? cards : [createCreditCard(nextIdSource(), fallbackCategory)];
  return rows.map((card) => ({
    ...card,
    name: card.name ?? "Card",
    paymentAmount: card.paymentAmount ?? "",
    pointsBalance: card.pointsBalance ?? "",
    includeInEndingBalance: Boolean((card as CreditCard & { includeInEndingBalance?: boolean }).includeInEndingBalance),
    charges: card.charges?.length ? card.charges : [createCharge(nextIdSource(), "New Charge", "", "", true, false, fallbackCategory)],
  }));
}

function cloneBudgetItems(items: BudgetItem[], startId: number) {
  let next = startId;
  const cloned = items.length
    ? items.map((item) => {
        const nextItem: BudgetItem = {
          ...item,
          id: next++,
        };
        return nextItem;
      })
    : [createBudgetItem(next++, "New Item")];
  return { items: cloned, nextId: next };
}

function cloneExpenseItems(items: ExpenseItem[], startId: number) {
  let next = startId;
  const cloned = items.length
    ? items.map((item) => ({
        ...item,
        id: next++,
        description: SPECIAL_BUDGET_CATEGORIES.has(item.category) ? item.category : item.description,
        pending: SPECIAL_BUDGET_CATEGORIES.has(item.category) ? false : item.pending,
        posted: SPECIAL_BUDGET_CATEGORIES.has(item.category) ? false : item.posted,
      }))
    : [
        createExpenseItem(next++, "Groceries", "", "Groceries"),
        createExpenseItem(next++, "Gas", "", "Gas"),
        createExpenseItem(next++, "New Expense", "", "Utilities"),
      ];
  return { items: cloned, nextId: next };
}

function cloneCreditCards(cards: CreditCard[], startId: number, fallbackCategory: ExpenseCategory) {
  let next = startId;
  const cloned = cards.length
    ? cards.map((card) => ({
        ...card,
        id: next++,
        charges: card.charges.length
          ? card.charges.map((charge) => ({ ...charge, id: next++ }))
          : [createCharge(next++, "New Charge", "", "", true, false, fallbackCategory)],
      }))
    : [createCreditCard(next++, fallbackCategory)];
  return { cards: cloned, nextId: next };
}

function cloneSavingsFunds(funds: SavingsFund[], startId: number) {
  let next = startId;
  const cloned = funds.length
    ? funds.map((fund) => ({ ...fund, id: next++ }))
    : [createSavingsFund(next++)];
  return { funds: cloned, nextId: next };
}

function sectionTotal(items: BudgetItem[]): number {
  return items.reduce((sum, item) => sum + postedAmount(item.amount, item.posted), 0);
}

function budgetExpenseTotal(items: ExpenseItem[], category: ExpenseCategory): number {
  return items.reduce((sum, item) => sum + (item.category === category ? toNumber(item.amount) : 0), 0);
}

function regularExpenseTotal(items: ExpenseItem[]): number {
  return items.reduce((sum, item) => {
    if (isBudgetExpense(item)) return sum;
    return sum + postedAmount(item.amount, item.posted);
  }, 0);
}

function getTemplateSummaryName(name: string): string {
  return name.trim() || "Unnamed Template";
}

function ensureSpecialExpenseRows(items: ExpenseItem[], nextIdSource: () => number): ExpenseItem[] {
  let nextItems = [...items];
  if (!nextItems.some((item) => item.category === "Groceries")) {
    nextItems = [createExpenseItem(nextIdSource(), "Groceries", "", "Groceries"), ...nextItems];
  }
  if (!nextItems.some((item) => item.category === "Gas")) {
    nextItems = [createExpenseItem(nextIdSource(), "Gas", "", "Gas"), ...nextItems];
  }
  return nextItems.map((item) =>
    SPECIAL_BUDGET_CATEGORIES.has(item.category)
      ? { ...item, description: item.category, pending: false, posted: false }
      : item
  );
}

function cardSurfaceStyle(accent: string, tint: string): CSSProperties {
  return {
    background: tint,
    border: `1px solid ${accent}30`,
    borderRadius: 18,
    padding: 18,
    boxShadow: "0 12px 30px rgba(15, 23, 42, 0.06)",
  };
}

const inputStyle: CSSProperties = {
  padding: "8px 9px",
  borderRadius: 9,
  border: "1px solid #cbd5e1",
  background: "#ffffff",
  color: "#0f172a",
  fontSize: 12,
  outline: "none",
  width: "100%",
  boxSizing: "border-box",
};

const primaryButtonStyle: CSSProperties = {
  padding: "8px 12px",
  borderRadius: 9,
  border: "1px solid #2563eb",
  background: "#2563eb",
  color: "#ffffff",
  fontWeight: 700,
  cursor: "pointer",
  fontSize: 12,
};

const secondaryButtonStyle: CSSProperties = {
  padding: "8px 12px",
  borderRadius: 9,
  border: "1px solid #cbd5e1",
  background: "#ffffff",
  color: "#0f172a",
  fontWeight: 700,
  cursor: "pointer",
  fontSize: 12,
};

const compactHeaderStyle: CSSProperties = {
  fontSize: 11,
  color: "#64748b",
  fontWeight: 800,
  textTransform: "uppercase",
  letterSpacing: 0.3,
};

function categoryColor(category: string): string {
  const colors = ["#2563eb", "#7c3aed", "#0f766e", "#d97706", "#dc2626", "#0891b2", "#65a30d", "#db2777"];
  const key = Array.from(category).reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  return colors[key % colors.length];
}


function fundingSourceOptions(cards: CreditCard[]) {
  return [{ value: CHECKING_SOURCE, label: "Checking Acct / Allowance" }, ...cards.map((card, index) => ({ value: `card:${index}`, label: card.name || `Card ${index + 1}` }))];
}

function fundingSourceLabel(source: string | undefined, cards: CreditCard[]) {
  if (!source || source === CHECKING_SOURCE) return "Checking Acct / Allowance";
  if (source.startsWith("card:")) {
    const index = Number(source.split(":")[1]);
    return cards[index]?.name || `Card ${index + 1}`;
  }
  return "Checking Acct / Allowance";
}

function sectionInfoText(title: string) {
  const map: Record<string, string> = {
    "Income": "Use this section for paychecks and any income for the current pay period. Only posted amounts count toward Ending Balance. Date = when income landed. Description = source of income. Amount = dollar amount received. Pending = expected but not received yet. Posted = received and included in balances.",
    "Recurring Expenses": "Use this section for bills and other repeating expenses. Groceries and Gas rows here are budget placeholders only and do not affect Ending Balance by themselves. Date = due or paid date. Description = bill name. Category = spending category. Charged To = Checking Acct / Allowance or a card. Amount = bill amount. Pending = expected but not fully posted yet. Posted = completed and included in Ending Balance.",
    "Groceries": "The Groceries budget is pulled from the Groceries row in Recurring Expenses. Purchases entered here reduce Ending Balance only when posted. Date = purchase date. Description = store or note. Charged To = payment source. Amount = purchase amount. Pending = authorized but not fully posted. Posted = final amount included in Ending Balance.",
    "Gas": "The Gas budget is pulled from the Gas row in Recurring Expenses. Purchases entered here reduce Ending Balance only when posted. Date = purchase date. Description = station or note. Charged To = payment source. Amount = purchase amount. Pending = authorized but not fully posted. Posted = final amount included in Ending Balance.",
    "Checking Acct / Allowance": "This section tracks day-to-day discretionary spending from your checking account. Allowance Budget is the money left after income, recurring expenses, payments, savings actual, and reserved gas and grocery budgets. Category = the type of discretionary purchase. Pending = planned purchase. Posted = completed purchase that reduces Ending Balance.",
    "Credit Cards": "Use this section to track card balances without re-entering previous pay period balances. Previous Balance is carried forward automatically from the prior pay period. Manual Charges entered here reduce Ending Balance when pending or posted. Linked Charges are purchases entered in other sections and assigned to this card; they increase card balance but are not deducted from Ending Balance a second time. Payment Made reduces Ending Balance. Cash Back is a manual tracking field only. Cash Back is a manual tracking field only.",
    "Savings": "Use Savings to plan and track money you are accounting for inside this sheet. Target = planned amount. Actual = amount set aside this period. Used = amount pulled back out. Running Total = all prior Actual minus Used. Use the checkbox to optionally add the total running savings back into Ending Balance for checkbook-style balancing.",
    "External Account Balances": "Use this section to record balances from accounts that are not being balanced inside this tool, such as retirement, brokerage, HYSA, or other external accounts. Description = account name. Amount = current account balance. As Of = date the balance was captured. These rows feed the net worth snapshot only.",
    "Account Workspace": "Use Account Workspace to keep separate budget sets for different checking or family accounts. Switching the workspace loads a completely different saved budget. Profile Name is only a label for the current workspace.",
    "Templates": "Templates let you save a pay period setup and load it into a new pay period later. Saved templates include dollar amounts, rows, cards, and savings items from the time you saved the template.",
    "Pay Period": "Use this section to switch pay periods, set dates, and filter by year. A new pay period can be created from a blank setup or from the currently selected template.",
    "Expense Categories": "Add, select, and delete custom categories here. These categories appear in the Recurring Expenses, Checking Acct / Allowance, and credit card areas. Groceries and Gas stay protected because they drive their budget sections.",
    "Spending Breakdown": "This chart summarizes posted spending by category for the selected date range, even across multiple pay periods. It helps you compare spending across longer stretches of time.",
  };
  return map[title] || "Hover text can be edited later to explain how this section works.";
}

function InfoBadge({ text }: { text: string }) {
  return (
    <span title={text} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 20, height: 20, borderRadius: 999, background: "#e2e8f0", color: "#0f172a", fontSize: 12, fontWeight: 900, cursor: "help" }}>i</span>
  );
}

function TextInput({
  label,
  value,
  onChange,
  placeholder = "",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 13, fontWeight: 700 }}>
      <span>{label}</span>
      <input type="text" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} style={inputStyle} />
    </label>
  );
}

function SummaryPill({ title, value, color, subtitle }: { title: string; value: string; color?: string; subtitle?: string }) {
  return (
    <div style={{ borderRadius: 12, background: "#ffffff", border: "1px solid #e2e8f0", padding: "10px 12px", display: "grid", gap: 3, minHeight: 82, alignContent: "start" }}>
      <div style={{ fontSize: 10, color: "#64748b", fontWeight: 800, textTransform: "uppercase", letterSpacing: 0.3 }}>{title}</div>
      <div style={{ fontSize: 19, fontWeight: 900, color: color ?? "#0f172a", lineHeight: 1.1 }}>{value}</div>
      {subtitle ? <div style={{ fontSize: 10, color: "#64748b", lineHeight: 1.25 }}>{subtitle}</div> : null}
    </div>
  );
}

function ConfirmDialog({ confirmState, onCancel, onConfirm }: { confirmState: ConfirmState; onCancel: () => void; onConfirm: () => void }) {
  if (!confirmState) return null;
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(15, 23, 42, 0.48)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16, zIndex: 9999 }}>
      <div style={{ width: "min(100%, 430px)", background: "#ffffff", borderRadius: 18, border: "1px solid #e2e8f0", boxShadow: "0 24px 60px rgba(15, 23, 42, 0.20)", padding: 20 }}>
        <div style={{ fontSize: 20, fontWeight: 900, marginBottom: 8 }}>{confirmState.title}</div>
        <div style={{ color: "#475569", lineHeight: 1.5, marginBottom: 18 }}>{confirmState.message}</div>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
          <button type="button" onClick={onCancel} style={secondaryButtonStyle}>Cancel</button>
          <button type="button" onClick={onConfirm} style={{ ...primaryButtonStyle, background: "#dc2626", borderColor: "#dc2626" }}>Delete</button>
        </div>
      </div>
    </div>
  );
}

export default function BudgetCalculator() {
  const [nextId, setNextId] = useState(1000);
  const [profile, setProfile] = useState<Profile>({ personName: "", payFrequency: "monthly" });
  const [expenseCategories, setExpenseCategories] = useState<ExpenseCategory[]>(DEFAULT_EXPENSE_CATEGORIES);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [selectedCategoryForDelete, setSelectedCategoryForDelete] = useState<ExpenseCategory>(DEFAULT_EXPENSE_CATEGORIES[0]);
  const [templates, setTemplates] = useState<PayPeriodTemplate[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(DEFAULT_TEMPLATE_ID);
  const [externalBalances, setExternalBalances] = useState<ExternalBalance[]>([]);
  const [accounts, setAccounts] = useState<AccountOption[]>([{ id: 1, name: "Main Account" }]);
  const [activeAccountId, setActiveAccountId] = useState<number>(1);
  const [selectedYear, setSelectedYear] = useState<string>("all");
  const [accountSnapshots, setAccountSnapshots] = useState<Record<number, BudgetSnapshot>>({});
  const [confirmState, setConfirmState] = useState<ConfirmState>(null);
  const [includeSavingsInBalance, setIncludeSavingsInBalance] = useState(false);
  const [chartDateFrom, setChartDateFrom] = useState("");
  const [chartDateTo, setChartDateTo] = useState("");

  const defaultCardCategory = expenseCategories.find((category) => !SPECIAL_BUDGET_CATEGORIES.has(category)) || "Entertainment";

  function makeBlankPayPeriod(startId: number, name: string, year = currentYearValue()): { payPeriod: PayPeriod; next: number } {
    let next = startId;
    const payPeriod: PayPeriod = {
      id: next++,
      name,
      year,
      startDate: "",
      endDate: "",
      incomeItems: [createBudgetItem(next++, "Paycheck / Main Income", "")],
      expenseItems: [
        createExpenseItem(next++, "Groceries", "", "Groceries"),
        createExpenseItem(next++, "Gas", "", "Gas"),
        createExpenseItem(next++, "Rent / Mortgage", "", "Rent", "", true, false),
        createExpenseItem(next++, "Utilities", "", "Utilities", "", true, false),
      ],
      allowanceItems: [createBudgetItem(next++, "Allowance Purchase", "", "", true, false, defaultCardCategory)],
      groceriesItems: [createBudgetItem(next++, "Groceries Purchase")],
      gasItems: [createBudgetItem(next++, "Gas Purchase")],
      creditCards: [createCreditCard(next++, defaultCardCategory)],
      savingsFunds: [createSavingsFund(next++, "New Savings Item")],
    };
    return { payPeriod, next };
  }

  const [payPeriods, setPayPeriods] = useState<PayPeriod[]>(() => {
    const built = makeBlankPayPeriod(1, "Pay Period 1");
    built.payPeriod.incomeItems[0].amount = "6313.00";
    built.payPeriod.expenseItems.find((item) => item.category === "Groceries")!.amount = "600.00";
    built.payPeriod.expenseItems.find((item) => item.category === "Gas")!.amount = "250.00";
    const rent = built.payPeriod.expenseItems.find((item) => item.category === "Rent");
    if (rent) {
      rent.amount = "3500.00";
      rent.posted = true;
      rent.pending = false;
    }
    const utilities = built.payPeriod.expenseItems.find((item) => item.category === "Utilities");
    if (utilities) {
      utilities.amount = "400.00";
      utilities.posted = true;
      utilities.pending = false;
    }
    return [built.payPeriod];
  });
  const [activePayPeriodId, setActivePayPeriodId] = useState<number>(1);

  function getNextId(): number {
    const id = nextId;
    setNextId((prev) => prev + 1);
    return id;
  }

  function normalizePayPeriod(period: PayPeriod): PayPeriod {
    const ensureId = () => getNextId();
    const normalizedExpenseItems = ensureSpecialExpenseRows(period.expenseItems ?? [], ensureId);
    return {
      ...period,
      year: period.year || (period.startDate ? String(new Date(period.startDate).getFullYear()) : currentYearValue()),
      allowanceItems: (period as PayPeriod & { liberalSpendingItems?: BudgetItem[] }).allowanceItems ?? (period as PayPeriod & { liberalSpendingItems?: BudgetItem[] }).liberalSpendingItems ?? [createBudgetItem(ensureId(), "Allowance Purchase", "", "", true, false, defaultCardCategory)],
      groceriesItems: period.groceriesItems?.length ? period.groceriesItems : [createBudgetItem(ensureId(), "Groceries Purchase")],
      gasItems: period.gasItems?.length ? period.gasItems : [createBudgetItem(ensureId(), "Gas Purchase")],
      expenseItems: normalizedExpenseItems,
      creditCards: normalizeCreditCards(period.creditCards, ensureId, defaultCardCategory),
      savingsFunds: period.savingsFunds?.length ? period.savingsFunds : [createSavingsFund(ensureId())],
    };
  }

  function normalizeTemplate(template: PayPeriodTemplate): PayPeriodTemplate {
    let tempId = nextId + 50000;
    const localNext = () => tempId++;
    return {
      ...template,
      allowanceItems: (template as PayPeriodTemplate & { liberalSpendingItems?: BudgetItem[] }).allowanceItems ?? (template as PayPeriodTemplate & { liberalSpendingItems?: BudgetItem[] }).liberalSpendingItems ?? [createBudgetItem(localNext(), "Allowance Purchase", "", "", true, false, defaultCardCategory)],
      groceriesItems: template.groceriesItems?.length ? template.groceriesItems : [createBudgetItem(localNext(), "Groceries Purchase")],
      gasItems: template.gasItems?.length ? template.gasItems : [createBudgetItem(localNext(), "Gas Purchase")],
      expenseItems: ensureSpecialExpenseRows(template.expenseItems ?? [], localNext),
      creditCards: normalizeCreditCards(template.creditCards, localNext, defaultCardCategory),
      savingsFunds: template.savingsFunds?.length ? template.savingsFunds : [createSavingsFund(localNext())],
    };
  }

  function buildCurrentSnapshot(): BudgetSnapshot {
    return {
      nextId,
      profile,
      expenseCategories,
      templates,
      selectedTemplateId,
      payPeriods,
      activePayPeriodId,
      selectedYear,
      externalBalances,
      includeSavingsInBalance,
    };
  }

  function seedSnapshot(): BudgetSnapshot {
    const built = makeBlankPayPeriod(1, "Pay Period 1", currentYearValue());
    built.payPeriod.incomeItems[0].amount = "6313.00";
    const groceries = built.payPeriod.expenseItems.find((item) => item.category === "Groceries");
    const gas = built.payPeriod.expenseItems.find((item) => item.category === "Gas");
    const rent = built.payPeriod.expenseItems.find((item) => item.category === "Rent");
    const utilities = built.payPeriod.expenseItems.find((item) => item.category === "Utilities");
    if (groceries) groceries.amount = "600.00";
    if (gas) gas.amount = "250.00";
    if (rent) { rent.amount = "3500.00"; rent.posted = true; rent.pending = false; }
    if (utilities) { utilities.amount = "400.00"; utilities.posted = true; utilities.pending = false; }
    return {
      nextId: built.next,
      profile: { personName: "", payFrequency: "monthly" },
      expenseCategories: [...DEFAULT_EXPENSE_CATEGORIES],
      templates: [],
      selectedTemplateId: DEFAULT_TEMPLATE_ID,
      payPeriods: [built.payPeriod],
      activePayPeriodId: built.payPeriod.id,
      selectedYear: currentYearValue(),
      externalBalances: [createExternalBalance(built.next, "Retirement Account", "", "")],
      includeSavingsInBalance: false,
    };
  }

  function loadSnapshot(snapshot: BudgetSnapshot) {
    setNextId(snapshot.nextId);
    setProfile(snapshot.profile);
    setExpenseCategories(snapshot.expenseCategories?.length ? snapshot.expenseCategories : [...DEFAULT_EXPENSE_CATEGORIES]);
    setTemplates((snapshot.templates ?? []).map((template) => normalizeTemplate(template)));
    setSelectedTemplateId(snapshot.selectedTemplateId || DEFAULT_TEMPLATE_ID);
    setPayPeriods((snapshot.payPeriods?.length ? snapshot.payPeriods : seedSnapshot().payPeriods).map((period) => normalizePayPeriod(period)));
    setActivePayPeriodId(snapshot.activePayPeriodId || snapshot.payPeriods?.[0]?.id || seedSnapshot().payPeriods[0].id);
    setSelectedYear(snapshot.selectedYear || currentYearValue());
    setExternalBalances(normalizeExternalBalances(snapshot.externalBalances, () => getNextId()));
    setIncludeSavingsInBalance(Boolean(snapshot.includeSavingsInBalance));
    const categories = snapshot.expenseCategories?.length ? snapshot.expenseCategories : [...DEFAULT_EXPENSE_CATEGORIES];
    setSelectedCategoryForDelete(categories[0] ?? "Groceries");
  }

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const snapshot = seedSnapshot();
      setAccounts([{ id: 1, name: "Main Account" }]);
      setActiveAccountId(1);
      setAccountSnapshots({ 1: snapshot });
      loadSnapshot(snapshot);
      return;
    }
    try {
      const parsed = JSON.parse(raw) as {
        accounts?: AccountOption[];
        activeAccountId?: number;
        accountSnapshots?: Record<number, BudgetSnapshot>;
        nextId?: number;
        profile?: Profile;
        payPeriods?: PayPeriod[];
        activePayPeriodId?: number;
        templates?: PayPeriodTemplate[];
        selectedTemplateId?: string;
        expenseCategories?: ExpenseCategory[];
        includeSavingsInBalance?: boolean;
      };
      if (parsed.accounts && parsed.accountSnapshots) {
        const nextAccounts = parsed.accounts.length ? parsed.accounts : [{ id: 1, name: "Main Account" }];
        const nextActive = parsed.activeAccountId && nextAccounts.some((account) => account.id === parsed.activeAccountId) ? parsed.activeAccountId : nextAccounts[0].id;
        setAccounts(nextAccounts);
        setActiveAccountId(nextActive);
        setAccountSnapshots(parsed.accountSnapshots);
        const snapshot = parsed.accountSnapshots[nextActive] ?? seedSnapshot();
        loadSnapshot(snapshot);
      } else {
        const fallback = seedSnapshot();
        if (parsed.nextId) fallback.nextId = parsed.nextId;
        if (parsed.profile) fallback.profile = parsed.profile;
        if (parsed.expenseCategories?.length) fallback.expenseCategories = parsed.expenseCategories;
        if (parsed.templates) fallback.templates = parsed.templates.map((template) => normalizeTemplate(template));
        if (parsed.selectedTemplateId) fallback.selectedTemplateId = parsed.selectedTemplateId;
        if (parsed.payPeriods?.length) fallback.payPeriods = parsed.payPeriods.map((period) => normalizePayPeriod(period));
        if (parsed.activePayPeriodId) fallback.activePayPeriodId = parsed.activePayPeriodId;
        if (parsed.includeSavingsInBalance) fallback.includeSavingsInBalance = parsed.includeSavingsInBalance;
        fallback.selectedYear = fallback.payPeriods[0]?.year || currentYearValue();
        setAccounts([{ id: 1, name: "Main Account" }]);
        setActiveAccountId(1);
        setAccountSnapshots({ 1: fallback });
        loadSnapshot(fallback);
      }
    } catch {
      const snapshot = seedSnapshot();
      setAccounts([{ id: 1, name: "Main Account" }]);
      setActiveAccountId(1);
      setAccountSnapshots({ 1: snapshot });
      loadSnapshot(snapshot);
    }
  }, []);

  useEffect(() => {
    const snapshot = buildCurrentSnapshot();
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ accounts, activeAccountId, accountSnapshots: { ...accountSnapshots, [activeAccountId]: snapshot } }));
  }, [nextId, profile, payPeriods, activePayPeriodId, templates, selectedTemplateId, expenseCategories, accounts, activeAccountId, accountSnapshots, selectedYear, externalBalances, includeSavingsInBalance]);

  useEffect(() => {
    if (!expenseCategories.includes(selectedCategoryForDelete)) {
      setSelectedCategoryForDelete(expenseCategories[0] ?? "Groceries");
    }
  }, [expenseCategories, selectedCategoryForDelete]);

  const availableYears = useMemo(() => Array.from(new Set(payPeriods.map((period) => period.year || currentYearValue()))).sort((a, b) => Number(b) - Number(a)), [payPeriods]);
  const filteredPayPeriods = useMemo(() => (selectedYear === "all" ? payPeriods : payPeriods.filter((period) => (period.year || currentYearValue()) === selectedYear)), [payPeriods, selectedYear]);
  const activeIndex = useMemo(() => payPeriods.findIndex((period) => period.id === activePayPeriodId), [payPeriods, activePayPeriodId]);
  const activePeriod = activeIndex >= 0 ? payPeriods[activeIndex] : payPeriods[0];

  useEffect(() => {
    if (filteredPayPeriods.length && !filteredPayPeriods.some((period) => period.id === activePayPeriodId)) {
      setActivePayPeriodId(filteredPayPeriods[0].id);
    }
  }, [filteredPayPeriods, activePayPeriodId]);

  function updateActivePeriod(updater: (period: PayPeriod) => PayPeriod) {
    setPayPeriods((prev) => prev.map((period) => (period.id === activePayPeriodId ? updater(period) : period)));
  }

  function updatePeriodMeta(periodId: number, field: "name" | "startDate" | "endDate" | "year", value: string) {
    setPayPeriods((prev) => prev.map((period) => {
      if (period.id !== periodId) return period;
      const nextPeriod = { ...period, [field]: value };
      if (field === "startDate" && value) nextPeriod.year = String(new Date(value).getFullYear());
      return nextPeriod;
    }));
  }

  function requestConfirmation(title: string, message: string, onConfirm: () => void) {
    setConfirmState({ title, message, onConfirm });
  }

  function switchToAccount(accountId: number) {
    const snapshot = buildCurrentSnapshot();
    const nextSnapshots = { ...accountSnapshots, [activeAccountId]: snapshot };
    setAccountSnapshots(nextSnapshots);
    setActiveAccountId(accountId);
    loadSnapshot(nextSnapshots[accountId] ?? seedSnapshot());
  }

  function addAccountWorkspace() {
    const name = window.prompt("Name for the new account workspace?")?.trim();
    if (!name) return;
    const accountId = Date.now();
    const snapshot = seedSnapshot();
    setAccounts((prev) => [...prev, { id: accountId, name }]);
    setAccountSnapshots((prev) => ({ ...prev, [activeAccountId]: buildCurrentSnapshot(), [accountId]: snapshot }));
    setActiveAccountId(accountId);
    loadSnapshot(snapshot);
  }

  function renameActiveAccount(name: string) {
    setAccounts((prev) => prev.map((account) => (account.id === activeAccountId ? { ...account, name } : account)));
  }

  function deleteActiveAccount() {
    if (accounts.length <= 1) return;
    const currentName = accounts.find((account) => account.id === activeAccountId)?.name || "this account";
    requestConfirmation("Delete account workspace?", `This will permanently remove ${currentName} and all of its budget data.`, () => {
      const nextAccounts = accounts.filter((account) => account.id !== activeAccountId);
      const nextActive = nextAccounts[0].id;
      const nextSnapshots = { ...accountSnapshots, [activeAccountId]: buildCurrentSnapshot() };
      delete nextSnapshots[activeAccountId];
      setAccounts(nextAccounts);
      setAccountSnapshots(nextSnapshots);
      setActiveAccountId(nextActive);
      loadSnapshot(nextSnapshots[nextActive] ?? seedSnapshot());
      setConfirmState(null);
    });
  }

  function addExpenseCategory() {
    const trimmed = newCategoryName.trim();
    if (!trimmed) return;
    if (expenseCategories.some((category) => category.toLowerCase() === trimmed.toLowerCase())) {
      setNewCategoryName("");
      return;
    }
    setExpenseCategories((prev) => [...prev, trimmed]);
    setSelectedCategoryForDelete(trimmed);
    setNewCategoryName("");
  }

  function removeExpenseCategory(categoryToDelete: string) {
    if (expenseCategories.length <= 1) return;
    if (SPECIAL_BUDGET_CATEGORIES.has(categoryToDelete)) return;
    const fallbackCategory = expenseCategories.find((category) => category !== categoryToDelete && !SPECIAL_BUDGET_CATEGORIES.has(category)) ?? "Utilities";

    requestConfirmation(
      "Delete category?",
      `This will remove the ${categoryToDelete} category and reassign any items using it to ${fallbackCategory}.`,
      () => {
        setExpenseCategories((prev) => prev.filter((category) => category !== categoryToDelete));
        setSelectedCategoryForDelete(fallbackCategory);
        setPayPeriods((prev) =>
          prev.map((period) => ({
            ...period,
            expenseItems: period.expenseItems.map((item) => (item.category === categoryToDelete ? { ...item, category: fallbackCategory } : item)),
            allowanceItems: period.allowanceItems.map((item) => (item.category === categoryToDelete ? { ...item, category: fallbackCategory } : item)),
            creditCards: period.creditCards.map((card) => ({
              ...card,
              charges: card.charges.map((charge) => (charge.category === categoryToDelete ? { ...charge, category: fallbackCategory } : charge)),
            })),
          }))
        );
        setConfirmState(null);
      }
    );
  }

  function buildPayPeriodFromTemplate(template: PayPeriodTemplate, startId: number, name: string, year = currentYearValue()): { payPeriod: PayPeriod; next: number } {
    let workingId = startId;
    const incomeClone = cloneBudgetItems(template.incomeItems, workingId);
    workingId = incomeClone.nextId;
    const expenseClone = cloneExpenseItems(template.expenseItems, workingId);
    workingId = expenseClone.nextId;
    const allowanceClone = cloneBudgetItems(template.allowanceItems, workingId);
    workingId = allowanceClone.nextId;
    const groceriesClone = cloneBudgetItems(template.groceriesItems, workingId);
    workingId = groceriesClone.nextId;
    const gasClone = cloneBudgetItems(template.gasItems, workingId);
    workingId = gasClone.nextId;
    const cardsClone = cloneCreditCards(template.creditCards, workingId, defaultCardCategory);
    workingId = cardsClone.nextId;
    const savingsClone = cloneSavingsFunds(template.savingsFunds, workingId);
    workingId = savingsClone.nextId;

    const payPeriod: PayPeriod = {
      id: workingId++,
      name,
      year,
      startDate: "",
      endDate: "",
      incomeItems: incomeClone.items,
      expenseItems: expenseClone.items,
      allowanceItems: allowanceClone.items,
      groceriesItems: groceriesClone.items,
      gasItems: gasClone.items,
      creditCards: cardsClone.cards,
      savingsFunds: savingsClone.funds,
    };
    return { payPeriod, next: workingId };
  }

  function addPayPeriod() {
    const newName = `Pay Period ${payPeriods.length + 1}`;
    const template = templates.find((item) => String(item.id) === selectedTemplateId);
    const periodYear = selectedYear === "all" ? currentYearValue() : selectedYear;
    const built = selectedTemplateId !== DEFAULT_TEMPLATE_ID && template ? buildPayPeriodFromTemplate(template, nextId, newName, periodYear) : makeBlankPayPeriod(nextId, newName, periodYear);
    built.payPeriod.year = periodYear;
    setNextId(built.next);
    setPayPeriods((prev) => [...prev, built.payPeriod]);
    setActivePayPeriodId(built.payPeriod.id);
  }

  function removeActivePayPeriod() {
    if (payPeriods.length <= 1) return;
    requestConfirmation("Delete pay period?", `This will permanently remove ${activePeriod.name}.`, () => {
      const currentIndex = payPeriods.findIndex((p) => p.id === activePayPeriodId);
      const nextPeriods = payPeriods.filter((p) => p.id !== activePayPeriodId);
      setPayPeriods(nextPeriods);
      setActivePayPeriodId(nextPeriods[Math.max(0, currentIndex - 1)].id);
      setConfirmState(null);
    });
  }

  function saveCurrentAsTemplate() {
    const templateName = window.prompt("Template name?");
    if (!templateName) return;
    const template: PayPeriodTemplate = {
      id: getNextId(),
      name: getTemplateSummaryName(templateName),
      incomeItems: activePeriod.incomeItems.map((item) => ({ ...item })),
      expenseItems: activePeriod.expenseItems.map((item) => ({ ...item })),
      allowanceItems: activePeriod.allowanceItems.map((item) => ({ ...item })),
      groceriesItems: activePeriod.groceriesItems.map((item) => ({ ...item })),
      gasItems: activePeriod.gasItems.map((item) => ({ ...item })),
      creditCards: activePeriod.creditCards.map((card) => ({
        ...card,
        charges: card.charges.map((charge) => ({ ...charge })),
      })),
      savingsFunds: activePeriod.savingsFunds.map((fund) => ({ ...fund })),
    };
    setTemplates((prev) => [...prev, template]);
    setSelectedTemplateId(String(template.id));
  }

  function deleteSelectedTemplate() {
    if (selectedTemplateId === DEFAULT_TEMPLATE_ID) return;
    const templateName = templates.find((template) => String(template.id) === selectedTemplateId)?.name ?? "this template";
    requestConfirmation("Delete template?", `This will permanently remove ${templateName}.`, () => {
      setTemplates((prev) => prev.filter((template) => String(template.id) !== selectedTemplateId));
      setSelectedTemplateId(DEFAULT_TEMPLATE_ID);
      setConfirmState(null);
    });
  }

  function updateEntryStatus<T extends EntryStatus>(entry: T, field: StatusField, checked: boolean): T {
    if (field === "pending") {
      return { ...entry, pending: checked, posted: checked ? false : entry.posted };
    }
    return { ...entry, posted: checked, pending: checked ? false : entry.pending };
  }

  function updateBudgetItem(section: ItemSectionKey, itemId: number, field: "date" | "description" | "amount" | "category" | "fundingSource", value: string) {
    updateActivePeriod((period) => ({
      ...period,
      [section]: period[section].map((item) => (item.id === itemId ? { ...item, [field]: value } : item)),
    }));
  }

  function updateBudgetItemStatus(section: ItemSectionKey, itemId: number, field: StatusField, checked: boolean) {
    updateActivePeriod((period) => ({
      ...period,
      [section]: period[section].map((item) => (item.id === itemId ? updateEntryStatus(item, field, checked) : item)),
    }));
  }

  function addBudgetItem(section: ItemSectionKey, defaultDescription: string) {
    const id = getNextId();
    updateActivePeriod((period) => ({
      ...period,
      [section]: [...period[section], createBudgetItem(id, defaultDescription, "", "", true, false, section === "allowanceItems" ? defaultCardCategory : undefined, CHECKING_SOURCE)],
    }));
  }

  function removeBudgetItem(section: ItemSectionKey, itemId: number, label: string) {
    requestConfirmation("Delete item?", `This will permanently remove the selected ${label}.`, () => {
      updateActivePeriod((period) => {
        if (period[section].length <= 1) return period;
        return { ...period, [section]: period[section].filter((item) => item.id !== itemId) };
      });
      setConfirmState(null);
    });
  }

  function updateExpenseItem(itemId: number, field: "date" | "description" | "amount" | "category" | "fundingSource", value: string) {
    updateActivePeriod((period) => ({
      ...period,
      expenseItems: period.expenseItems.map((item) => {
        if (item.id !== itemId) return item;
        if (field === "category") {
          const nextCategory = value;
          const budgetRow = SPECIAL_BUDGET_CATEGORIES.has(nextCategory);
          return {
            ...item,
            category: nextCategory,
            description: budgetRow ? nextCategory : item.description,
            fundingSource: budgetRow ? CHECKING_SOURCE : item.fundingSource,
            pending: budgetRow ? false : item.pending,
            posted: budgetRow ? false : item.posted,
          };
        }
        if (field === "description" && SPECIAL_BUDGET_CATEGORIES.has(item.category)) {
          return item;
        }
        return { ...item, [field]: value };
      }),
    }));
  }

  function updateExpenseStatus(itemId: number, field: StatusField, checked: boolean) {
    updateActivePeriod((period) => ({
      ...period,
      expenseItems: period.expenseItems.map((item) => {
        if (item.id !== itemId || isBudgetExpense(item)) return item;
        return updateEntryStatus(item, field, checked);
      }),
    }));
  }

  function addExpenseItem() {
    const id = getNextId();
    updateActivePeriod((period) => ({
      ...period,
      expenseItems: [...period.expenseItems, createExpenseItem(id, "New Expense", "", defaultCardCategory)],
    }));
  }

  function removeExpenseItem(itemId: number) {
    requestConfirmation("Delete expense?", "This will permanently remove the selected expense.", () => {
      updateActivePeriod((period) => {
        const target = period.expenseItems.find((item) => item.id === itemId);
        if (!target) return period;
        if (SPECIAL_BUDGET_CATEGORIES.has(target.category) && period.expenseItems.filter((item) => item.category === target.category).length <= 1) {
          return period;
        }
        if (period.expenseItems.length <= 1) return period;
        return { ...period, expenseItems: period.expenseItems.filter((item) => item.id !== itemId) };
      });
      setConfirmState(null);
    });
  }

  function updateCardName(cardId: number, value: string) {
    updateActivePeriod((period) => ({ ...period, creditCards: period.creditCards.map((card) => (card.id === cardId ? { ...card, name: value } : card)) }));
  }

  function updateCardPayment(cardId: number, value: string) {
    updateActivePeriod((period) => ({ ...period, creditCards: period.creditCards.map((card) => (card.id === cardId ? { ...card, paymentAmount: value } : card)) }));
  }

  function updateCardPoints(cardId: number, value: string) {
    updateActivePeriod((period) => ({ ...period, creditCards: period.creditCards.map((card) => (card.id === cardId ? { ...card, pointsBalance: value } : card)) }));
  }

  function updateCardIncludeInEndingBalance(cardId: number, checked: boolean) {
    updateActivePeriod((period) => ({
      ...period,
      creditCards: period.creditCards.map((card) => (card.id === cardId ? { ...card, includeInEndingBalance: checked } : card)),
    }));
  }


  function addCreditCard() {
    const id = getNextId();
    updateActivePeriod((period) => ({ ...period, creditCards: [...period.creditCards, createCreditCard(id, defaultCardCategory)] }));
  }

  function removeCard(cardId: number) {
    requestConfirmation("Delete credit card?", "This will permanently remove the selected credit card and its charges.", () => {
      updateActivePeriod((period) => ({
        ...period,
        creditCards: period.creditCards.length <= 1 ? period.creditCards : period.creditCards.filter((card) => card.id !== cardId),
      }));
      setConfirmState(null);
    });
  }

  function addCharge(cardId: number) {
    const chargeId = getNextId();
    updateActivePeriod((period) => ({
      ...period,
      creditCards: period.creditCards.map((card) =>
        card.id === cardId ? { ...card, charges: [...card.charges, createCharge(chargeId, "New Charge", "", "", true, false, defaultCardCategory)] } : card
      ),
    }));
  }

  function updateCharge(cardId: number, chargeId: number, field: "date" | "description" | "amount" | "category" | "addBackToAllowance", value: string | boolean) {
    updateActivePeriod((period) => ({
      ...period,
      creditCards: period.creditCards.map((card) =>
        card.id === cardId
          ? { ...card, charges: card.charges.map((charge) => (charge.id === chargeId ? { ...charge, [field]: value } : charge)) }
          : card
      ),
    }));
  }

  function updateChargeStatus(cardId: number, chargeId: number, field: StatusField, checked: boolean) {
    updateActivePeriod((period) => ({
      ...period,
      creditCards: period.creditCards.map((card) =>
        card.id === cardId
          ? { ...card, charges: card.charges.map((charge) => (charge.id === chargeId ? updateEntryStatus(charge, field, checked) : charge)) }
          : card
      ),
    }));
  }

  function removeCharge(cardId: number, chargeId: number) {
    requestConfirmation("Delete charge?", "This will permanently remove the selected charge.", () => {
      updateActivePeriod((period) => ({
        ...period,
        creditCards: period.creditCards.map((card) => {
          if (card.id !== cardId) return card;
          return { ...card, charges: card.charges.length <= 1 ? card.charges : card.charges.filter((charge) => charge.id !== chargeId) };
        }),
      }));
      setConfirmState(null);
    });
  }

  function updateSavingsFund(fundId: number, field: "name" | "target" | "actual" | "used", value: string) {
    const currentFundIndex = activePeriod.savingsFunds.findIndex((fund) => fund.id === fundId);
    if (currentFundIndex < 0) return;
    if (field === "name" || field === "target") {
      setPayPeriods((prev) =>
        prev.map((period, periodIndex) => {
          if (periodIndex < activeIndex) return period;
          if (!period.savingsFunds[currentFundIndex]) return period;
          return {
            ...period,
            savingsFunds: period.savingsFunds.map((fund, fundIndex) => (fundIndex === currentFundIndex ? { ...fund, [field]: value } : fund)),
          };
        })
      );
      return;
    }
    updateActivePeriod((period) => ({ ...period, savingsFunds: period.savingsFunds.map((fund) => (fund.id === fundId ? { ...fund, [field]: value } : fund)) }));
  }

  function addSavingsFund() {
    const id = getNextId();
    setPayPeriods((prev) =>
      prev.map((period, periodIndex) => {
        if (periodIndex < activeIndex) return period;
        return { ...period, savingsFunds: [...period.savingsFunds, createSavingsFund(id + periodIndex + 1, "New Savings Item")] };
      })
    );
  }

  function removeSavingsFund(fundId: number) {
    const currentFundIndex = activePeriod.savingsFunds.findIndex((fund) => fund.id === fundId);
    if (currentFundIndex < 0) return;
    requestConfirmation("Delete savings item?", "This will remove the selected savings item from this and future pay periods.", () => {
      setPayPeriods((prev) =>
        prev.map((period, periodIndex) => {
          if (periodIndex < activeIndex) return period;
          const nextFunds = period.savingsFunds.filter((_fund, idx) => idx !== currentFundIndex);
          return { ...period, savingsFunds: nextFunds.length ? nextFunds : period.savingsFunds };
        })
      );
      setConfirmState(null);
    });
  }

  function moveSavingsFund(direction: "up" | "down", fundIndex: number) {
    setPayPeriods((prev) =>
      prev.map((period, periodIndex) => {
        if (periodIndex < activeIndex) return period;
        const items = [...period.savingsFunds];
        const swapIndex = direction === "up" ? fundIndex - 1 : fundIndex + 1;
        if (swapIndex < 0 || swapIndex >= items.length) return period;
        [items[fundIndex], items[swapIndex]] = [items[swapIndex], items[fundIndex]];
        return { ...period, savingsFunds: items };
      })
    );
  }

  function updateExternalBalance(itemId: number, field: "description" | "amount" | "asOfDate", value: string) {
    setExternalBalances((prev) => prev.map((item) => (item.id === itemId ? { ...item, [field]: value } : item)));
  }

  function addExternalBalance() {
    const id = getNextId();
    setExternalBalances((prev) => [...prev, createExternalBalance(id)]);
  }

  function removeExternalBalance(itemId: number) {
    requestConfirmation("Delete external balance?", "This will permanently remove the selected external balance row.", () => {
      setExternalBalances((prev) => (prev.length <= 1 ? prev : prev.filter((item) => item.id !== itemId)));
      setConfirmState(null);
    });
  }

  function resetAll() {
    requestConfirmation("Reset all app data?", "This will clear all pay periods, templates, and custom categories saved in this browser.", () => {
      localStorage.removeItem(STORAGE_KEY);
      window.location.reload();
    });
  }

  function getSavingsRunningTotal(periodIndex: number, fundIndex: number): number {
    let total = 0;
    for (let i = 0; i <= periodIndex; i += 1) {
      const fund = payPeriods[i]?.savingsFunds[fundIndex];
      if (!fund) continue;
      total += toNumber(fund.actual) - toNumber(fund.used);
    }
    return total;
  }

  const calculationsByPeriod = useMemo(() => {
    const results: Array<{
      totalIncome: number;
      totalExpenses: number;
      groceriesBudget: number;
      gasBudget: number;
      allowanceBudget: number;
      allowanceRemaining: number;
      totalAllowanceSpent: number;
      totalGroceriesSpent: number;
      totalGasSpent: number;
      totalCreditCardCharges: number;
      totalCardAddBacks: number;
      totalCardPayments: number;
      totalCardRemaining: number;
      totalSavingsActual: number;
      totalSavingsUsed: number;
      totalSavingsTarget: number;
      totalSavingsRunning: number;
      totalCashBack: number;
      previousBalance: number;
      baseBalance: number;
      endingBalance: number;
      cardDetails: Array<CreditCard & {
        manualCharges: number;
        linkedCharges: number;
        addBackAmount: number;
        paymentAmountNumber: number;
        previousBalance: number;
        totalBalance: number;
        linkedRows: Array<{ source: string; description: string; amount: number; date: string }>;
      }>;
      savingsDetails: Array<SavingsFund & { targetNumber: number; actualNumber: number; usedNumber: number; total: number; difference: number; percent: number }>;
      spendChartRows: SpendChartRow[];
    }> = [];

    payPeriods.forEach((period, periodIndex) => {
      const totalIncome = sectionTotal(period.incomeItems);
      const totalExpenses = regularExpenseTotal(period.expenseItems);
      const groceriesBudget = budgetExpenseTotal(period.expenseItems, "Groceries");
      const gasBudget = budgetExpenseTotal(period.expenseItems, "Gas");
      const totalAllowanceSpent = sectionTotal(period.allowanceItems);
      const totalGroceriesSpent = sectionTotal(period.groceriesItems);
      const totalGasSpent = sectionTotal(period.gasItems);
      const previousCardDetails = periodIndex === 0 ? [] : results[periodIndex - 1].cardDetails;

      const cardDetails = period.creditCards.map((card, cardIndex) => {
        const manualCharges = card.charges.reduce((sum, charge) => sum + activeAmount(charge.amount, charge, true), 0);
        const addBackAmount = card.charges.reduce((sum, charge) => sum + ((charge.posted || charge.pending) && charge.addBackToAllowance ? toNumber(charge.amount) : 0), 0);
        const paymentAmountNumber = toNumber(card.paymentAmount);
        const linkedRows: Array<{ source: string; description: string; amount: number; date: string }> = [];

        period.expenseItems.forEach((item) => {
          const amount = postedAmount(item.amount, item.posted);
          if (!isBudgetExpense(item) && amount > 0 && item.fundingSource === `card:${cardIndex}`) {
            linkedRows.push({ source: "Recurring Expenses", description: item.description, amount, date: item.date });
          }
        });
        period.groceriesItems.forEach((item) => {
          const amount = postedAmount(item.amount, item.posted);
          if (amount > 0 && item.fundingSource === `card:${cardIndex}`) {
            linkedRows.push({ source: "Groceries", description: item.description, amount, date: item.date });
          }
        });
        period.gasItems.forEach((item) => {
          const amount = postedAmount(item.amount, item.posted);
          if (amount > 0 && item.fundingSource === `card:${cardIndex}`) {
            linkedRows.push({ source: "Gas", description: item.description, amount, date: item.date });
          }
        });

        const linkedCharges = linkedRows.reduce((sum, row) => sum + row.amount, 0);
        const previousBalance = previousCardDetails[cardIndex]?.totalBalance ?? 0;
        const totalBalance = previousBalance + manualCharges + linkedCharges - paymentAmountNumber;

        return { ...card, manualCharges, linkedCharges, addBackAmount, paymentAmountNumber, previousBalance, totalBalance, linkedRows };
      });

      const totalCreditCardCharges = cardDetails.reduce((sum, card) => sum + card.manualCharges, 0);
      const totalCardAddBacks = cardDetails.reduce((sum, card) => sum + (card.includeInEndingBalance ? card.totalBalance : 0), 0);
      const totalCardPayments = cardDetails.reduce((sum, card) => sum + card.paymentAmountNumber, 0);
      const totalCardRemaining = cardDetails.reduce((sum, card) => sum + card.totalBalance, 0);

      const savingsDetails = period.savingsFunds.map((fund, fundIndex) => {
        const targetNumber = toNumber(fund.target);
        const actualNumber = toNumber(fund.actual);
        const usedNumber = toNumber(fund.used);
        const total = getSavingsRunningTotal(periodIndex, fundIndex);
        return {
          ...fund,
          targetNumber,
          actualNumber,
          usedNumber,
          total,
          difference: actualNumber - targetNumber,
          percent: targetNumber > 0 ? Math.min((actualNumber / targetNumber) * 100, 100) : actualNumber > 0 ? 100 : 0,
        };
      });
      const totalSavingsActual = savingsDetails.reduce((sum, fund) => sum + fund.actualNumber, 0);
      const totalSavingsUsed = savingsDetails.reduce((sum, fund) => sum + fund.usedNumber, 0);
      const totalSavingsTarget = savingsDetails.reduce((sum, fund) => sum + fund.targetNumber, 0);
      const totalSavingsRunning = savingsDetails.reduce((sum, fund) => sum + fund.total, 0);
      const totalCashBack = period.creditCards.reduce((sum, card) => sum + toNumber(card.pointsBalance), 0);
      const previousBalance = periodIndex === 0 ? 0 : results[periodIndex - 1].endingBalance;

      const baseBalance = previousBalance + totalIncome - totalExpenses - totalCreditCardCharges + totalCardAddBacks - totalCardPayments - totalSavingsActual;
      const allowanceBudget = baseBalance - groceriesBudget - gasBudget;
      const allowanceRemaining = allowanceBudget - totalAllowanceSpent;
      const endingBalance = baseBalance - totalAllowanceSpent - totalGroceriesSpent - totalGasSpent;

      const categoryMap = new Map<string, number>();
      period.expenseItems.forEach((item) => {
        if (isBudgetExpense(item)) return;
        const amount = postedAmount(item.amount, item.posted);
        if (amount > 0) categoryMap.set(item.category, (categoryMap.get(item.category) ?? 0) + amount);
      });
      period.allowanceItems.forEach((item) => {
        const amount = postedAmount(item.amount, item.posted);
        if (amount > 0) categoryMap.set(item.category || "Allowance", (categoryMap.get(item.category || "Allowance") ?? 0) + amount);
      });
      if (totalGroceriesSpent > 0) categoryMap.set("Groceries", (categoryMap.get("Groceries") ?? 0) + totalGroceriesSpent);
      if (totalGasSpent > 0) categoryMap.set("Gas", (categoryMap.get("Gas") ?? 0) + totalGasSpent);
      period.creditCards.forEach((card) => {
        card.charges.forEach((charge) => {
          const amount = activeAmount(charge.amount, charge, true);
          if (amount > 0) categoryMap.set(charge.category || "Credit Card", (categoryMap.get(charge.category || "Credit Card") ?? 0) + amount);
        });
      });
      if (totalSavingsActual > 0) categoryMap.set("Savings", (categoryMap.get("Savings") ?? 0) + totalSavingsActual);

      results.push({
        totalIncome,
        totalExpenses,
        groceriesBudget,
        gasBudget,
        allowanceBudget,
        allowanceRemaining,
        totalAllowanceSpent,
        totalGroceriesSpent,
        totalGasSpent,
        totalCreditCardCharges,
        totalCardAddBacks,
        totalCardPayments,
        totalCardRemaining,
        totalSavingsActual,
        totalSavingsUsed,
        totalSavingsTarget,
        totalSavingsRunning,
        totalCashBack,
        previousBalance,
        baseBalance,
        endingBalance,
        cardDetails,
        savingsDetails,
        spendChartRows: Array.from(categoryMap.entries()).map(([label, amount]) => ({ label, amount })).sort((a, b) => b.amount - a.amount),
      });
    });
    return results;
  }, [payPeriods]);

  const activeCalculations = calculationsByPeriod[activeIndex] ?? {
    totalIncome: 0,
    totalExpenses: 0,
    groceriesBudget: 0,
    gasBudget: 0,
    allowanceBudget: 0,
    allowanceRemaining: 0,
    totalAllowanceSpent: 0,
    totalGroceriesSpent: 0,
    totalGasSpent: 0,
    totalCreditCardCharges: 0,
    totalCardAddBacks: 0,
    totalCardPayments: 0,
    totalCardRemaining: 0,
    totalSavingsActual: 0,
    totalSavingsUsed: 0,
    totalSavingsTarget: 0,
    totalSavingsRunning: 0,
    totalCashBack: 0,
    previousBalance: 0,
    baseBalance: 0,
    endingBalance: 0,
    cardDetails: [],
    savingsDetails: [],
    spendChartRows: [],
  };

  const totalExternalBalances = useMemo(() => externalBalances.reduce((sum, item) => sum + toNumber(item.amount), 0), [externalBalances]);
  const displayedEndingBalance = activeCalculations.endingBalance + (includeSavingsInBalance ? activeCalculations.totalSavingsRunning : 0);
  const estimatedNetWorth = displayedEndingBalance + totalExternalBalances;

  const filteredSpendChartRows = useMemo(() => {
    const categoryMap = new Map<string, number>();
    const inRange = (date: string) => {
      if (chartDateFrom && (!date || date < chartDateFrom)) return false;
      if (chartDateTo && (!date || date > chartDateTo)) return false;
      return true;
    };

    payPeriods.forEach((period) => {
      period.expenseItems.forEach((item) => {
        if (isBudgetExpense(item)) return;
        const amount = postedAmount(item.amount, item.posted);
        if (amount > 0 && inRange(item.date)) categoryMap.set(item.category, (categoryMap.get(item.category) ?? 0) + amount);
      });
      period.allowanceItems.forEach((item) => {
        const amount = postedAmount(item.amount, item.posted);
        if (amount > 0 && inRange(item.date)) categoryMap.set(item.category || "Allowance", (categoryMap.get(item.category || "Allowance") ?? 0) + amount);
      });
      period.groceriesItems.forEach((item) => {
        const amount = postedAmount(item.amount, item.posted);
        if (amount > 0 && inRange(item.date)) categoryMap.set("Groceries", (categoryMap.get("Groceries") ?? 0) + amount);
      });
      period.gasItems.forEach((item) => {
        const amount = postedAmount(item.amount, item.posted);
        if (amount > 0 && inRange(item.date)) categoryMap.set("Gas", (categoryMap.get("Gas") ?? 0) + amount);
      });
      period.creditCards.forEach((card) => {
        card.charges.forEach((charge) => {
          const amount = postedAmount(charge.amount, charge.posted);
          if (amount > 0 && inRange(charge.date)) categoryMap.set(charge.category || "Credit Card", (categoryMap.get(charge.category || "Credit Card") ?? 0) + amount);
        });
      });
    });

    return Array.from(categoryMap.entries()).map(([label, amount]) => ({ label, amount })).sort((a, b) => b.amount - a.amount);
  }, [payPeriods, chartDateFrom, chartDateTo]);

  function downloadFile(filename: string, content: string, mimeType: string) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }

  function csvCell(value: string | number) {
    const text = String(value ?? "");
    return `"${text.replace(/"/g, '""')}"`;
  }

  function exportCurrentToCsv() {
    const rows: Array<Array<string | number>> = [];
    const pushRow = (...cols: Array<string | number>) => rows.push(cols);

    pushRow("Budget Calculator Export");
    pushRow("Profile", profile.personName || "");
    pushRow("Pay Period", activePeriod.name);
    pushRow("Year", activePeriod.year);
    pushRow("Start", activePeriod.startDate);
    pushRow("End", activePeriod.endDate);
    pushRow("Ending Balance", displayedEndingBalance.toFixed(2));
    pushRow();

    const addBudgetSection = (title: string, items: BudgetItem[]) => {
      pushRow(title);
      pushRow("Date", "Description", "Category", "Funding Source", "Amount", "Pending", "Posted");
      items.forEach((item) => pushRow(item.date, item.description, item.category || "", fundingSourceLabel(item.fundingSource, activePeriod.creditCards), item.amount, item.pending ? "Yes" : "", item.posted ? "Yes" : ""));
      pushRow();
    };

    pushRow("Recurring Expenses");
    pushRow("Date", "Description", "Category", "Charged To", "Amount", "Pending", "Posted");
    activePeriod.expenseItems.forEach((item) => pushRow(item.date, item.description, item.category, fundingSourceLabel(item.fundingSource, activePeriod.creditCards), item.amount, item.pending ? "Yes" : "", item.posted ? "Yes" : ""));
    pushRow();

    addBudgetSection("Income", activePeriod.incomeItems);
    addBudgetSection("Checking Acct / Allowance", activePeriod.allowanceItems);
    addBudgetSection("Groceries", activePeriod.groceriesItems);
    addBudgetSection("Gas", activePeriod.gasItems);

    pushRow("Credit Cards");
    pushRow("Card", "Payment Made", "Cash Back", "Previous Balance", "Manual Charges", "Linked Charges", "Total Balance");
    activeCalculations.cardDetails.forEach((card) => pushRow(card.name, card.paymentAmount, card.pointsBalance, card.previousBalance.toFixed(2), card.manualCharges.toFixed(2), card.linkedCharges.toFixed(2), card.totalBalance.toFixed(2)));
    pushRow();

    pushRow("Savings");
    pushRow("Name", "Target", "Actual", "Used", "Running Total");
    activeCalculations.savingsDetails.forEach((fund) => pushRow(fund.name, fund.target, fund.actual, fund.used, fund.total.toFixed(2)));
    pushRow();

    pushRow("External Account Balances");
    pushRow("Description", "Balance", "As Of");
    externalBalances.forEach((item) => pushRow(item.description, item.amount, item.asOfDate));

    const csv = rows.map((row) => row.map(csvCell).join(",")).join("\n");
    const safeName = (activePeriod.name || "pay-period").replace(/[^a-z0-9]+/gi, "-").replace(/(^-|-$)/g, "");
    downloadFile(`${safeName || "pay-period"}.csv`, csv, "text/csv;charset=utf-8;");
  }

  function exportCurrentToPdf() {
    const printWindow = window.open("", "_blank", "width=1000,height=800");
    if (!printWindow) return;
    const chartRows = filteredSpendChartRows.map((row) => `<tr><td style="padding:6px 8px;border:1px solid #dbe2ea;">${row.label}</td><td style="padding:6px 8px;border:1px solid #dbe2ea;text-align:right;">${money(row.amount)}</td></tr>`).join("");
    printWindow.document.write(`<!doctype html><html><head><title>Budget Export</title><style>body{font-family:Arial,sans-serif;padding:24px;color:#111827}h1,h2{margin:0 0 8px}table{border-collapse:collapse;width:100%;margin:12px 0 20px}th,td{font-size:12px}th{background:#f8fafc;text-align:left;padding:6px 8px;border:1px solid #dbe2ea}.meta{margin:4px 0 16px;color:#475569}.pill{display:inline-block;padding:8px 12px;border:1px solid #cbd5e1;border-radius:10px;margin:0 8px 8px 0}</style></head><body><h1>Budget Calculator Export</h1><div class="meta">${profile.personName || ""} • ${activePeriod.name} • ${activePeriod.startDate || ""} ${activePeriod.endDate ? `to ${activePeriod.endDate}` : ""}</div><div class="pill"><strong>Ending Balance:</strong> ${money(displayedEndingBalance)}</div><div class="pill"><strong>External Total:</strong> ${money(totalExternalBalances)}</div><div class="pill"><strong>Net Worth Snapshot:</strong> ${money(estimatedNetWorth)}</div><h2>Spending Breakdown${chartDateFrom || chartDateTo ? ` (${chartDateFrom || "start"} to ${chartDateTo || "end"})` : ""}</h2><table><thead><tr><th>Category</th><th>Amount</th></tr></thead><tbody>${chartRows || '<tr><td colspan="2" style="padding:8px;border:1px solid #dbe2ea;">No posted spending in range.</td></tr>'}</tbody></table></body></html>`);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  }

  function renderStatusChecks<T extends EntryStatus>(item: T, onChange: (field: StatusField, checked: boolean) => void) {
    const checkStyle: CSSProperties = { display: "flex", alignItems: "center", gap: 4, fontSize: 10, color: "#475569", minHeight: 34, whiteSpace: "nowrap" };
    return (
      <>
        <label style={checkStyle}>
          <input type="checkbox" checked={item.pending} onChange={(e) => onChange("pending", e.target.checked)} /> Pending
        </label>
        <label style={checkStyle}>
          <input type="checkbox" checked={item.posted} onChange={(e) => onChange("posted", e.target.checked)} /> Posted
        </label>
      </>
    );
  }

  function sectionHeader(title: string, subtitle: string, accent: string, infoText?: string) {
    return (
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, marginBottom: 14, flexWrap: "wrap" }}>
        <div>
          <div style={{ fontSize: 20, fontWeight: 900, color: "#0f172a", display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span>{title}</span>
            <InfoBadge text={infoText || sectionInfoText(title)} />
          </div>
          <div style={{ marginTop: 2, color: "#64748b", fontSize: 12 }}>{subtitle}</div>
        </div>
        <div style={{ width: 12, height: 12, borderRadius: 999, background: accent, marginTop: 7 }} />
      </div>
    );
  }

  function renderItemSection(title: string, section: ItemSectionKey, items: BudgetItem[], addLabel: string, accent: string, tint: string) {
    const showCategory = section === "allowanceItems";
    const total = sectionTotal(items);
    return (
      <section style={cardSurfaceStyle(accent, tint)}>
        {sectionHeader(title, section === "allowanceItems" ? "Category-based discretionary purchases." : "Only posted items affect balances.", accent)}
        {section === "allowanceItems" ? (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 10, marginBottom: 14 }}>
            <SummaryPill title="Allowance Budget" value={money(activeCalculations.allowanceBudget)} color={balanceColor(activeCalculations.allowanceBudget)} subtitle="Base balance minus grocery and gas budgets" />
            <SummaryPill title="Spent" value={money(activeCalculations.totalAllowanceSpent)} color="#7c3aed" />
            <SummaryPill title="Remaining" value={money(activeCalculations.allowanceRemaining)} color={balanceColor(activeCalculations.allowanceRemaining)} />
          </div>
        ) : null}
        <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 12 }}>
          <button type="button" onClick={() => addBudgetItem(section, addLabel)} style={primaryButtonStyle}>+ Add</button>
        </div>
        <div style={{ display: "grid", gap: 8 }}>
          {items.map((item) => (
            <div key={item.id} style={{ display: "grid", gridTemplateColumns: showCategory ? "96px minmax(160px, 1.4fr) 132px 92px 72px 72px 46px" : "96px minmax(160px, 1.4fr) 92px 72px 72px 46px", gap: 8, alignItems: "end", overflowX: "auto" }}>
              <input type="date" value={item.date} onChange={(e) => updateBudgetItem(section, item.id, "date", e.target.value)} style={inputStyle} />
              <input type="text" value={item.description} onChange={(e) => updateBudgetItem(section, item.id, "description", e.target.value)} placeholder="Description" style={inputStyle} />
              {showCategory ? (
                <select value={item.category || defaultCardCategory} onChange={(e) => updateBudgetItem(section, item.id, "category", e.target.value)} style={inputStyle}>
                  {expenseCategories.filter((category) => !SPECIAL_BUDGET_CATEGORIES.has(category) || category === "Groceries" || category === "Gas").map((category) => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              ) : null}
              <input type="text" inputMode="decimal" value={item.amount} onChange={(e) => updateBudgetItem(section, item.id, "amount", e.target.value)} placeholder="0.00" style={inputStyle} />
              {renderStatusChecks(item, (field, checked) => updateBudgetItemStatus(section, item.id, field, checked))}
              <button type="button" onClick={() => removeBudgetItem(section, item.id, title.toLowerCase() + " item")} disabled={items.length <= 1} style={{ ...secondaryButtonStyle, opacity: items.length <= 1 ? 0.45 : 1, cursor: items.length <= 1 ? "not-allowed" : "pointer", padding: "8px 0" }}>X</button>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 12, fontSize: 12, color: "#64748b", display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
          <span>Posted items are deducted from balances.</span>
          <strong style={{ color: "#0f172a" }}>{money(total)}</strong>
        </div>
      </section>
    );
  }

  function renderExpenseSection() {
    const fundingOptions = fundingSourceOptions(activePeriod.creditCards);
    return (
      <section style={cardSurfaceStyle("#0f766e", "#f0fdf4")}>
        {sectionHeader("Recurring Expenses", "Fixed expenses reduce Ending Balance. Groceries and Gas rows only set budgets.", "#0f766e")}
        <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 12 }}>
          <button type="button" onClick={addExpenseItem} style={primaryButtonStyle}>+ Add</button>
        </div>
        <div style={{ display: "grid", gap: 8 }}>
          {activePeriod.expenseItems.map((item) => {
            const budgetRow = isBudgetExpense(item);
            return (
              <div key={item.id} style={{ display: "grid", gridTemplateColumns: budgetRow ? "96px minmax(160px, 1.4fr) 126px 150px 92px 190px 46px" : "96px minmax(160px, 1.4fr) 126px 150px 92px 72px 72px 46px", gap: 6, alignItems: "end", overflowX: "auto" }}>
                <input type="date" value={item.date} onChange={(e) => updateExpenseItem(item.id, "date", e.target.value)} style={inputStyle} />
                <input type="text" value={item.description} onChange={(e) => updateExpenseItem(item.id, "description", e.target.value)} placeholder="Description" style={{ ...inputStyle, background: budgetRow ? "#f8fafc" : "#ffffff", color: budgetRow ? "#475569" : "#0f172a" }} disabled={budgetRow} />
                <select value={item.category} onChange={(e) => updateExpenseItem(item.id, "category", e.target.value)} style={inputStyle}>
                  {expenseCategories.map((category) => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
                {!budgetRow ? (
                  <select value={item.fundingSource || CHECKING_SOURCE} onChange={(e) => updateExpenseItem(item.id, "fundingSource", e.target.value)} style={inputStyle}>
                    {fundingOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                  </select>
                ) : (
                  <div style={{ minHeight: 34, display: "flex", alignItems: "center", fontSize: 11, fontWeight: 700, color: "#64748b", paddingInline: 4, whiteSpace: "nowrap" }}>Budget only</div>
                )}
                <input type="text" inputMode="decimal" value={item.amount} onChange={(e) => updateExpenseItem(item.id, "amount", e.target.value)} placeholder="0.00" style={inputStyle} />
                {budgetRow ? (
                  <div style={{ minHeight: 34, display: "flex", alignItems: "center", fontSize: 11, fontWeight: 700, color: "#64748b", paddingInline: 4, whiteSpace: "nowrap" }}>Not deducted here</div>
                ) : (
                  renderStatusChecks(item, (field, checked) => updateExpenseStatus(item.id, field, checked))
                )}
                <button type="button" onClick={() => removeExpenseItem(item.id)} disabled={budgetRow && activePeriod.expenseItems.filter((row) => row.category === item.category).length <= 1} style={{ ...secondaryButtonStyle, opacity: budgetRow && activePeriod.expenseItems.filter((row) => row.category === item.category).length <= 1 ? 0.45 : 1, cursor: budgetRow && activePeriod.expenseItems.filter((row) => row.category === item.category).length <= 1 ? "not-allowed" : "pointer", padding: "8px 0" }}>X</button>
              </div>
            );
          })}
        </div>
        <div style={{ marginTop: 12, fontSize: 12, color: "#64748b", display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
          <span>Recurring total includes posted recurring expenses only. Grocery and gas budget rows only reserve spending.</span>
          <strong style={{ color: "#0f172a" }}>{money(activeCalculations.totalExpenses)}</strong>
        </div>
      </section>
    );
  }

  function renderBudgetSection(title: "Groceries" | "Gas", section: "groceriesItems" | "gasItems", items: BudgetItem[], budgetAmount: number, accent: string, tint: string) {
    const spentAmount = sectionTotal(items);
    const remainingAmount = budgetAmount - spentAmount;
    const fundingOptions = fundingSourceOptions(activePeriod.creditCards);
    return (
      <section style={cardSurfaceStyle(accent, tint)}>
        {sectionHeader(title, `${title} spending reduces Ending Balance only when purchases are posted.`, accent)}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 10, marginBottom: 14 }}>
          <SummaryPill title="Budget" value={money(budgetAmount)} color={accent} subtitle="Pulled from the Recurring Expenses section" />
          <SummaryPill title="Spent" value={money(spentAmount)} color="#0f172a" />
          <SummaryPill title="Remaining" value={money(remainingAmount)} color={balanceColor(remainingAmount)} />
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 12 }}>
          <button type="button" onClick={() => addBudgetItem(section, `${title} Purchase`)} style={primaryButtonStyle}>+ Add</button>
        </div>
        <div style={{ display: "grid", gap: 8 }}>
          {items.map((item) => (
            <div key={item.id} style={{ display: "grid", gridTemplateColumns: "96px minmax(160px, 1.4fr) 150px 92px 72px 72px 46px", gap: 8, alignItems: "end", overflowX: "auto" }}>
              <input type="date" value={item.date} onChange={(e) => updateBudgetItem(section, item.id, "date", e.target.value)} style={inputStyle} />
              <input type="text" value={item.description} onChange={(e) => updateBudgetItem(section, item.id, "description", e.target.value)} placeholder="Description" style={inputStyle} />
              <select value={item.fundingSource || CHECKING_SOURCE} onChange={(e) => updateBudgetItem(section, item.id, "fundingSource", e.target.value)} style={inputStyle}>
                {fundingOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
              </select>
              <input type="text" inputMode="decimal" value={item.amount} onChange={(e) => updateBudgetItem(section, item.id, "amount", e.target.value)} placeholder="0.00" style={inputStyle} />
              {renderStatusChecks(item, (field, checked) => updateBudgetItemStatus(section, item.id, field, checked))}
              <button type="button" onClick={() => removeBudgetItem(section, item.id, title.toLowerCase() + " purchase")} disabled={items.length <= 1} style={{ ...secondaryButtonStyle, opacity: items.length <= 1 ? 0.45 : 1, cursor: items.length <= 1 ? "not-allowed" : "pointer", padding: "8px 0" }}>X</button>
            </div>
          ))}
        </div>
      </section>
    );
  }

  function renderCreditCardsSection() {
    return (
      <section style={cardSurfaceStyle("#b91c1c", "#fef2f2")}>
        {sectionHeader("Credit Cards", "Previous balance carries forward automatically. Manual card charges affect Ending Balance; linked charges do not double-count.", "#b91c1c")}
        <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 12 }}>
          <button type="button" onClick={addCreditCard} style={primaryButtonStyle}>+ Add Card</button>
        </div>
        <div style={{ display: "grid", gap: 14 }}>
          {activePeriod.creditCards.map((card, cardIndex) => {
            const detail = activeCalculations.cardDetails.find((item) => item.id === card.id);
            return (
              <div key={card.id} style={{ borderRadius: 16, background: "#ffffff", border: "1px solid #fecaca", padding: 14, display: "grid", gap: 12 }}>
                <div style={{ display: "grid", gridTemplateColumns: "minmax(170px, 1.3fr) 120px 120px auto", gap: 8, alignItems: "end" }}>
                  <TextInput label={`Card ${cardIndex + 1} Name`} value={card.name} onChange={(value) => updateCardName(card.id, value)} placeholder="Card Name" />
                  <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 13, fontWeight: 700 }}>
                    <span>Payment Made</span>
                    <input type="text" inputMode="decimal" value={card.paymentAmount} onChange={(e) => updateCardPayment(card.id, e.target.value)} placeholder="0.00" style={inputStyle} />
                  </label>
                  <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 13, fontWeight: 700 }}>
                    <span>Cash Back</span>
                    <input type="text" inputMode="decimal" value={card.pointsBalance} onChange={(e) => updateCardPoints(card.id, e.target.value)} placeholder="0.00" style={inputStyle} />
                  </label>
                  <button type="button" onClick={() => removeCard(card.id)} disabled={activePeriod.creditCards.length <= 1} style={{ ...secondaryButtonStyle, opacity: activePeriod.creditCards.length <= 1 ? 0.45 : 1, cursor: activePeriod.creditCards.length <= 1 ? "not-allowed" : "pointer" }}>Delete Card</button>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(6, minmax(0, 1fr))", gap: 8 }}>
                  <SummaryPill title="Previous Balance" value={money(detail?.previousBalance ?? 0)} color="#7c2d12" />
                  <SummaryPill title="Manual Charges" value={money(detail?.manualCharges ?? 0)} color="#b91c1c" />
                  <SummaryPill title="Linked Charges" value={money(detail?.linkedCharges ?? 0)} color="#2563eb" subtitle="From other sections" />
                  <SummaryPill title="Payments" value={money(detail?.paymentAmountNumber ?? 0)} color="#0f766e" />
                  <SummaryPill title="Total Balance" value={money(detail?.totalBalance ?? 0)} color={balanceColor(detail?.totalBalance ?? 0)} />
                  <SummaryPill title="Cash Back" value={money(toNumber(card.pointsBalance || "0"))} color="#7c3aed" />
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                  <label style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 12, fontWeight: 700, color: "#334155", background: card.includeInEndingBalance ? "#ecfdf5" : "#ffffff", border: `1px solid ${card.includeInEndingBalance ? "#10b981" : "#cbd5e1"}`, borderRadius: 999, padding: "6px 10px" }}>
                    <input
                      type="checkbox"
                      checked={card.includeInEndingBalance}
                      onChange={(e) => updateCardIncludeInEndingBalance(card.id, e.target.checked)}
                    />
                    Add Credit Card Total to Ending Balance
                  </label>
                  <button type="button" onClick={() => addCharge(card.id)} style={primaryButtonStyle}>+ Add Charge</button>
                </div>
                {detail?.linkedRows?.length ? (
                  <div style={{ display: "grid", gap: 6, border: "1px solid #e2e8f0", borderRadius: 12, padding: 10, background: "#f8fafc" }}>
                    <div style={{ ...compactHeaderStyle, color: "#334155" }}>Linked Charges From Other Sections</div>
                    {detail.linkedRows.map((row, idx) => (
                      <div key={`${row.source}-${idx}`} style={{ display: "grid", gridTemplateColumns: "110px minmax(160px, 1fr) 96px 96px", gap: 8, fontSize: 12, color: "#334155" }}>
                        <span>{row.source}</span>
                        <span>{row.description}</span>
                        <span>{row.date || ""}</span>
                        <strong>{money(row.amount)}</strong>
                      </div>
                    ))}
                  </div>
                ) : null}
                <div style={{ display: "grid", gap: 8 }}>
                  {card.charges.map((charge) => (
                    <div key={charge.id} style={{ display: "grid", gridTemplateColumns: "96px minmax(160px, 1.4fr) 126px 92px 72px 72px 46px", gap: 6, alignItems: "end", overflowX: "auto" }}>
                      <input type="date" value={charge.date} onChange={(e) => updateCharge(card.id, charge.id, "date", e.target.value)} style={inputStyle} />
                      <input type="text" value={charge.description} onChange={(e) => updateCharge(card.id, charge.id, "description", e.target.value)} placeholder="Description" style={inputStyle} />
                      <select value={charge.category} onChange={(e) => updateCharge(card.id, charge.id, "category", e.target.value)} style={inputStyle}>
                        {expenseCategories.map((category) => (
                          <option key={category} value={category}>{category}</option>
                        ))}
                      </select>
                      <input type="text" inputMode="decimal" value={charge.amount} onChange={(e) => updateCharge(card.id, charge.id, "amount", e.target.value)} placeholder="0.00" style={inputStyle} />
                      {renderStatusChecks(charge, (field, checked) => updateChargeStatus(card.id, charge.id, field, checked))}
                      <button type="button" onClick={() => removeCharge(card.id, charge.id)} disabled={card.charges.length <= 1} style={{ ...secondaryButtonStyle, opacity: card.charges.length <= 1 ? 0.45 : 1, cursor: card.charges.length <= 1 ? "not-allowed" : "pointer", padding: "8px 0" }}>X</button>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  function renderSavingsSection() {
    return (
      <section style={cardSurfaceStyle("#0f766e", "#ecfeff")}>
        {sectionHeader("Savings", "Targets carry forward. Actual and used amounts affect this pay period.", "#0f766e")}
        <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap", marginBottom: 12 }}>
          <label style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 12, fontWeight: 700, color: "#334155", background: includeSavingsInBalance ? "#ecfdf5" : "#ffffff", border: `1px solid ${includeSavingsInBalance ? "#10b981" : "#cbd5e1"}`, borderRadius: 999, padding: "6px 10px" }}>
            <input type="checkbox" checked={includeSavingsInBalance} onChange={(e) => setIncludeSavingsInBalance(e.target.checked)} />
            Add Savings Running Total to Ending Balance
          </label>
          <button type="button" onClick={addSavingsFund} style={primaryButtonStyle}>+ Add Savings Item</button>
        </div>
        <div style={{ display: "grid", gap: 10 }}>
          {activeCalculations.savingsDetails.map((fund, index) => (
            <div key={fund.id} style={{ display: "grid", gridTemplateColumns: "minmax(180px, 1.3fr) repeat(5, minmax(90px, 1fr)) auto auto auto", gap: 8, alignItems: "end", overflowX: "auto", background: "#ffffff", border: "1px solid #bae6fd", borderRadius: 14, padding: 10 }}>
              <TextInput label="Name" value={fund.name} onChange={(value) => updateSavingsFund(fund.id, "name", value)} />
              <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 13, fontWeight: 700 }}><span>Target</span><input type="text" inputMode="decimal" value={fund.target} onChange={(e) => updateSavingsFund(fund.id, "target", e.target.value)} style={inputStyle} /></label>
              <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 13, fontWeight: 700 }}><span>Actual</span><input type="text" inputMode="decimal" value={fund.actual} onChange={(e) => updateSavingsFund(fund.id, "actual", e.target.value)} style={inputStyle} /></label>
              <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 13, fontWeight: 700 }}><span>Used</span><input type="text" inputMode="decimal" value={fund.used} onChange={(e) => updateSavingsFund(fund.id, "used", e.target.value)} style={inputStyle} /></label>
              <div style={{ display: "grid", gap: 4, minHeight: 58 }}><span style={compactHeaderStyle}>Running Total</span><strong>{money(fund.total)}</strong></div>
              <div style={{ display: "grid", gap: 4, minHeight: 58 }}><span style={compactHeaderStyle}>This Period</span><strong style={{ color: balanceColor(fund.difference) }}>{money(fund.actualNumber - fund.usedNumber)}</strong></div>
              <button type="button" onClick={() => moveSavingsFund("up", index)} disabled={index === 0} style={{ ...secondaryButtonStyle, opacity: index === 0 ? 0.45 : 1 }}>↑</button>
              <button type="button" onClick={() => moveSavingsFund("down", index)} disabled={index === activePeriod.savingsFunds.length - 1} style={{ ...secondaryButtonStyle, opacity: index === activePeriod.savingsFunds.length - 1 ? 0.45 : 1 }}>↓</button>
              <button type="button" onClick={() => removeSavingsFund(fund.id)} disabled={activePeriod.savingsFunds.length <= 1} style={{ ...secondaryButtonStyle, opacity: activePeriod.savingsFunds.length <= 1 ? 0.45 : 1 }}>X</button>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 12, borderTop: "1px solid #bae6fd", paddingTop: 12, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 10 }}>
          <SummaryPill title="Total Targets" value={money(activeCalculations.totalSavingsTarget)} color="#0f766e" />
          <SummaryPill title="Total Actual" value={money(activeCalculations.totalSavingsActual)} color="#2563eb" />
          <SummaryPill title="Total Running" value={money(activeCalculations.totalSavingsRunning)} color={balanceColor(activeCalculations.totalSavingsRunning)} />
        </div>
      </section>
    );
  }

  function renderExternalBalancesSection() {
    return (
      <section style={cardSurfaceStyle("#334155", "#f8fafc")}>
        {sectionHeader("External Account Balances", "Track outside savings, retirement, investment, and other account balances with a date snapshot. Each row is independent.", "#334155")}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 10, marginBottom: 14 }}>
          <SummaryPill title="External Total" value={money(totalExternalBalances)} color="#334155" />
          <SummaryPill title="Savings Running Total" value={money(activeCalculations.totalSavingsRunning)} color="#0f766e" />
          <SummaryPill title="Total Cash Back" value={money(activeCalculations.totalCashBack)} color="#7c3aed" />
          <SummaryPill title="Net Worth Snapshot" value={money(estimatedNetWorth)} color={balanceColor(estimatedNetWorth)} subtitle="Ending balance + savings running total + external accounts" />
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 12 }}>
          <button type="button" onClick={addExternalBalance} style={primaryButtonStyle}>+ Add External Account</button>
        </div>
        <div style={{ display: "grid", gap: 8 }}>
          {externalBalances.map((item) => (
            <div key={item.id} style={{ display: "grid", gridTemplateColumns: "minmax(240px, 1.4fr) 130px 140px 56px", gap: 8, alignItems: "end", background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 14, padding: 10 }}>
              <TextInput label="Description" value={item.description} onChange={(value) => updateExternalBalance(item.id, "description", value)} placeholder="Retirement / brokerage / HYSA" />
              <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 13, fontWeight: 700 }}><span>Balance</span><input type="text" inputMode="decimal" value={item.amount} onChange={(e) => updateExternalBalance(item.id, "amount", e.target.value)} style={inputStyle} /></label>
              <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 13, fontWeight: 700 }}><span>As Of</span><input type="date" value={item.asOfDate} onChange={(e) => updateExternalBalance(item.id, "asOfDate", e.target.value)} style={inputStyle} /></label>
              <button type="button" onClick={() => removeExternalBalance(item.id)} disabled={externalBalances.length <= 1} style={{ ...secondaryButtonStyle, opacity: externalBalances.length <= 1 ? 0.45 : 1, cursor: externalBalances.length <= 1 ? "not-allowed" : "pointer", padding: "8px 0" }}>X</button>
            </div>
          ))}
        </div>
      </section>
    );
  }

  function renderSpendingChartSection() {
    const total = filteredSpendChartRows.reduce((sum, row) => sum + row.amount, 0);
    let cumulative = 0;
    const radius = 84;
    const circumference = 2 * Math.PI * radius;
    return (
      <section style={cardSurfaceStyle("#4338ca", "#eef2ff")}>
        {sectionHeader("Spending Breakdown", "Actual spending only. Adjust the date range to compare spending across multiple pay periods.", "#4338ca")}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(140px, 180px)) auto", gap: 10, alignItems: "end", marginBottom: 14 }}>
          <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 13, fontWeight: 700 }}><span>From</span><input type="date" value={chartDateFrom} onChange={(e) => setChartDateFrom(e.target.value)} style={inputStyle} /></label>
          <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 13, fontWeight: 700 }}><span>To</span><input type="date" value={chartDateTo} onChange={(e) => setChartDateTo(e.target.value)} style={inputStyle} /></label>
          <button type="button" onClick={() => { setChartDateFrom(""); setChartDateTo(""); }} style={{ ...secondaryButtonStyle, alignSelf: "end" }}>Clear Range</button>
        </div>
        {total <= 0 ? (
          <div style={{ color: "#64748b" }}>Add posted spending to see the breakdown.</div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "minmax(220px, 280px) minmax(0, 1fr)", gap: 18, alignItems: "center" }}>
            <div style={{ display: "flex", justifyContent: "center" }}>
              <svg width="240" height="240" viewBox="0 0 240 240" role="img" aria-label="Spending breakdown chart">
                <circle cx="120" cy="120" r={radius} fill="none" stroke="#e2e8f0" strokeWidth="28" />
                {filteredSpendChartRows.map((row) => {
                  const fraction = row.amount / total;
                  const strokeDasharray = `${fraction * circumference} ${circumference}`;
                  const strokeDashoffset = -cumulative * circumference;
                  cumulative += fraction;
                  return <circle key={row.label} cx="120" cy="120" r={radius} fill="none" stroke={categoryColor(row.label)} strokeWidth="28" strokeDasharray={strokeDasharray} strokeDashoffset={strokeDashoffset} transform="rotate(-90 120 120)" strokeLinecap="butt" />;
                })}
                <circle cx="120" cy="120" r="52" fill="#ffffff" />
                <text x="120" y="112" textAnchor="middle" style={{ fontSize: 12, fill: "#64748b", fontWeight: 700 }}>Total Spent</text>
                <text x="120" y="132" textAnchor="middle" style={{ fontSize: 18, fill: "#0f172a", fontWeight: 900 }}>{money(total)}</text>
              </svg>
            </div>
            <div style={{ display: "grid", gap: 10 }}>
              {filteredSpendChartRows.map((row) => {
                const pct = total > 0 ? (row.amount / total) * 100 : 0;
                return (
                  <div key={row.label} style={{ display: "grid", gridTemplateColumns: "16px minmax(0, 1fr) auto auto", gap: 10, alignItems: "center", borderRadius: 12, border: "1px solid #c7d2fe", background: "#ffffff", padding: "10px 12px" }}>
                    <span style={{ width: 12, height: 12, borderRadius: 999, background: categoryColor(row.label), display: "inline-block" }} />
                    <span style={{ fontWeight: 800 }}>{row.label}</span>
                    <span style={{ color: "#64748b", fontSize: 12 }}>{pct.toFixed(1)}%</span>
                    <span style={{ fontWeight: 900 }}>{money(row.amount)}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(180deg, #0b3a75 0%, #123f7d 42%, #0f2747 100%)", color: "#0f172a", padding: 18, fontFamily: "Inter, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
      <div style={{ maxWidth: 1320, margin: "0 auto", display: "grid", gap: 16 }}>
        <section style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.98) 0%, #eff6ff 45%, #f5f3ff 100%)", border: "1px solid #bfdbfe", borderRadius: 22, padding: 20, boxShadow: "0 18px 40px rgba(2, 6, 23, 0.20)" }}>
          <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(220px, 320px)", gap: 14, alignItems: "end" }}>
            <div>
              <div style={{ fontSize: 32, fontWeight: 900, lineHeight: 1.05 }}>Budget Calculator</div>
              <div style={{ marginTop: 6, color: "#64748b", fontSize: 14, maxWidth: 760 }}>
                Fixed expenses, budget-only grocery and gas planning, allowance tracking, credit cards, savings, templates, and spending visuals in one place.
              </div>
            </div>
            <div style={{ display: "grid", gap: 10 }}>
              <SummaryPill title="Ending Balance" value={money(displayedEndingBalance)} color={balanceColor(displayedEndingBalance)} subtitle={`Previous balance: ${money(activeCalculations.previousBalance)}${includeSavingsInBalance ? " • savings added back" : ""}`} />
              <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", flexWrap: "wrap" }}>
                <button type="button" onClick={exportCurrentToCsv} style={secondaryButtonStyle}>Export Spreadsheet</button>
                <button type="button" onClick={exportCurrentToPdf} style={secondaryButtonStyle}>Export PDF</button>
              </div>
            </div>
          </div>
        </section>

        
        <section style={cardSurfaceStyle("#2563eb", "#eff6ff")}>
          {sectionHeader("Account Workspace", "Name the account being balanced and switch between saved account workspaces.", "#2563eb")}
          <div style={{ display: "grid", gridTemplateColumns: "minmax(220px, 1.2fr) minmax(260px, 1.4fr) minmax(170px, 0.8fr) auto auto", gap: 10, alignItems: "end" }}>
            <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 13, fontWeight: 700 }}>
              <span>Account Workspace</span>
              <select value={String(activeAccountId)} onChange={(e) => switchToAccount(Number(e.target.value))} style={inputStyle}>
                {accounts.map((account) => <option key={account.id} value={String(account.id)}>{account.name}</option>)}
              </select>
            </label>
            <TextInput label="Name for This Account" value={accounts.find((account) => account.id === activeAccountId)?.name ?? ""} onChange={renameActiveAccount} placeholder="Household / Checking / Family" />
            <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 13, fontWeight: 700 }}>
              <span>How You Get Paid</span>
              <select value={profile.payFrequency} onChange={(e) => setProfile((prev) => ({ ...prev, payFrequency: e.target.value as PayFrequency }))} style={inputStyle}>
                <option value="weekly">Weekly</option>
                <option value="biweekly">Biweekly</option>
                <option value="bimonthly">Bimonthly</option>
                <option value="monthly">Monthly</option>
              </select>
            </label>
            <button type="button" onClick={addAccountWorkspace} style={primaryButtonStyle}>+ Add Account</button>
            <button type="button" onClick={deleteActiveAccount} disabled={accounts.length <= 1} style={{ ...secondaryButtonStyle, opacity: accounts.length <= 1 ? 0.45 : 1, cursor: accounts.length <= 1 ? "not-allowed" : "pointer" }}>Delete</button>
          </div>
          <div style={{ marginTop: 12, display: "grid", gridTemplateColumns: "minmax(280px, 1fr) auto", gap: 10, alignItems: "end" }}>
            <TextInput label="Profile Name" value={profile.personName} onChange={(value) => setProfile((prev) => ({ ...prev, personName: value }))} placeholder="Enter your name" />
            <button type="button" onClick={resetAll} style={secondaryButtonStyle}>Reset App Data</button>
          </div>
        </section>

        <div style={{ display: "grid", gridTemplateColumns: "minmax(460px, 1fr) minmax(520px, 1.2fr)", gap: 16, alignItems: "start" }}>
          <section style={cardSurfaceStyle("#0891b2", "#ecfeff")}>
            {sectionHeader("Templates", "Saved templates keep dollar amounts in every section.", "#0891b2")}
            <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 10 }}>
              <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 13, fontWeight: 700 }}>
                <span>Template for New Pay Period</span>
                <select value={selectedTemplateId} onChange={(e) => setSelectedTemplateId(e.target.value)} style={inputStyle}>
                  <option value={DEFAULT_TEMPLATE_ID}>Blank Template</option>
                  {templates.map((template) => <option key={template.id} value={String(template.id)}>{template.name}</option>)}
                </select>
              </label>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button type="button" onClick={addPayPeriod} style={primaryButtonStyle}>+ Add Period</button>
                <button type="button" onClick={saveCurrentAsTemplate} style={secondaryButtonStyle}>Save Current as Template</button>
                <button type="button" onClick={deleteSelectedTemplate} disabled={selectedTemplateId === DEFAULT_TEMPLATE_ID} style={{ ...secondaryButtonStyle, opacity: selectedTemplateId === DEFAULT_TEMPLATE_ID ? 0.45 : 1, cursor: selectedTemplateId === DEFAULT_TEMPLATE_ID ? "not-allowed" : "pointer" }}>Delete Template</button>
              </div>
            </div>
          </section>

          <section style={cardSurfaceStyle("#7c3aed", "#f5f3ff")}>
            {sectionHeader("Pay Period", "Wider controls so names and dates are easier to read.", "#7c3aed")}
            <div style={{ display: "grid", gridTemplateColumns: "minmax(220px, 1.2fr) 120px 150px 150px auto", gap: 10, alignItems: "end" }}>
              <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 13, fontWeight: 700 }}>
                <span>Selected Period</span>
                <select value={String(activePayPeriodId)} onChange={(e) => setActivePayPeriodId(Number(e.target.value))} style={inputStyle}>
                  {filteredPayPeriods.map((period) => <option key={period.id} value={String(period.id)}>{period.name || `Pay Period ${period.id}`}</option>)}
                </select>
              </label>
              <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 13, fontWeight: 700 }}>
                <span>Year Filter</span>
                <select value={selectedYear} onChange={(e) => setSelectedYear(e.target.value)} style={inputStyle}>
                  <option value="all">All</option>
                  {availableYears.map((year) => <option key={year} value={year}>{year}</option>)}
                </select>
              </label>
              <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 13, fontWeight: 700 }}>
                <span>Start</span>
                <input type="date" value={activePeriod.startDate} onChange={(e) => updatePeriodMeta(activePeriod.id, "startDate", e.target.value)} style={inputStyle} />
              </label>
              <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 13, fontWeight: 700 }}>
                <span>End</span>
                <input type="date" value={activePeriod.endDate} onChange={(e) => updatePeriodMeta(activePeriod.id, "endDate", e.target.value)} style={inputStyle} />
              </label>
              <div />
            </div>
            <div style={{ marginTop: 12, display: "grid", gridTemplateColumns: "minmax(220px, 1fr) 110px auto", gap: 10, alignItems: "end" }}>
              <TextInput label="Pay Period Name" value={activePeriod.name} onChange={(value) => updatePeriodMeta(activePeriod.id, "name", value)} placeholder="Pay Period Name" />
              <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 13, fontWeight: 700 }}>
                <span>Period Year</span>
                <input type="text" inputMode="numeric" value={activePeriod.year} onChange={(e) => updatePeriodMeta(activePeriod.id, "year", e.target.value)} style={inputStyle} />
              </label>
              <button type="button" onClick={removeActivePayPeriod} disabled={payPeriods.length <= 1} style={{ ...secondaryButtonStyle, opacity: payPeriods.length <= 1 ? 0.45 : 1, cursor: payPeriods.length <= 1 ? "not-allowed" : "pointer" }}>Remove</button>
            </div>
          </section>
        </div>

        <section style={cardSurfaceStyle("#475569", "#f8fafc")}>
          {sectionHeader("Expense Categories", "Dropdown-based category management.", "#475569")}
          <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) 160px auto", gap: 8, alignItems: "end" }}>
            <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) 112px", gap: 8 }}>
              <input type="text" value={newCategoryName} onChange={(e) => setNewCategoryName(e.target.value)} placeholder="Add new category" style={inputStyle} />
              <button type="button" onClick={addExpenseCategory} style={primaryButtonStyle}>+ Add</button>
            </div>
            <select value={selectedCategoryForDelete} onChange={(e) => setSelectedCategoryForDelete(e.target.value)} style={inputStyle}>
              {expenseCategories.map((category) => <option key={category} value={category}>{category}</option>)}
            </select>
            <button type="button" onClick={() => removeExpenseCategory(selectedCategoryForDelete)} style={{ ...secondaryButtonStyle, opacity: SPECIAL_BUDGET_CATEGORIES.has(selectedCategoryForDelete) || expenseCategories.length <= 1 ? 0.45 : 1, cursor: SPECIAL_BUDGET_CATEGORIES.has(selectedCategoryForDelete) || expenseCategories.length <= 1 ? "not-allowed" : "pointer" }} disabled={SPECIAL_BUDGET_CATEGORIES.has(selectedCategoryForDelete) || expenseCategories.length <= 1}>Delete</button>
          </div>
          <div style={{ marginTop: 10, color: "#64748b", fontSize: 12 }}>Groceries and Gas are protected because they power the grocery and gas budgeting relationship.</div>
        </section>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(700px, 1fr))", gap: 18, alignItems: "start" }}>
          {renderItemSection("Income", "incomeItems", activePeriod.incomeItems, "New Income", "#2563eb", "#eff6ff")}
          {renderExpenseSection()}
          {renderBudgetSection("Groceries", "groceriesItems", activePeriod.groceriesItems, activeCalculations.groceriesBudget, "#16a34a", "#f0fdf4")}
          {renderBudgetSection("Gas", "gasItems", activePeriod.gasItems, activeCalculations.gasBudget, "#d97706", "#fffbeb")}
          {renderItemSection("Checking Acct / Allowance", "allowanceItems", activePeriod.allowanceItems, "Allowance Purchase", "#7c3aed", "#faf5ff")}
          {renderCreditCardsSection()}
          {renderSavingsSection()}
          {renderExternalBalancesSection()}
          {renderSpendingChartSection()}
        </div>
      </div>
      <ConfirmDialog confirmState={confirmState} onCancel={() => setConfirmState(null)} onConfirm={() => confirmState?.onConfirm()} />
    </div>
  );
}
