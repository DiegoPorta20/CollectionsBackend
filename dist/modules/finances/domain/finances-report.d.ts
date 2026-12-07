import { type DateOnly } from '../../../shared/domain/date-only.js';
import type { Cents } from '../../../shared/domain/money.js';
import type { PaymentBreakdown } from '../../loans/domain/loan-ledger.js';
import type { Movement } from './movement.js';
export interface FinanceSummary {
    interestEarned: Cents;
    otherIncome: Cents;
    total: Cents;
    expenses: Cents;
    net: Cents;
}
export interface MonthFinances extends FinanceSummary {
    month: string;
}
export interface YearFinances {
    year: number;
    months: MonthFinances[];
    totals: FinanceSummary;
}
type Range = {
    from: DateOnly;
    to: DateOnly;
};
export declare function summarizeFinances(payments: PaymentBreakdown[], movements: Movement[], range: Range): FinanceSummary;
export declare function buildYearFinances(year: number, payments: PaymentBreakdown[], movements: Movement[]): YearFinances;
export {};
