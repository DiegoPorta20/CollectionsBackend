var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { Clock } from '../../../shared/application/clock.js';
import { BusinessRuleError, NotFoundError } from '../../../shared/domain/errors.js';
import { ClientsRepository } from '../../clients/domain/client.js';
import { calculateLoan } from '../domain/loan-calculator.js';
import { LoansRepository, PaymentsRepository } from '../domain/loans.repository.js';
import { LoanViews } from './loan-views.js';
let LoansService = class LoansService {
    loans;
    payments;
    clients;
    views;
    clock;
    constructor(loans, payments, clients, views, clock) {
        this.loans = loans;
        this.payments = payments;
        this.clients = clients;
        this.views = views;
        this.clock = clock;
    }
    preview(terms) {
        return calculateLoan(terms);
    }
    async list(filter, today) {
        const views = await this.views.list({ clientId: filter.clientId }, this.clock.today(today));
        return filter.status ? views.filter((v) => v.ledger.status === filter.status) : views;
    }
    async get(id, today) {
        return this.views.one(await this.require(id), this.clock.today(today));
    }
    async create(input, today) {
        if (!(await this.clients.findById(input.clientId)))
            throw new NotFoundError('Cliente', input.clientId);
        const id = input.id ?? randomUUID();
        if (await this.loans.findById(id, { withDeleted: true }))
            throw new BusinessRuleError('Ya existe un préstamo con ese id');
        const calc = calculateLoan(input);
        const now = this.clock.now();
        const loan = {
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
    async update(id, changes, today) {
        const defined = Object.fromEntries(Object.entries(changes).filter(([, v]) => v !== undefined));
        const loan = { ...(await this.require(id)), ...defined, updatedAt: this.clock.now() };
        await this.loans.save(loan);
        return this.views.one(loan, this.clock.today(today));
    }
    async delete(id) {
        const loan = await this.require(id);
        const payments = await this.payments.listByLoanIds([id]);
        if (payments.length > 0)
            throw new BusinessRuleError('El préstamo tiene pagos registrados. Elimine los pagos primero.');
        const now = this.clock.now();
        await this.loans.save({ ...loan, deletedAt: now, updatedAt: now });
    }
    async addPayment(loanId, input, today) {
        const loan = await this.require(loanId);
        const view = await this.views.one(loan, this.clock.today(today));
        if (input.amount <= 0)
            throw new BusinessRuleError('El monto del pago debe ser mayor a 0');
        if (input.amount > view.ledger.balance)
            throw new BusinessRuleError('El pago supera el saldo pendiente del préstamo');
        if (input.paidAt < loan.startDate)
            throw new BusinessRuleError('La fecha del pago es anterior al inicio del préstamo');
        const id = input.id ?? randomUUID();
        if (await this.payments.findById(id, { withDeleted: true }))
            throw new BusinessRuleError('Ya existe un pago con ese id');
        const now = this.clock.now();
        const payment = {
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
    async deletePayment(id) {
        const payment = await this.payments.findById(id);
        if (!payment)
            throw new NotFoundError('Pago', id);
        const now = this.clock.now();
        await this.payments.save({ ...payment, deletedAt: now, updatedAt: now });
    }
    async require(id) {
        const loan = await this.loans.findById(id);
        if (!loan)
            throw new NotFoundError('Préstamo', id);
        return loan;
    }
};
LoansService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [LoansRepository,
        PaymentsRepository,
        ClientsRepository,
        LoanViews,
        Clock])
], LoansService);
export { LoansService };
//# sourceMappingURL=loans.service.js.map