import { Clock } from '../../../shared/application/clock.js';
import { ClientsRepository, type Client } from '../../clients/domain/client.js';
import { MovementsRepository, type Movement } from '../../finances/domain/movement.js';
import type { Loan, Payment } from '../../loans/domain/loan.js';
import { LoansRepository, PaymentsRepository } from '../../loans/domain/loans.repository.js';
export type SyncEntity = 'client' | 'loan' | 'payment' | 'movement';
export declare const MAX_CLOCK_AHEAD_MS: number;
export interface SyncChanges {
    clients: Client[];
    loans: Loan[];
    payments: Payment[];
    movements: Movement[];
}
export interface SyncResult extends SyncChanges {
    serverTime: Date;
    rejected: {
        entity: SyncEntity;
        id: string;
        reason: string;
    }[];
}
export declare class SyncService {
    private readonly clients;
    private readonly loans;
    private readonly payments;
    private readonly movements;
    private readonly clock;
    private readonly logger;
    constructor(clients: ClientsRepository, loans: LoansRepository, payments: PaymentsRepository, movements: MovementsRepository, clock: Clock);
    sync(since: Date | null, changes: SyncChanges): Promise<SyncResult>;
    private apply;
}
