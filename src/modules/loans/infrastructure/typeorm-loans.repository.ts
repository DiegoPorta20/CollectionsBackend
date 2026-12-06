import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, In, IsNull, LessThanOrEqual, MoreThan, MoreThanOrEqual, Repository, type FindOptionsWhere } from 'typeorm';
import { syncWindowStart } from '../../../shared/infrastructure/database/sync-window.js';
import type { Loan, Payment } from '../domain/loan.js';
import { LoansRepository, PaymentsRepository, type LoanFilter } from '../domain/loans.repository.js';
import { LoanOrmEntity, PaymentOrmEntity } from './loan.orm-entity.js';

@Injectable()
export class TypeOrmLoansRepository extends LoansRepository {
  constructor(@InjectRepository(LoanOrmEntity) private readonly repo: Repository<LoanOrmEntity>) {
    super();
  }

  async list(filter: LoanFilter = {}): Promise<Loan[]> {
    const where: FindOptionsWhere<LoanOrmEntity> = { deletedAt: IsNull() };
    if (filter.clientId) where.clientId = filter.clientId;
    else if (filter.clientIds) {
      if (filter.clientIds.length === 0) return [];
      where.clientId = In(filter.clientIds);
    }
    const rows = await this.repo.find({ where, order: { startDate: 'DESC', createdAt: 'DESC' } });
    return rows.map(toLoan);
  }

  async findById(id: string, options?: { withDeleted?: boolean }): Promise<Loan | null> {
    const row = await this.repo.findOneBy(options?.withDeleted ? { id } : { id, deletedAt: IsNull() });
    return row ? toLoan(row) : null;
  }

  async save(loan: Loan): Promise<void> {
    await this.repo.upsert({ ...loan, syncedAt: new Date() }, ['id']);
  }

  async changedSince(since: Date | null): Promise<Loan[]> {
    const rows = since ? await this.repo.findBy({ syncedAt: MoreThan(syncWindowStart(since)) }) : await this.repo.find();
    return rows.map(toLoan);
  }
}

@Injectable()
export class TypeOrmPaymentsRepository extends PaymentsRepository {
  constructor(@InjectRepository(PaymentOrmEntity) private readonly repo: Repository<PaymentOrmEntity>) {
    super();
  }

  async listByLoanIds(loanIds: string[]): Promise<Payment[]> {
    if (loanIds.length === 0) return [];
    return (await this.repo.findBy({ loanId: In(loanIds), deletedAt: IsNull() })).map(toPayment);
  }

  async list(range: { from?: string; to?: string } = {}): Promise<Payment[]> {
    const where: FindOptionsWhere<PaymentOrmEntity> = { deletedAt: IsNull() };
    if (range.from && range.to) where.paidAt = Between(range.from, range.to);
    else if (range.from) where.paidAt = MoreThanOrEqual(range.from);
    else if (range.to) where.paidAt = LessThanOrEqual(range.to);
    const rows = await this.repo.find({ where, order: { paidAt: 'DESC', createdAt: 'DESC' } });
    return rows.map(toPayment);
  }

  async findById(id: string, options?: { withDeleted?: boolean }): Promise<Payment | null> {
    const row = await this.repo.findOneBy(options?.withDeleted ? { id } : { id, deletedAt: IsNull() });
    return row ? toPayment(row) : null;
  }

  async save(payment: Payment): Promise<void> {
    await this.repo.upsert({ ...payment, syncedAt: new Date() }, ['id']);
  }

  async changedSince(since: Date | null): Promise<Payment[]> {
    const rows = since ? await this.repo.findBy({ syncedAt: MoreThan(syncWindowStart(since)) }) : await this.repo.find();
    return rows.map(toPayment);
  }
}

function toLoan(row: LoanOrmEntity): Loan {
  const { syncedAt: _syncedAt, ...loan } = row;
  return { ...loan };
}

function toPayment(row: PaymentOrmEntity): Payment {
  const { syncedAt: _syncedAt, ...payment } = row;
  return { ...payment };
}
