import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { Clock } from '../../../shared/application/clock.js';
import type { DateOnly } from '../../../shared/domain/date-only.js';
import { BusinessRuleError, NotFoundError } from '../../../shared/domain/errors.js';
import type { Cents } from '../../../shared/domain/money.js';
import { ClientsRepository } from '../../clients/domain/client.js';
import { calculateLoan, type LoanCalculation, type LoanTerms } from '../domain/loan-calculator.js';
import type { Loan, LoanStatus, Payment } from '../domain/loan.js';
import { LoansRepository, PaymentsRepository } from '../domain/loans.repository.js';
import { LoanViews, type LoanView } from './loan-views.js';

export interface CreateLoanInput extends LoanTerms {
  id?: string;
  clientId: string;
  lateFeePerInstallment?: Cents;
  notes?: string | null;
}

export interface CreatePaymentInput {
  id?: string;
  amount: Cents;
  lateFee?: Cents;
  paidAt: DateOnly;
  note?: string | null;
}

@Injectable()
export class LoansService {
  constructor(
    private readonly loans: LoansRepository,
    private readonly payments: PaymentsRepository,
    private readonly clients: ClientsRepository,
    private readonly views: LoanViews,
    private readonly clock: Clock,
  ) {}

  preview(terms: LoanTerms): LoanCalculation {
    return calculateLoan(terms);
  }

  async list(filter: { clientId?: string; status?: LoanStatus }, today?: DateOnly): Promise<LoanView[]> {
    const views = await this.views.list({ clientId: filter.clientId }, this.clock.today(today));
    return filter.status ? views.filter((v) => v.ledger.status === filter.status) : views;
  }

  async get(id: string, today?: DateOnly): Promise<LoanView> {
    return this.views.one(await this.require(id), this.clock.today(today));
  }

  async create(input: CreateLoanInput, today?: DateOnly): Promise<LoanView> {
    if (!(await this.clients.findById(input.clientId))) throw new NotFoundError('Cliente', input.clientId);
    const id = input.id ?? randomUUID();
    if (await this.loans.findById(id, { withDeleted: true })) throw new BusinessRuleError('Ya existe un préstamo con ese id');

    const calc = calculateLoan(input);
    const now = this.clock.now();
    const loan: Loan = {
      id,
      clientId: input.clientId,
      principal: input.principal,
      interestRate: input.interestRate,
      frequency: input.frequency,
      installmentsCount: input.installmentsCount,
      startDate: input.startDate,
      firstDueDate: calc.firstDueDate,
      interestAmount: calc.interestAmount,
      totalAmount: calc.totalAmount,
      lateFeePerInstallment: input.lateFeePerInstallment ?? 0,
      notes: input.notes ?? null,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    };
    await this.loans.save(loan);
    return this.views.one(loan, this.clock.today(today));
  }

  async update(id: string, changes: { notes?: string | null; lateFeePerInstallment?: Cents }, today?: DateOnly): Promise<LoanView> {
    const defined = Object.fromEntries(Object.entries(changes).filter(([, v]) => v !== undefined));
    const loan = { ...(await this.require(id)), ...defined, updatedAt: this.clock.now() };
    await this.loans.save(loan);
    return this.views.one(loan, this.clock.today(today));
  }

  async delete(id: string): Promise<void> {
    const loan = await this.require(id);
    const payments = await this.payments.listByLoanIds([id]);
    if (payments.length > 0) throw new BusinessRuleError('El préstamo tiene pagos registrados. Elimine los pagos primero.');
    const now = this.clock.now();
    await this.loans.save({ ...loan, deletedAt: now, updatedAt: now });
  }

  async addPayment(loanId: string, input: CreatePaymentInput, today?: DateOnly): Promise<LoanView> {
    const loan = await this.require(loanId);
    const view = await this.views.one(loan, this.clock.today(today));
    if (input.amount <= 0) throw new BusinessRuleError('El monto del pago debe ser mayor a 0');
    if (input.amount > view.ledger.balance) throw new BusinessRuleError('El pago supera el saldo pendiente del préstamo');
    if (input.paidAt < loan.startDate) throw new BusinessRuleError('La fecha del pago es anterior al inicio del préstamo');
    const id = input.id ?? randomUUID();
    if (await this.payments.findById(id, { withDeleted: true })) throw new BusinessRuleError('Ya existe un pago con ese id');

    const now = this.clock.now();
    const payment: Payment = {
      id,
      loanId,
      amount: input.amount,
      lateFee: input.lateFee ?? 0,
      paidAt: input.paidAt,
      note: input.note ?? null,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    };
    await this.payments.save(payment);
    return this.views.one(loan, this.clock.today(today));
  }

  async deletePayment(id: string): Promise<void> {
    const payment = await this.payments.findById(id);
    if (!payment) throw new NotFoundError('Pago', id);
    const now = this.clock.now();
    await this.payments.save({ ...payment, deletedAt: now, updatedAt: now });
  }

  private async require(id: string): Promise<Loan> {
    const loan = await this.loans.findById(id);
    if (!loan) throw new NotFoundError('Préstamo', id);
    return loan;
  }
}
