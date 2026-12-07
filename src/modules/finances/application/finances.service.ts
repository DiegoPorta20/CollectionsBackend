import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { Clock } from '../../../shared/application/clock.js';
import type { DateOnly } from '../../../shared/domain/date-only.js';
import { BusinessRuleError, NotFoundError } from '../../../shared/domain/errors.js';
import type { Cents } from '../../../shared/domain/money.js';
import { LoanViews } from '../../loans/application/loan-views.js';
import { buildYearFinances, type YearFinances } from '../domain/finances-report.js';
import { MovementsRepository, type Movement, type MovementType } from '../domain/movement.js';

export interface MovementInput {
  type: MovementType;
  amount: Cents;
  date: DateOnly;
  description: string;
}

/** Income and expenses outside the lending business, and the monthly accounts that combine them with the profit. */
@Injectable()
export class FinancesService {
  constructor(
    private readonly movements: MovementsRepository,
    private readonly loanViews: LoanViews,
    private readonly clock: Clock,
  ) {}

  async year(year?: number): Promise<YearFinances> {
    const today = this.clock.today();
    const y = year ?? Number(today.slice(0, 4));
    const [loans, movements] = await Promise.all([
      this.loanViews.list({}, today),
      this.movements.list({ from: `${y}-01-01`, to: `${y}-12-31` }),
    ]);
    return buildYearFinances(y, loans.flatMap((l) => l.ledger.payments), movements);
  }

  list(range: { from?: DateOnly; to?: DateOnly }): Promise<Movement[]> {
    return this.movements.list(range);
  }

  async create(input: MovementInput & { id?: string }): Promise<Movement> {
    const id = input.id ?? randomUUID();
    if (await this.movements.findById(id, { withDeleted: true })) throw new BusinessRuleError('Ya existe un movimiento con ese id');
    const now = this.clock.now();
    const movement: Movement = { ...input, id, createdAt: now, updatedAt: now, deletedAt: null };
    await this.movements.save(movement);
    return movement;
  }

  async update(id: string, changes: Partial<MovementInput>): Promise<Movement> {
    const movement: Movement = { ...(await this.require(id)), ...changes, updatedAt: this.clock.now() };
    await this.movements.save(movement);
    return movement;
  }

  /** Soft delete, so the deletion reaches the phone on its next sync. */
  async delete(id: string): Promise<void> {
    const movement = await this.require(id);
    const now = this.clock.now();
    await this.movements.save({ ...movement, deletedAt: now, updatedAt: now });
  }

  private async require(id: string): Promise<Movement> {
    const movement = await this.movements.findById(id);
    if (!movement) throw new NotFoundError('Movimiento', id);
    return movement;
  }
}
