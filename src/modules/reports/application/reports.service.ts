import { Injectable } from '@nestjs/common';
import { Clock } from '../../../shared/application/clock.js';
import { endOfMonth, startOfMonth, type DateOnly } from '../../../shared/domain/date-only.js';
import { ClientsRepository } from '../../clients/domain/client.js';
import { MovementsRepository } from '../../finances/domain/movement.js';
import { LoanViews } from '../../loans/application/loan-views.js';
import type { PaymentBreakdown } from '../../loans/domain/loan-ledger.js';
import { buildAgenda, buildDashboard, type AgendaItem, type Dashboard } from '../domain/portfolio-report.js';

export interface PaymentHistoryItem extends PaymentBreakdown {
  clientId: string;
  clientName: string;
}

@Injectable()
export class ReportsService {
  constructor(
    private readonly loanViews: LoanViews,
    private readonly clients: ClientsRepository,
    private readonly movements: MovementsRepository,
    private readonly clock: Clock,
  ) {}

  async dashboard(query: { from?: DateOnly; to?: DateOnly; today?: DateOnly }): Promise<Dashboard> {
    const today = this.clock.today(query.today);
    const from = query.from ?? startOfMonth(today);
    const to = query.to ?? endOfMonth(from);
    const [loans, clients, movements] = await Promise.all([
      this.loanViews.list({}, today),
      this.clients.list(),
      this.movements.list({ from, to }),
    ]);
    return buildDashboard(loans, { from, to }, clients.length, movements);
  }

  async agenda(query: { today?: DateOnly; until?: DateOnly }): Promise<AgendaItem[]> {
    const today = this.clock.today(query.today);
    return buildAgenda(await this.loanViews.list({}, today), today, query.until ?? today);
  }

  async payments(query: { from?: DateOnly; to?: DateOnly }): Promise<PaymentHistoryItem[]> {
    const loans = await this.loanViews.list({}, this.clock.today());
    return loans
      .flatMap(({ client, ledger }) => ledger.payments.map((p) => ({ ...p, clientId: client.id, clientName: client.fullName })))
      .filter((p) => (!query.from || p.payment.paidAt >= query.from) && (!query.to || p.payment.paidAt <= query.to))
      .sort(
        (a, b) =>
          b.payment.paidAt.localeCompare(a.payment.paidAt) || b.payment.createdAt.getTime() - a.payment.createdAt.getTime(),
      );
  }
}
