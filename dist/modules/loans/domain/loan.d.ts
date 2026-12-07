import type { DateOnly } from '../../../shared/domain/date-only.js';
import type { Cents } from '../../../shared/domain/money.js';
export declare const FREQUENCIES: readonly ["DAILY", "WEEKLY", "BIWEEKLY", "MONTHLY"];
export type Frequency = (typeof FREQUENCIES)[number];
export interface Loan {
    id: string;
    clientId: string;
    principal: Cents;
    interestRate: number;
    frequency: Frequency;
    installmentsCount: number;
    startDate: DateOnly;
    firstDueDate: DateOnly;
    interestAmount: Cents;
    totalAmount: Cents;
    lateFeePerInstallment: Cents;
    notes: string | null;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date | null;
}
export interface Payment {
    id: string;
    loanId: string;
    amount: Cents;
    lateFee: Cents;
    paidAt: DateOnly;
    note: string | null;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date | null;
}
export type InstallmentStatus = 'PAID' | 'PARTIAL' | 'PENDING' | 'OVERDUE';
export type LoanStatus = 'ACTIVE' | 'OVERDUE' | 'PAID';
