import type { Frequency } from '../domain/loan.js';
export declare class LoanOrmEntity {
    id: string;
    clientId: string;
    principal: number;
    interestRate: number;
    frequency: Frequency;
    installmentsCount: number;
    startDate: string;
    firstDueDate: string;
    interestAmount: number;
    totalAmount: number;
    lateFeePerInstallment: number;
    notes: string | null;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date | null;
    syncedAt: Date;
}
export declare class PaymentOrmEntity {
    id: string;
    loanId: string;
    amount: number;
    lateFee: number;
    paidAt: string;
    note: string | null;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date | null;
    syncedAt: Date;
}
