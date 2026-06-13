export type PropertyAnalysisInput = {
  purchasePrice: number;
  depositAmount: number;
  interestRate: number;
  loanTermYears: number;
  weeklyRent: number;
  councilRatesAnnual?: number;
  insuranceAnnual?: number;
  strataAnnual?: number;
  maintenanceAnnual?: number;
};

export type PropertyAnalysisResult = {
  loanAmount: number;
  monthlyRepayment: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  grossYield: number;
  netYield: number;
  monthlyCashFlow: number;
  annualCashFlow: number;
};

export function calculateMonthlyRepayment(
  loanAmount: number,
  annualInterestRate: number,
  loanTermYears: number
): number {
  if (loanAmount <= 0) return 0;
  const monthlyRate = annualInterestRate / 100 / 12;
  const numPayments = loanTermYears * 12;
  if (monthlyRate === 0) return loanAmount / numPayments;
  return (
    (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, numPayments)) /
    (Math.pow(1 + monthlyRate, numPayments) - 1)
  );
}

export function calculatePropertyAnalysis(
  input: PropertyAnalysisInput
): PropertyAnalysisResult {
  const loanAmount = input.purchasePrice - input.depositAmount;
  const monthlyRepayment = calculateMonthlyRepayment(
    loanAmount,
    input.interestRate,
    input.loanTermYears
  );
  const monthlyIncome = (input.weeklyRent * 52) / 12;
  const annualExpenses =
    (input.councilRatesAnnual ?? 0) +
    (input.insuranceAnnual ?? 0) +
    (input.strataAnnual ?? 0) +
    (input.maintenanceAnnual ?? 0);
  const monthlyExpenses = annualExpenses / 12;
  const annualRent = input.weeklyRent * 52;
  const grossYield =
    input.purchasePrice > 0 ? (annualRent / input.purchasePrice) * 100 : 0;
  const netAnnualIncome = annualRent - annualExpenses - monthlyRepayment * 12;
  const netYield =
    input.purchasePrice > 0 ? (netAnnualIncome / input.purchasePrice) * 100 : 0;
  const monthlyCashFlow = monthlyIncome - monthlyRepayment - monthlyExpenses;
  const annualCashFlow = monthlyCashFlow * 12;

  return {
    loanAmount,
    monthlyRepayment,
    monthlyIncome,
    monthlyExpenses,
    grossYield,
    netYield,
    monthlyCashFlow,
    annualCashFlow,
  };
}

export type PortfolioItemInput = {
  currentValue: number;
  loanBalance: number;
  weeklyRent: number;
  monthlyExpenses: number;
};

export function calculatePortfolioMetrics(items: PortfolioItemInput[]) {
  const totalValue = items.reduce((sum, i) => sum + i.currentValue, 0);
  const totalDebt = items.reduce((sum, i) => sum + i.loanBalance, 0);
  const totalEquity = totalValue - totalDebt;
  const monthlyIncome = items.reduce(
    (sum, i) => sum + (i.weeklyRent * 52) / 12,
    0
  );
  const monthlyExpenses = items.reduce((sum, i) => sum + i.monthlyExpenses, 0);
  const monthlyCashFlow = monthlyIncome - monthlyExpenses;

  return { totalValue, totalDebt, totalEquity, monthlyIncome, monthlyCashFlow };
}
