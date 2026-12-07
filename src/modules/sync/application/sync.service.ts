import { Injectable, Logger } from '@nestjs/common';
import { Clock } from '../../../shared/application/clock.js';
import { ClientsRepository, type Client } from '../../clients/domain/client.js';
import { MovementsRepository, type Movement } from '../../finances/domain/movement.js';
import { calculateLoan } from '../../loans/domain/loan-calculator.js';
import type { Loan, Payment } from '../../loans/domain/loan.js';
import { LoansRepository, PaymentsRepository } from '../../loans/domain/loans.repository.js';

export type SyncEntity = 'client' | 'loan' | 'payment' | 'movement';

/** How far ahead of the server a device clock may be before its timestamps are replaced by server time. */
export const MAX_CLOCK_AHEAD_MS = 2 * 60 * 1000;

export interface SyncChanges {
  clients: Client[];
  loans: Loan[];
  payments: Payment[];
  movements: Movement[];
}

export interface SyncResult extends SyncChanges {
  serverTime: Date;
  rejected: { entity: SyncEntity; id: string; reason: string }[];
}

/**
 * Offline sync for the mobile app (protocol in docs/API.md): push local changes with last-write-wins on
 * updatedAt, then pull everything written on the server since the previous sync.
 */
@Injectable()
export class SyncService {
  private readonly logger = new Logger(SyncService.name);

  constructor(
    private readonly clients: ClientsRepository,
    private readonly loans: LoansRepository,
    private readonly payments: PaymentsRepository,
    private readonly movements: MovementsRepository,
    private readonly clock: Clock,
  ) {}

  async sync(since: Date | null, changes: SyncChanges): Promise<SyncResult> {
    const rejected: SyncResult['rejected'] = [];
    const reject = (entity: SyncEntity, id: string, reason: string) => rejected.push({ entity, id, reason });

    // A device whose clock runs ahead would otherwise win every conflict. Future timestamps become "now".
    const now = this.clock.now();
    const limit = now.getTime() + MAX_CLOCK_AHEAD_MS;
    const clamp = <T extends { createdAt: Date; updatedAt: Date }>(r: T): T => ({
      ...r,
      createdAt: r.createdAt.getTime() > limit ? now : r.createdAt,
      updatedAt: r.updatedAt.getTime() > limit ? now : r.updatedAt,
    });

    for (const client of changes.clients.map(clamp)) {
      await this.apply('client', client, reject, (id) => this.clients.findById(id, { withDeleted: true }), (c) => this.clients.save(c));
    }

    for (const loan of changes.loans.map(clamp)) {
      if (!(await this.clients.findById(loan.clientId, { withDeleted: true }))) {
        reject('loan', loan.id, 'El cliente no existe');
        continue;
      }
      const calc = calculateLoan(loan);
      if (calc.interestAmount !== loan.interestAmount || calc.totalAmount !== loan.totalAmount) {
        reject('loan', loan.id, 'Los montos no coinciden con el cálculo del servidor');
        continue;
      }
      await this.apply('loan', loan, reject, (id) => this.loans.findById(id, { withDeleted: true }), (l) => this.loans.save(l));
    }

    for (const payment of changes.payments.map(clamp)) {
      const loan = await this.loans.findById(payment.loanId, { withDeleted: true });
      if (!loan) {
        reject('payment', payment.id, 'El préstamo no existe');
        continue;
      }
      await this.apply(
        'payment',
        payment,
        reject,
        (id) => this.payments.findById(id, { withDeleted: true }),
        (p) => this.payments.save(p),
        async (p) => {
          if (p.deletedAt) return null;
          const others = (await this.payments.listByLoanIds([loan.id])).filter((o) => o.id !== p.id);
          const paid = others.reduce((sum, o) => sum + o.amount, 0);
          return paid + p.amount > loan.totalAmount
            ? 'El pago supera el saldo del préstamo. Puede ser un pago duplicado: revíselo y descártelo o corrija el monto.'
            : null;
        },
      );
    }

    for (const movement of changes.movements.map(clamp)) {
      await this.apply('movement', movement, reject, (id) => this.movements.findById(id, { withDeleted: true }), (m) => this.movements.save(m));
    }

    const serverTime = this.clock.now();
    const [clients, loans, payments, movements] = await Promise.all([
      this.clients.changedSince(since),
      this.loans.changedSince(since),
      this.payments.changedSince(since),
      this.movements.changedSince(since),
    ]);
    return { serverTime, clients, loans, payments, movements, rejected };
  }

  /**
   * Last write wins: an incoming record older than (or as old as) the stored one is ignored.
   * `validate` runs only for records that would be saved and returns a rejection reason, or null.
   */
  private async apply<T extends { id: string; updatedAt: Date }>(
    entity: SyncEntity,
    incoming: T,
    reject: (entity: SyncEntity, id: string, reason: string) => void,
    find: (id: string) => Promise<T | null>,
    save: (record: T) => Promise<void>,
    validate?: (record: T) => Promise<string | null>,
  ): Promise<void> {
    try {
      const existing = await find(incoming.id);
      if (existing && existing.updatedAt.getTime() >= incoming.updatedAt.getTime()) return;
      const problem = validate ? await validate(incoming) : null;
      if (problem) {
        reject(entity, incoming.id, problem);
        return;
      }
      await save(incoming);
    } catch (error) {
      this.logger.error(`Sync of ${entity} ${incoming.id} failed`, error instanceof Error ? error.stack : String(error));
      reject(entity, incoming.id, 'Error al guardar el registro');
    }
  }
}
