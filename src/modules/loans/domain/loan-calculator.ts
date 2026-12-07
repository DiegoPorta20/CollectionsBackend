import { addDays, addMonths, isSunday, type DateOnly } from '../../../shared/domain/date-only.js';
import { divideRoundHalfUp, proportion, type Cents } from '../../../shared/domain/money.js';
import type { Frequency } from './loan.js';

/** Pure loan math. Spec: docs/CALCULOS.md. Must stay identical to the mobile implementation. */

export interface LoanTerms {
  principal: Cents;
  interestRate: number;
  frequency: Frequency;
  installmentsCount: number;
  startDate: DateOnly;
  firstDueDate?: DateOnly | null;
}

export interface ScheduledInstallment {
  number: number;
  dueDate: DateOnly;
  amount: Cents;
  principal: Cents;
  interest: Cents;
}

const INSTALLMENTS_PER_MONTH: Record<Frequency, number> = { DAILY: 30, WEEKLY: 4, BIWEEKLY: 2, MONTHLY: 1 };

/** Every installment is rounded up to a multiple of this (S/ 0.50), so the client pays round amounts. */
export const INSTALLMENT_ROUNDING: Cents = 50;

/** Interest by the monthly rate, before rounding the installments. */
export function calculateInterest(terms: Pick<LoanTerms, 'principal' | 'interestRate' | 'frequency' | 'installmentsCount'>): Cents {
  const rateHundredths = BigInt(Math.round(terms.interestRate * 100));
  const numerator = BigInt(terms.principal) * rateHundredths * BigInt(terms.installmentsCount);
  const denominator = 10_000n * BigInt(INSTALLMENTS_PER_MONTH[terms.frequency]);
  return Number(divideRoundHalfUp(numerator, denominator));
}

/** Equal installment: (principal + interest) / n, rounded up to [INSTALLMENT_ROUNDING]. */
export function calculateInstallment(principal: Cents, interest: Cents, installmentsCount: number): Cents {
  const raw = principal + interest;
  const perInstallment = Math.ceil(raw / installmentsCount);
  return Math.ceil(perInstallment / INSTALLMENT_ROUNDING) * INSTALLMENT_ROUNDING;
}

export function defaultFirstDueDate(startDate: DateOnly, frequency: Frequency): DateOnly {
  return dueDateAfter(startDate, frequency, 1);
}

/** Daily loans are not collected on Sundays: the next day that is not a Sunday. */
function nextCollectionDay(date: DateOnly): DateOnly {
  const next = addDays(date, 1);
  return isSunday(next) ? addDays(next, 1) : next;
}

function dueDateAfter(base: DateOnly, frequency: Frequency, periods: number): DateOnly {
  switch (frequency) {
    case 'DAILY': {
      let date = base;
      for (let i = 0; i < periods; i++) date = nextCollectionDay(date);
      return date;
    }
    case 'WEEKLY':
      return addDays(base, 7 * periods);
    case 'BIWEEKLY':
      return addDays(base, 14 * periods);
    case 'MONTHLY':
      return addMonths(base, periods);
  }
}

export interface LoanCalculation {
  firstDueDate: DateOnly;
  interestAmount: Cents;
  totalAmount: Cents;
  installments: ScheduledInstallment[];
}

export function calculateLoan(terms: LoanTerms): LoanCalculation {
  const installment = calculateInstallment(terms.principal, calculateInterest(terms), terms.installmentsCount);
  const totalAmount = installment * terms.installmentsCount;
  const interestAmount = totalAmount - terms.principal;
  const firstDueDate = terms.firstDueDate ?? defaultFirstDueDate(terms.startDate, terms.frequency);
  return {
    firstDueDate,
    interestAmount,
    totalAmount,
    installments: buildSchedule({ ...terms, firstDueDate, interestAmount, totalAmount }),
  };
}

/**
 * Installments of a stored loan. Loans created with the current rule have equal installments; older ones
 * (total not divisible by n) keep the remainder in the last installment.
 */
export function buildSchedule(loan: {
  frequency: Frequency;
  installmentsCount: number;
  firstDueDate: DateOnly;
  interestAmount: Cents;
  totalAmount: Cents;
}): ScheduledInstallment[] {
  const n = loan.installmentsCount;
  const base = Math.floor(loan.totalAmount / n);
  const installments: ScheduledInstallment[] = [];
  let cumulativeAmount = 0;
  let cumulativeInterest = 0;
  // A daily first due date on a Sunday moves to Monday, like every other collection day.
  let dueDate = loan.frequency === 'DAILY' && isSunday(loan.firstDueDate) ? addDays(loan.firstDueDate, 1) : loan.firstDueDate;
  for (let i = 1; i <= n; i++) {
    const amount = i < n ? base : loan.totalAmount - base * (n - 1);
    cumulativeAmount += amount;
    const interestUpToHere = proportion(cumulativeAmount, loan.interestAmount, loan.totalAmount);
    const interest = interestUpToHere - cumulativeInterest;
    cumulativeInterest = interestUpToHere;
    if (i > 1) dueDate = loan.frequency === 'DAILY' ? nextCollectionDay(dueDate) : dueDateAfter(loan.firstDueDate, loan.frequency, i - 1);
    installments.push({ number: i, dueDate, amount, principal: amount - interest, interest });
  }
  return installments;
}
