import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { Clock } from '../../../shared/application/clock.js';
import type { DateOnly } from '../../../shared/domain/date-only.js';
import { BusinessRuleError, NotFoundError } from '../../../shared/domain/errors.js';
import type { Cents } from '../../../shared/domain/money.js';
import { groupBy, LoanViews, type LoanView } from '../../loans/application/loan-views.js';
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

@Injectable()
export class ClientsService {
  constructor(
    private readonly clients: ClientsRepository,
    private readonly loanViews: LoanViews,
    private readonly clock: Clock,
  ) {}

  async list(search?: string, today?: DateOnly): Promise<ClientSummary[]> {
    const clients = await this.clients.list(search);
    const views = await this.loanViews.list({ clientIds: clients.map((c) => c.id) }, this.clock.today(today));
    const byClient = groupBy(views, (v) => v.loan.clientId);
    return clients.map((client) => {
      const open = (byClient.get(client.id) ?? []).filter((v) => v.ledger.status !== 'PAID');
      return {
        client,
        activeLoans: open.length,
        balance: open.reduce((sum, v) => sum + v.ledger.balance, 0),
        overdueAmount: open.reduce((sum, v) => sum + v.ledger.overdueAmount, 0),
      };
    });
  }

  async get(id: string, today?: DateOnly): Promise<{ client: Client; loans: LoanView[] }> {
    const client = await this.require(id);
    return { client, loans: await this.loanViews.list({ clientId: id }, this.clock.today(today)) };
  }

  async create(input: ClientInput & { id?: string }): Promise<Client> {
    const id = input.id ?? randomUUID();
    if (await this.clients.findById(id, { withDeleted: true })) throw new BusinessRuleError('Ya existe un cliente con ese id');
    const now = this.clock.now();
    const client: Client = { ...input, id, createdAt: now, updatedAt: now, deletedAt: null };
    await this.clients.save(client);
    return client;
  }

  async update(id: string, changes: Partial<ClientInput>): Promise<Client> {
    const client: Client = { ...(await this.require(id)), ...changes, updatedAt: this.clock.now() };
    await this.clients.save(client);
    return client;
  }

  /** Soft delete. Paid loans stay in the reports. */
  async delete(id: string): Promise<void> {
    const client = await this.require(id);
    const loans = await this.loanViews.list({ clientId: id }, this.clock.today());
    if (loans.some((v) => v.ledger.balance > 0)) {
      throw new BusinessRuleError('El cliente tiene préstamos con saldo pendiente');
    }
    const now = this.clock.now();
    await this.clients.save({ ...client, deletedAt: now, updatedAt: now });
  }

  private async require(id: string): Promise<Client> {
    const client = await this.clients.findById(id);
    if (!client) throw new NotFoundError('Cliente', id);
    return client;
  }
}
