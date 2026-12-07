import { type DateOnly } from '../../../shared/domain/date-only.js';
import { type Cents } from '../../../shared/domain/money.js';
import type { Frequency } from './loan.js';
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
export declare const INSTALLMENT_ROUNDING: Cents;
export declare function calculateInterest(terms: Pick<LoanTerms, 'principal' | 'interestRate' | 'frequency' | 'installmentsCount'>): Cents;
export declare function calculateInstallment(principal: Cents, interest: Cents, installmentsCount: number): Cents;
export declare function defaultFirstDueDate(startDate: DateOnly, frequency: Frequency): DateOnly;
export interface LoanCalculation {
    firstDueDate: DateOnly;
    interestAmount: Cents;
    totalAmount: Cents;
    installments: ScheduledInstallment[];
}
export declare function calculateLoan(terms: LoanTerms): LoanCalculation;
export declare function buildSchedule(loan: {
    frequency: Frequency;
    installmentsCount: number;
    firstDueDate: DateOnly;
    interestAmount: Cents;
    totalAmount: Cents;
}): ScheduledInstallment[];
