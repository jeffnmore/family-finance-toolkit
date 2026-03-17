import type {
  BudgetItem,
  CardDetail,
  CreditCard,
  ExpenseItem,
  PayFrequency,
  PayPeriod,
  PeriodCalculations,
  SavingsDetail,
  SpendChartRow,
} from "./types";

export function toNumber(value: string): number {
  const parsed = parseFloat(String(value).replace(/,/g, "").trim());
  return Number.isFinite(parsed) ? parsed : 0;
}

export function money(value: number): string {
  return value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function postedAmount(amount: string, posted: boolean): number {
  return posted ? toNumber(amount) : 0;
}

export function sectionTotal(items: BudgetItem[]): number {
  return items.reduce((sum, item) => sum + postedAmount(item.amount, item.posted), 0);
}

export function expenseSectionTotal(items: ExpenseItem[]): number {
  return items.reduce((sum, item) => sum + postedAmount(item.amount, item.posted), 0);
}

export function getPayFrequencyLabel(payFrequency: PayFrequency): string {
  switch (payFrequency) {
    case "weekly":
      return "Weekly";
    case "biweekly":
      return "Biweekly";
    case "bimonthly":
      return "Bimonthly";
    case "monthly":
    default:
      return "Monthly";
  }
}

export function balanceColor(value: number): string {
  if (value > 0) return "#15803d";
  if (value === 0) return "#b45309";
  return "#b91c1c";
}

export function statusColor(value: number): string {
  if (value >= 20) return "#15803d";
  if (value >= 10) return "#b45309";
  return "#b91c1c";
}

function calculateCardDetails(cards: CreditCard[]): CardDetail[] {
  return cards.map((card) => {
    const totalCharges = card.charges.reduce(
      (sum, charge) => sum + postedAmount(charge.amount, charge.posted),
      0
    );
    const addBackAmount = card.charges.reduce(
      (sum, charge) => sum + (charge.posted && charge.addBackToAllowance ? toNumber(charge.amount) : 0),
      0
    );
    const paymentAmountNumber = toNumber(card.paymentAmount);

    return {
      ...card,
      totalCharges,
      addBackAmount,
      paymentAmountNumber,
      remainingBalance: totalCharges - paymentAmountNumber,
    };
  });
}

export function calculatePeriodSummaries(payPeriods: PayPeriod[]): PeriodCalculations[] {
  const results: PeriodCalculations[] = [];

  const getSavingsRunningTotal = (periodIndex: number, fundIndex: number): number => {
    let total = 0;
    for (let i = 0; i <= periodIndex; i += 1) {
      const fund = payPeriods[i]?.savingsFunds[fundIndex];
      if (!fund) continue;
      total += toNumber(fund.actual) - toNumber(fund.used);
    }
    return total;
  };

  payPeriods.forEach((period, periodIndex) => {
    const totalIncome = sectionTotal(period.incomeItems);
    const totalExpenses = expenseSectionTotal(period.expenseItems);
    const totalAllowancePosted = sectionTotal(period.allowanceItems);
    const totalGroceriesPosted = sectionTotal(period.groceryItems);
    const totalGasPosted = sectionTotal(period.gasItems);
    const cardDetails = calculateCardDetails(period.creditCards);
    const totalCreditCardCharges = cardDetails.reduce((sum, card) => sum + card.totalCharges, 0);
    const totalCardAddBacks = cardDetails.reduce((sum, card) => sum + card.addBackAmount, 0);
    const totalCardPayments = cardDetails.reduce((sum, card) => sum + card.paymentAmountNumber, 0);
    const totalCardRemaining = cardDetails.reduce((sum, card) => sum + card.remainingBalance, 0);

    const savingsDetails: SavingsDetail[] = period.savingsFunds.map((fund, fundIndex) => {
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

    const totalSavingsTarget = savingsDetails.reduce((sum, fund) => sum + fund.targetNumber, 0);
    const totalSavingsActual = savingsDetails.reduce((sum, fund) => sum + fund.actualNumber, 0);
    const totalSavingsUsed = savingsDetails.reduce((sum, fund) => sum + fund.usedNumber, 0);
    const previousBalance = periodIndex === 0 ? 0 : results[periodIndex - 1].endingBalance;

    const groceryBudget = toNumber(period.groceryBudget);
    const gasBudget = toNumber(period.gasBudget);

    const preAllowanceBudget =
      previousBalance +
      totalIncome -
      totalExpenses -
      totalCardPayments -
      totalSavingsActual;

    const allowanceBudget = preAllowanceBudget - groceryBudget - gasBudget;
    const allowanceRemaining = allowanceBudget - totalAllowancePosted + totalCardAddBacks;
    const groceryRemaining = groceryBudget - totalGroceriesPosted;
    const gasRemaining = gasBudget - totalGasPosted;

    const endingBalance =
      preAllowanceBudget -
      totalAllowancePosted -
      totalGroceriesPosted -
      totalGasPosted -
      totalCreditCardCharges +
      totalCardAddBacks;

    const savingsRate = totalIncome > 0 ? (totalSavingsActual / totalIncome) * 100 : 0;

    const categoryMap = new Map<string, number>();
    const addCategorySpend = (label: string, amount: number) => {
      if (amount <= 0) return;
      categoryMap.set(label, (categoryMap.get(label) ?? 0) + amount);
    };

    period.expenseItems.forEach((item) => addCategorySpend(item.category || "Expenses", postedAmount(item.amount, item.posted)));
    period.allowanceItems.forEach((item) => addCategorySpend(item.category || "Allowance", postedAmount(item.amount, item.posted)));
    period.groceryItems.forEach((item) => addCategorySpend(item.category || "Groceries", postedAmount(item.amount, item.posted)));
    period.gasItems.forEach((item) => addCategorySpend(item.category || "Gas", postedAmount(item.amount, item.posted)));
    period.creditCards.forEach((card) => card.charges.forEach((charge) => addCategorySpend(charge.category || "Credit Cards", postedAmount(charge.amount, charge.posted))));
    if (totalSavingsActual > 0) addCategorySpend("Savings", totalSavingsActual);

    const spendChartRows: SpendChartRow[] = Array.from(categoryMap.entries())
      .map(([label, amount]) => ({ label, amount }))
      .sort((a, b) => b.amount - a.amount);

    results.push({
      totalIncome,
      totalExpenses,
      totalAllowancePosted,
      totalGroceriesPosted,
      totalGasPosted,
      totalCreditCardCharges,
      totalCardAddBacks,
      totalCardPayments,
      totalCardRemaining,
      totalSavingsTarget,
      totalSavingsActual,
      totalSavingsUsed,
      savingsRate,
      previousBalance,
      preAllowanceBudget,
      allowanceBudget,
      allowanceRemaining,
      groceryBudget,
      groceryRemaining,
      gasBudget,
      gasRemaining,
      endingBalance,
      cardDetails,
      savingsDetails,
      spendChartRows,
    });
  });

  return results;
}
