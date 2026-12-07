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
import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query } from '@nestjs/common';
import { z } from 'zod';
import { fromCents } from '../../../shared/domain/money.js';
import { dateOnly, idParam, uuid } from '../../../shared/presentation/schemas.js';
import { FinancesService } from '../application/finances.service.js';
import { movementFields } from './movement.schemas.js';
const createMovementSchema = z.object({ id: uuid.optional(), ...movementFields });
const updateMovementSchema = z.object(movementFields).partial();
const listQuery = z
    .object({ from: dateOnly.optional(), to: dateOnly.optional() })
    .refine((q) => !q.from || !q.to || q.from <= q.to, { path: ['to'], message: 'debe ser posterior a from' });
const yearQuery = z.object({ year: z.coerce.number().int().min(2000).max(2100).optional() });
let FinancesController = class FinancesController {
    finances;
    constructor(finances) {
        this.finances = finances;
    }
    async year(query) {
        const result = await this.finances.year(query.year);
        return {
            year: result.year,
            months: result.months.map((m) => ({ month: m.month, ...presentSummary(m) })),
            totals: presentSummary(result.totals),
        };
    }
    async list(query) {
        return (await this.finances.list(query)).map(presentMovement);
    }
    async create(body) {
        return presentMovement(await this.finances.create(body));
    }
    async update(id, body) {
        return presentMovement(await this.finances.update(id, body));
    }
    async delete(id) {
        await this.finances.delete(id);
    }
};
__decorate([
    Get('finances'),
    __param(0, Query({ schema: yearQuery })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], FinancesController.prototype, "year", null);
__decorate([
    Get('movements'),
    __param(0, Query({ schema: listQuery })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], FinancesController.prototype, "list", null);
__decorate([
    Post('movements'),
    __param(0, Body({ schema: createMovementSchema })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], FinancesController.prototype, "create", null);
__decorate([
    Patch('movements/:id'),
    __param(0, Param('id', { schema: idParam })),
    __param(1, Body({ schema: updateMovementSchema })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], FinancesController.prototype, "update", null);
__decorate([
    Delete('movements/:id'),
    HttpCode(204),
    __param(0, Param('id', { schema: idParam })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], FinancesController.prototype, "delete", null);
FinancesController = __decorate([
    Controller(),
    __metadata("design:paramtypes", [FinancesService])
], FinancesController);
export { FinancesController };
function presentSummary(s) {
    return {
        interestEarned: fromCents(s.interestEarned),
        otherIncome: fromCents(s.otherIncome),
        total: fromCents(s.total),
        expenses: fromCents(s.expenses),
        net: fromCents(s.net),
    };
}
function presentMovement(m) {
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
//# sourceMappingURL=finances.controller.js.map