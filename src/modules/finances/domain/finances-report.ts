import { monthOf, type DateOnly } from '../../../shared/domain/date-only.js';
import type { Cents } from '../../../shared/domain/money.js';
import type { PaymentBreakdown } from '../../loans/domain/loan-ledger.js';
import type { Movement } from './movement.js';

/** Monthly accounts ("Cuentas"). Spec: "Cuentas del mes" in docs/CALCULOS.md. */

export interface FinanceSummary {
  /** Interest collected from loans (same as the dashboard's "Ganancia"). */
  interestEarned: Cents;
  otherIncome: Cents;
  /** interestEarned + otherIncome */
  total: Cents;
  expenses: Cents;
  /** total - expenses; negative when the month spent more than it earned. */
  net: Cents;
}

export interface MonthFinances extends FinanceSummary {
  /** YYYY-MM */
  month: string;
}

export interface YearFinances {
  year: number;
  months: MonthFinances[];
  totals: FinanceSummary;
}

type Range = { from: DateOnly; to: DateOnly };

const inRange = (date: DateOnly, range: Range) => date >= range.from && date <= range.to;

function summary(interestEarned: Cents, otherIncome: Cents, expenses: Cents): FinanceSummary {
  const total = interestEarned + otherIncome;
  return { interestEarned, otherIncome, total, expenses, net: total - expenses };
}

/** Totals of payments and movements dated inside the range. Deleted movements are ignored. */
export function summarizeFinances(payments: PaymentBreakdown[], movements: Movement[], range: Range): FinanceSummary {
  let interest = 0;
  let income = 0;
  let expenses = 0;
  for (const p of payments) if (inRange(p.payment.paidAt, range)) interest += p.interestPart;
  for (const m of movements) {
    if (m.deletedAt || !inRange(m.date, range)) continue;
    if (m.type === 'INCOME') income += m.amount;
    else expenses += m.amount;
  }
  return summary(interest, income, expenses);
}

/** The 12 months of a year (January first) and the year's totals. */
export function buildYearFinances(year: number, payments: PaymentBreakdown[], movements: Movement[]): YearFinances {
  const months = Array.from({ length: 12 }, (_, i) => ({ month: `${year}-${String(i + 1).padStart(2, '0')}`, interest: 0, income: 0, expenses: 0 }));
  const byMonth = new Map(months.map((m) => [m.month, m]));
  for (const p of payments) {
    const bucket = byMonth.get(monthOf(p.payment.paidAt));
    if (bucket) bucket.interest += p.interestPart;
  }
  for (const m of movements) {
    const bucket = m.deletedAt ? undefined : byMonth.get(monthOf(m.date));
    if (!bucket) continue;
    if (m.type === 'INCOME') bucket.income += m.amount;
    else bucket.expenses += m.amount;
  }
  const lines = months.map((m) => ({ month: m.month, ...summary(m.interest, m.income, m.expenses) }));
  const sum = (key: 'interestEarned' | 'otherIncome' | 'expenses') => lines.reduce((total, m) => total + m[key], 0);
  return { year, months: lines, totals: summary(sum('interestEarned'), sum('otherIncome'), sum('expenses')) };
}
