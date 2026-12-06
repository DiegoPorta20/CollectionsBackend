var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, In, IsNull, LessThanOrEqual, MoreThan, MoreThanOrEqual, Repository } from 'typeorm';
import { syncWindowStart } from '../../../shared/infrastructure/database/sync-window.js';
import { LoansRepository, PaymentsRepository } from '../domain/loans.repository.js';
import { LoanOrmEntity, PaymentOrmEntity } from './loan.orm-entity.js';
let TypeOrmLoansRepository = class TypeOrmLoansRepository extends LoansRepository {
    repo;
    constructor(repo) {
        super();
        this.repo = repo;
    }
    async list(filter = {}) {
        const where = { deletedAt: IsNull() };
        if (filter.clientId)
            where.clientId = filter.clientId;
        else if (filter.clientIds) {
            if (filter.clientIds.length === 0)
                return [];
            where.clientId = In(filter.clientIds);
        }
        const rows = await this.repo.find({ where, order: { startDate: 'DESC', createdAt: 'DESC' } });
        return rows.map(toLoan);
    }
    async findById(id, options) {
        const row = await this.repo.findOneBy(options?.withDeleted ? { id } : { id, deletedAt: IsNull() });
        return row ? toLoan(row) : null;
    }
    async save(loan) {
        await this.repo.upsert({ ...loan, syncedAt: new Date() }, ['id']);
    }
    async changedSince(since) {
        const rows = since ? await this.repo.findBy({ syncedAt: MoreThan(syncWindowStart(since)) }) : await this.repo.find();
        return rows.map(toLoan);
    }
};
TypeOrmLoansRepository = __decorate([
    Injectable(),
    __param(0, InjectRepository(LoanOrmEntity)),
    __metadata("design:paramtypes", [Repository])
], TypeOrmLoansRepository);
export { TypeOrmLoansRepository };
let TypeOrmPaymentsRepository = class TypeOrmPaymentsRepository extends PaymentsRepository {
    repo;
    constructor(repo) {
        super();
        this.repo = repo;
    }
    async listByLoanIds(loanIds) {
        if (loanIds.length === 0)
            return [];
        return (await this.repo.findBy({ loanId: In(loanIds), deletedAt: IsNull() })).map(toPayment);
    }
    async list(range = {}) {
        const where = { deletedAt: IsNull() };
        if (range.from && range.to)
            where.paidAt = Between(range.from, range.to);
        else if (range.from)
            where.paidAt = MoreThanOrEqual(range.from);
        else if (range.to)
            where.paidAt = LessThanOrEqual(range.to);
        const rows = await this.repo.find({ where, order: { paidAt: 'DESC', createdAt: 'DESC' } });
        return rows.map(toPayment);
    }
    async findById(id, options) {
        const row = await this.repo.findOneBy(options?.withDeleted ? { id } : { id, deletedAt: IsNull() });
        return row ? toPayment(row) : null;
    }
    async save(payment) {
        await this.repo.upsert({ ...payment, syncedAt: new Date() }, ['id']);
    }
    async changedSince(since) {
        const rows = since ? await this.repo.findBy({ syncedAt: MoreThan(syncWindowStart(since)) }) : await this.repo.find();
        return rows.map(toPayment);
    }
};
TypeOrmPaymentsRepository = __decorate([
    Injectable(),
    __param(0, InjectRepository(PaymentOrmEntity)),
    __metadata("design:paramtypes", [Repository])
], TypeOrmPaymentsRepository);
export { TypeOrmPaymentsRepository };
function toLoan(row) {
    const { syncedAt: _syncedAt, ...loan } = row;
    return { ...loan };
}
function toPayment(row) {
    const { syncedAt: _syncedAt, ...payment } = row;
    return { ...payment };
}
//# sourceMappingURL=typeorm-loans.repository.js.map