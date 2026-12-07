import { Clock } from '../../../shared/application/clock.js';
import type { DateOnly } from '../../../shared/domain/date-only.js';
import type { Cents } from '../../../shared/domain/money.js';
import { ClientsRepository } from '../../clients/domain/client.js';
import { type LoanCalculation, type LoanTerms } from '../domain/loan-calculator.js';
import type { LoanStatus } from '../domain/loan.js';
import { LoansRepository, PaymentsRepository } from '../domain/loans.repository.js';
import { LoanViews, type LoanView } from './loan-views.js';
export interface CreateLoanInput extends LoanTerms {
    id?: string;
    clientId: string;
    lateFeePerInstallment?: Cents;
    notes?: string | null;
}
export interface CreatePaymentInput {
    id?: string;
    amount: Cents;
    lateFee?: Cents;
    paidAt: DateOnly;
    note?: string | null;
}
export declare class LoansService {
    private readonly loans;
    private readonly payments;
    private readonly clients;
    private readonly views;
    private readonly clock;
    constructor(loans: LoansRepository, payments: PaymentsRepository, clients: ClientsRepository, views: LoanViews, clock: Clock);
    preview(terms: LoanTerms): LoanCalculation;
    list(filter: {
        clientId?: string;
        status?: LoanStatus;
    }, today?: DateOnly): Promise<LoanView[]>;
    get(id: string, today?: DateOnly): Promise<LoanView>;
    create(input: CreateLoanInput, today?: DateOnly): Promise<LoanView>;
    update(id: string, changes: {
        notes?: string | null;
        lateFeePerInstallment?: Cents;
    }, today?: DateOnly): Promise<LoanView>;
    delete(id: string): Promise<void>;
    addPayment(loanId: string, input: CreatePaymentInput, today?: DateOnly): Promise<LoanView>;
    deletePayment(id: string): Promise<void>;
    private require;
}
