import { Clock } from '../../../shared/application/clock.js';
import { type DateOnly } from '../../../shared/domain/date-only.js';
import { ClientsRepository } from '../../clients/domain/client.js';
import { LoanViews } from '../../loans/application/loan-views.js';
import type { PaymentBreakdown } from '../../loans/domain/loan-ledger.js';
import { type AgendaItem, type Dashboard } from '../domain/portfolio-report.js';
export interface PaymentHistoryItem extends PaymentBreakdown {
    clientId: string;
    clientName: string;
}
export declare class ReportsService {
    private readonly loanViews;
    private readonly clients;
    private readonly clock;
    constructor(loanViews: LoanViews, clients: ClientsRepository, clock: Clock);
    dashboard(query: {
        from?: DateOnly;
        to?: DateOnly;
        today?: DateOnly;
    }): Promise<Dashboard>;
    agenda(query: {
        today?: DateOnly;
        until?: DateOnly;
    }): Promise<AgendaItem[]>;
    payments(query: {
        from?: DateOnly;
        to?: DateOnly;
    }): Promise<PaymentHistoryItem[]>;
}
