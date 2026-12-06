import { daysBetween, type DateOnly } from '../../../shared/domain/date-only.js';
import { proportion, type Cents } from '../../../shared/domain/money.js';
import { buildSchedule, type ScheduledInstallment } from './loan-calculator.js';
import type { InstallmentStatus, Loan, LoanStatus, Payment } from './loan.js';

/** Applies payments to a loan's schedule (FIFO) and derives balances. Spec: docs/CALCULOS.md. */

export interface InstallmentState extends ScheduledInstallment {
  paidAmount: Cents;
  status: InstallmentStatus;
}

export interface PaymentBreakdown {
  payment: Payment;
  interestPart: Cents;
  principalPart: Cents;
}

export interface LoanLedger {
  installments: InstallmentState[];
  payments: PaymentBreakdown[];
  paidAmount: Cents;
  balance: Cents;
  interestPaid: Cents;
  principalPaid: Cents;
  lateFeesCollected: Cents;
  overdueAmount: Cents;
  overdueInstallments: number;
  daysOverdue: number;
  nextDue: InstallmentState | null;
  status: LoanStatus;
}

export function sortPayments(payments: Payment[]): Payment[] {
  return [...payments].sort(
    (a, b) =>
      a.paidAt.localeCompare(b.paidAt) ||
      a.createdAt.getTime() - b.createdAt.getTime() ||
      a.id.localeCompare(b.id),
  );
}

/** Splits each payment into interest and principal, proportionally and without cumulative rounding drift. */
export function breakDownPayments(loan: Pick<Loan, 'interestAmount' | 'totalAmount'>, payments: Payment[]): PaymentBreakdown[] {
  let cumulativePaid = 0;
  let cumulativeInterest = 0;
  return sortPayments(payments).map((payment) => {
    cumulativePaid += payment.amount;
    const interestUpToHere = proportion(Math.min(cumulativePaid, loan.totalAmount), loan.interestAmount, loan.totalAmount);
    const interestPart = interestUpToHere - cumulativeInterest;
    cumulativeInterest = interestUpToHere;
    return { payment, interestPart, principalPart: payment.amount - interestPart };
  });
}

export function buildLedger(loan: Loan, payments: Payment[], today: DateOnly): LoanLedger {
  const active = payments.filter((p) => !p.deletedAt);
  const breakdown = breakDownPayments(loan, active);
  const paidAmount = active.reduce((sum, p) => sum + p.amount, 0);
  const interestPaid = breakdown.reduce((sum, p) => sum + p.interestPart, 0);

  let remaining = paidAmount;
  const installments: InstallmentState[] = buildSchedule(loan).map((installment) => {
    const paid = Math.min(installment.amount, remaining);
    remaining -= paid;
    return { ...installment, paidAmount: paid, status: installmentStatus(installment, paid, today) };
  });

  const overdue = installments.filter((i) => i.status === 'OVERDUE');
  const balance = Math.max(loan.totalAmount - paidAmount, 0);
  const status: LoanStatus = balance === 0 ? 'PAID' : overdue.length > 0 ? 'OVERDUE' : 'ACTIVE';

  return {
    installments,
    payments: breakdown,
    paidAmount,
    balance,
    interestPaid,
    principalPaid: paidAmount - interestPaid,
    lateFeesCollected: active.reduce((sum, p) => sum + p.lateFee, 0),
    overdueAmount: overdue.reduce((sum, i) => sum + i.amount - i.paidAmount, 0),
    overdueInstallments: overdue.length,
    daysOverdue: overdue.length > 0 ? daysBetween(overdue[0].dueDate, today) : 0,
    nextDue: installments.find((i) => i.status !== 'PAID') ?? null,
    status,
  };
}

function installmentStatus(installment: ScheduledInstallment, paid: Cents, today: DateOnly): InstallmentStatus {
  if (paid >= installment.amount) return 'PAID';
  if (installment.dueDate < today) return 'OVERDUE';
  return paid > 0 ? 'PARTIAL' : 'PENDING';
}
