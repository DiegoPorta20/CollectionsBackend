import { type DateOnly } from '../../../shared/domain/date-only.js';
import { type Cents } from '../../../shared/domain/money.js';
import { type ScheduledInstallment } from './loan-calculator.js';
import type { InstallmentStatus, Loan, LoanStatus, Payment } from './loan.js';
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
export declare function sortPayments(payments: Payment[]): Payment[];
export declare function breakDownPayments(loan: Pick<Loan, 'interestAmount' | 'totalAmount'>, payments: Payment[]): PaymentBreakdown[];
export declare function buildLedger(loan: Loan, payments: Payment[], today: DateOnly): LoanLedger;
