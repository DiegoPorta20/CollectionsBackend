import { Clock } from '../../../shared/application/clock.js';
import type { DateOnly } from '../../../shared/domain/date-only.js';
import type { Cents } from '../../../shared/domain/money.js';
import { LoanViews, type LoanView } from '../../loans/application/loan-views.js';
import { ClientsRepository, type Client } from '../domain/client.js';
export interface ClientInput {
    fullName: string;
    phone: string | null;
    documentId: string | null;
    address: string | null;
    notes: string | null;
}
export interface ClientSummary {
    client: Client;
    activeLoans: number;
    balance: Cents;
    overdueAmount: Cents;
}
export declare class ClientsService {
    private readonly clients;
    private readonly loanViews;
    private readonly clock;
    constructor(clients: ClientsRepository, loanViews: LoanViews, clock: Clock);
    list(search?: string, today?: DateOnly): Promise<ClientSummary[]>;
    get(id: string, today?: DateOnly): Promise<{
        client: Client;
        loans: LoanView[];
    }>;
    create(input: ClientInput & {
        id?: string;
    }): Promise<Client>;
    update(id: string, changes: Partial<ClientInput>): Promise<Client>;
    delete(id: string): Promise<void>;
    private require;
}
