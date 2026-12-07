import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { z } from 'zod';
import { fromCents } from '../../../shared/domain/money.js';
import { dateOnly, money, optionalText, percent, uuid } from '../../../shared/presentation/schemas.js';
import { FREQUENCIES, type Loan, type Payment } from '../../loans/domain/loan.js';
import type { Client } from '../../clients/domain/client.js';
import type { Movement } from '../../finances/domain/movement.js';
import { movementFields } from '../../finances/presentation/movement.schemas.js';
import { SyncService } from '../application/sync.service.js';

const timestamp = z.iso.datetime({ offset: true }).transform((v) => new Date(v));
const meta = { id: uuid, createdAt: timestamp, updatedAt: timestamp, deletedAt: timestamp.nullable() };

const syncSchema = z.object({
  since: timestamp.nullable(),
  clients: z
    .array(
      z.object({
        ...meta,
        fullName: z.string().trim().min(1).max(150),
        phone: optionalText(30),
        documentId: optionalText(30),
        address: optionalText(255),
        notes: optionalText(2000),
      }),
    )
    .max(5000)
    .default([]),
  loans: z
    .array(
      z.object({
        ...meta,
        clientId: uuid,
        principal: money({ min: 0.01 }),
        interestRate: percent,
        frequency: z.enum(FREQUENCIES),
        installmentsCount: z.number().int().min(1).max(120),
        startDate: dateOnly,
        firstDueDate: dateOnly,
        interestAmount: money(),
        totalAmount: money({ max: 100_000_000 }),
        lateFeePerInstallment: money().default(0),
        notes: optionalText(2000),
      }),
    )
    .max(5000)
    .default([]),
  payments: z
    .array(
      z.object({
        ...meta,
        loanId: uuid,
        amount: money({ min: 0.01 }),
        lateFee: money().default(0),
        paidAt: dateOnly,
        note: optionalText(500),
      }),
    )
    .max(20000)
    .default([]),
  movements: z
    .array(z.object({ ...meta, ...movementFields }))
    .max(20000)
    .default([]),
});

@Controller('sync')
export class SyncController {
  constructor(private readonly syncService: SyncService) {}

  @Post()
  @HttpCode(200)
  async sync(@Body({ schema: syncSchema }) body: z.infer<typeof syncSchema>) {
    const result = await this.syncService.sync(body.since, body);
    return {
      serverTime: result.serverTime.toISOString(),
      clients: result.clients.map(presentClient),
      loans: result.loans.map(presentLoan),
      payments: result.payments.map(presentPayment),
      movements: result.movements.map(presentMovement),
      rejected: result.rejected,
    };
  }
}

const iso = (d: Date | null) => (d ? d.toISOString() : null);
const meta$ = (r: { id: string; createdAt: Date; updatedAt: Date; deletedAt: Date | null }) => ({
  id: r.id,
  createdAt: iso(r.createdAt),
  updatedAt: iso(r.updatedAt),
  deletedAt: iso(r.deletedAt),
});

function presentClient(c: Client) {
  return { ...meta$(c), fullName: c.fullName, phone: c.phone, documentId: c.documentId, address: c.address, notes: c.notes };
}

function presentLoan(l: Loan) {
  return {
    ...meta$(l),
    clientId: l.clientId,
    principal: fromCents(l.principal),
    interestRate: l.interestRate,
    frequency: l.frequency,
    installmentsCount: l.installmentsCount,
    startDate: l.startDate,
    firstDueDate: l.firstDueDate,
    interestAmount: fromCents(l.interestAmount),
    totalAmount: fromCents(l.totalAmount),
    lateFeePerInstallment: fromCents(l.lateFeePerInstallment),
    notes: l.notes,
  };
}

function presentPayment(p: Payment) {
  return {
    ...meta$(p),
    loanId: p.loanId,
    amount: fromCents(p.amount),
    lateFee: fromCents(p.lateFee),
    paidAt: p.paidAt,
    note: p.note,
  };
}

function presentMovement(m: Movement) {
  return { ...meta$(m), type: m.type, amount: fromCents(m.amount), date: m.date, description: m.description };
}
