import { fromCents } from '../../../shared/domain/money.js';
import type { LoanCalculation } from '../domain/loan-calculator.js';
import type { InstallmentState, PaymentBreakdown } from '../domain/loan-ledger.js';
import type { LoanView } from '../application/loan-views.js';

/** Maps domain read models (cents) to the JSON contract in docs/API.md (decimal amounts). */

export function presentLoanSummary({ loan, client, ledger }: LoanView) {
  return {
    id: loan.id,
    clientId: loan.clientId,
    clientName: client.fullName,
    principal: fromCents(loan.principal),
    interestRate: loan.interestRate,
    frequency: loan.frequency,
    installmentsCount: loan.installmentsCount,
    startDate: loan.startDate,
    firstDueDate: loan.firstDueDate,
    interestAmount: fromCents(loan.interestAmount),
    totalAmount: fromCents(loan.totalAmount),
    installmentAmount: fromCents(ledger.installments[0]?.amount ?? 0),
    lateFeePerInstallment: fromCents(loan.lateFeePerInstallment),
    notes: loan.notes,
    paidAmount: fromCents(ledger.paidAmount),
    balance: fromCents(ledger.balance),
    principalPaid: fromCents(ledger.principalPaid),
    interestPaid: fromCents(ledger.interestPaid),
    lateFeesCollected: fromCents(ledger.lateFeesCollected),
    overdueAmount: fromCents(ledger.overdueAmount),
    overdueInstallments: ledger.overdueInstallments,
    daysOverdue: ledger.daysOverdue,
    nextDueDate: ledger.nextDue?.dueDate ?? null,
    nextDueAmount: ledger.nextDue ? fromCents(ledger.nextDue.amount - ledger.nextDue.paidAmount) : null,
    status: ledger.status,
    createdAt: loan.createdAt.toISOString(),
    updatedAt: loan.updatedAt.toISOString(),
  };
}

export function presentLoanDetail(view: LoanView) {
  return {
    ...presentLoanSummary(view),
    installments: view.ledger.installments.map(presentInstallment),
    payments: [...view.ledger.payments].reverse().map(presentPayment),
  };
}

export function presentInstallment(i: InstallmentState | (Omit<InstallmentState, 'paidAmount' | 'status'> & Partial<InstallmentState>)) {
  return {
    number: i.number,
    dueDate: i.dueDate,
    amount: fromCents(i.amount),
    principal: fromCents(i.principal),
    interest: fromCents(i.interest),
    paidAmount: fromCents(i.paidAmount ?? 0),
    status: i.status ?? 'PENDING',
  };
}

export function presentPayment({ payment, interestPart, principalPart }: PaymentBreakdown) {
  return {
    id: payment.id,
    loanId: payment.loanId,
    amount: fromCents(payment.amount),
    lateFee: fromCents(payment.lateFee),
    paidAt: payment.paidAt,
    note: payment.note,
    interestPart: fromCents(interestPart),
    principalPart: fromCents(principalPart),
    createdAt: payment.createdAt.toISOString(),
    updatedAt: payment.updatedAt.toISOString(),
  };
}

export function presentPreview(calc: LoanCalculation) {
  return {
    firstDueDate: calc.firstDueDate,
    interestAmount: fromCents(calc.interestAmount),
    totalAmount: fromCents(calc.totalAmount),
    installments: calc.installments.map(presentInstallment),
  };
}
