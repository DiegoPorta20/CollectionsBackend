import { addDays, addMonths, type DateOnly } from '../../../shared/domain/date-only.js';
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

const INSTALLMENTS_PER_MONTH: Record<Frequency, number> = { WEEKLY: 4, BIWEEKLY: 2, MONTHLY: 1 };

export function calculateInterest(terms: Pick<LoanTerms, 'principal' | 'interestRate' | 'frequency' | 'installmentsCount'>): Cents {
  const rateHundredths = BigInt(Math.round(terms.interestRate * 100));
  const numerator = BigInt(terms.principal) * rateHundredths * BigInt(terms.installmentsCount);
  const denominator = 10_000n * BigInt(INSTALLMENTS_PER_MONTH[terms.frequency]);
  return Number(divideRoundHalfUp(numerator, denominator));
}

export function defaultFirstDueDate(startDate: DateOnly, frequency: Frequency): DateOnly {
  return dueDateAfter(startDate, frequency, 1);
}

function dueDateAfter(base: DateOnly, frequency: Frequency, periods: number): DateOnly {
  switch (frequency) {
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
  const interestAmount = calculateInterest(terms);
  const totalAmount = terms.principal + interestAmount;
  const firstDueDate = terms.firstDueDate ?? defaultFirstDueDate(terms.startDate, terms.frequency);
  return {
    firstDueDate,
    interestAmount,
    totalAmount,
    installments: buildSchedule({ ...terms, firstDueDate, interestAmount, totalAmount }),
  };
}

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
  for (let i = 1; i <= n; i++) {
    const amount = i < n ? base : loan.totalAmount - base * (n - 1);
    cumulativeAmount += amount;
    const interestUpToHere = proportion(cumulativeAmount, loan.interestAmount, loan.totalAmount);
    const interest = interestUpToHere - cumulativeInterest;
    cumulativeInterest = interestUpToHere;
    installments.push({
      number: i,
      dueDate: dueDateAfter(loan.firstDueDate, loan.frequency, i - 1),
      amount,
      principal: amount - interest,
      interest,
    });
  }
  return installments;
}
