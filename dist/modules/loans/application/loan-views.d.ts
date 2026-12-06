import type { DateOnly } from '../../../shared/domain/date-only.js';
import { ClientsRepository, type Client } from '../../clients/domain/client.js';
import { type LoanLedger } from '../domain/loan-ledger.js';
import type { Loan } from '../domain/loan.js';
import { LoansRepository, PaymentsRepository, type LoanFilter } from '../domain/loans.repository.js';
export interface LoanView {
    loan: Loan;
    client: Pick<Client, 'id' | 'fullName' | 'phone'>;
    ledger: LoanLedger;
}
export declare class LoanViews {
    private readonly loans;
    private readonly payments;
    private readonly clients;
    constructor(loans: LoansRepository, payments: PaymentsRepository, clients: ClientsRepository);
    list(filter: LoanFilter, today: DateOnly): Promise<LoanView[]>;
    one(loan: Loan, today: DateOnly): Promise<LoanView>;
    private build;
}
export declare function groupBy<T, K>(items: T[], key: (item: T) => K): Map<K, T[]>;
