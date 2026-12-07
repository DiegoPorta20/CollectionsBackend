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
import { LoanViews } from '../../loans/application/loan-views.js';
import { buildYearFinances } from '../domain/finances-report.js';
import { MovementsRepository } from '../domain/movement.js';
let FinancesService = class FinancesService {
    movements;
    loanViews;
    clock;
    constructor(movements, loanViews, clock) {
        this.movements = movements;
        this.loanViews = loanViews;
        this.clock = clock;
    }
    async year(year) {
        const today = this.clock.today();
        const y = year ?? Number(today.slice(0, 4));
        const [loans, movements] = await Promise.all([
            this.loanViews.list({}, today),
            this.movements.list({ from: `${y}-01-01`, to: `${y}-12-31` }),
        ]);
        return buildYearFinances(y, loans.flatMap((l) => l.ledger.payments), movements);
    }
    list(range) {
        return this.movements.list(range);
    }
    async create(input) {
        const id = input.id ?? randomUUID();
        if (await this.movements.findById(id, { withDeleted: true }))
            throw new BusinessRuleError('Ya existe un movimiento con ese id');
        const now = this.clock.now();
        const movement = { ...input, id, createdAt: now, updatedAt: now, deletedAt: null };
        await this.movements.save(movement);
        return movement;
    }
    async update(id, changes) {
        const movement = { ...(await this.require(id)), ...changes, updatedAt: this.clock.now() };
        await this.movements.save(movement);
        return movement;
    }
    async delete(id) {
        const movement = await this.require(id);
        const now = this.clock.now();
        await this.movements.save({ ...movement, deletedAt: now, updatedAt: now });
    }
    async require(id) {
        const movement = await this.movements.findById(id);
        if (!movement)
            throw new NotFoundError('Movimiento', id);
        return movement;
    }
};
FinancesService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [MovementsRepository,
        LoanViews,
        Clock])
], FinancesService);
export { FinancesService };
//# sourceMappingURL=finances.service.js.map