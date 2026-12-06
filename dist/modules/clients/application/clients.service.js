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
import { groupBy, LoanViews } from '../../loans/application/loan-views.js';
import { ClientsRepository } from '../domain/client.js';
let ClientsService = class ClientsService {
    clients;
    loanViews;
    clock;
    constructor(clients, loanViews, clock) {
        this.clients = clients;
        this.loanViews = loanViews;
        this.clock = clock;
    }
    async list(search, today) {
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
    async get(id, today) {
        const client = await this.require(id);
        return { client, loans: await this.loanViews.list({ clientId: id }, this.clock.today(today)) };
    }
    async create(input) {
        const id = input.id ?? randomUUID();
        if (await this.clients.findById(id, { withDeleted: true }))
            throw new BusinessRuleError('Ya existe un cliente con ese id');
        const now = this.clock.now();
        const client = { ...input, id, createdAt: now, updatedAt: now, deletedAt: null };
        await this.clients.save(client);
        return client;
    }
    async update(id, changes) {
        const client = { ...(await this.require(id)), ...changes, updatedAt: this.clock.now() };
        await this.clients.save(client);
        return client;
    }
    async delete(id) {
        const client = await this.require(id);
        const loans = await this.loanViews.list({ clientId: id }, this.clock.today());
        if (loans.some((v) => v.ledger.balance > 0)) {
            throw new BusinessRuleError('El cliente tiene préstamos con saldo pendiente');
        }
        const now = this.clock.now();
        await this.clients.save({ ...client, deletedAt: now, updatedAt: now });
    }
    async require(id) {
        const client = await this.clients.findById(id);
        if (!client)
            throw new NotFoundError('Cliente', id);
        return client;
    }
};
ClientsService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [ClientsRepository,
        LoanViews,
        Clock])
], ClientsService);
export { ClientsService };
//# sourceMappingURL=clients.service.js.map