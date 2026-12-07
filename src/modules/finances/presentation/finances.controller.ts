import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query } from '@nestjs/common';
import { z } from 'zod';
import { fromCents } from '../../../shared/domain/money.js';
import { dateOnly, idParam, uuid } from '../../../shared/presentation/schemas.js';
import { FinancesService } from '../application/finances.service.js';
import type { FinanceSummary } from '../domain/finances-report.js';
import type { Movement } from '../domain/movement.js';
import { movementFields } from './movement.schemas.js';

const createMovementSchema = z.object({ id: uuid.optional(), ...movementFields });
const updateMovementSchema = z.object(movementFields).partial();
const listQuery = z
  .object({ from: dateOnly.optional(), to: dateOnly.optional() })
  .refine((q) => !q.from || !q.to || q.from <= q.to, { path: ['to'], message: 'debe ser posterior a from' });
const yearQuery = z.object({ year: z.coerce.number().int().min(2000).max(2100).optional() });

@Controller()
export class FinancesController {
  constructor(private readonly finances: FinancesService) {}

  @Get('finances')
  async year(@Query({ schema: yearQuery }) query: z.infer<typeof yearQuery>) {
    const result = await this.finances.year(query.year);
    return {
      year: result.year,
      months: result.months.map((m) => ({ month: m.month, ...presentSummary(m) })),
      totals: presentSummary(result.totals),
    };
  }

  @Get('movements')
  async list(@Query({ schema: listQuery }) query: z.infer<typeof listQuery>) {
    return (await this.finances.list(query)).map(presentMovement);
  }

  @Post('movements')
  async create(@Body({ schema: createMovementSchema }) body: z.infer<typeof createMovementSchema>) {
    return presentMovement(await this.finances.create(body));
  }

  @Patch('movements/:id')
  async update(@Param('id', { schema: idParam }) id: string, @Body({ schema: updateMovementSchema }) body: z.infer<typeof updateMovementSchema>) {
    return presentMovement(await this.finances.update(id, body));
  }

  @Delete('movements/:id')
  @HttpCode(204)
  async delete(@Param('id', { schema: idParam }) id: string) {
    await this.finances.delete(id);
  }
}

function presentSummary(s: FinanceSummary) {
  return {
    interestEarned: fromCents(s.interestEarned),
    otherIncome: fromCents(s.otherIncome),
    total: fromCents(s.total),
    expenses: fromCents(s.expenses),
    net: fromCents(s.net),
  };
}

function presentMovement(m: Movement) {
  return {
    id: m.id,
    type: m.type,
    amount: fromCents(m.amount),
    date: m.date,
    description: m.description,
    createdAt: m.createdAt.toISOString(),
    updatedAt: m.updatedAt.toISOString(),
  };
}
