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
import { idParam, todayQuery } from '../../../shared/presentation/schemas.js';
import { LoansService } from '../application/loans.service.js';
import { presentLoanDetail, presentLoanSummary, presentPreview } from './loan.presenter.js';
import { createLoanSchema, createPaymentSchema, listLoansQuery, loanTermsSchema, updateLoanSchema } from './loans.schemas.js';
let LoansController = class LoansController {
    loans;
    constructor(loans) {
        this.loans = loans;
    }
    async list(query) {
        const views = await this.loans.list({ clientId: query.clientId, status: query.status }, query.today);
        return views.map(presentLoanSummary);
    }
    preview(body) {
        return presentPreview(this.loans.preview(body));
    }
    async create(body, query) {
        return presentLoanDetail(await this.loans.create(body, query.today));
    }
    async get(id, query) {
        return presentLoanDetail(await this.loans.get(id, query.today));
    }
    async update(id, body, query) {
        return presentLoanDetail(await this.loans.updateNotes(id, body.notes, query.today));
    }
    async delete(id) {
        await this.loans.delete(id);
    }
    async addPayment(id, body, query) {
        return presentLoanDetail(await this.loans.addPayment(id, body, query.today));
    }
};
__decorate([
    Get(),
    __param(0, Query({ schema: listLoansQuery })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], LoansController.prototype, "list", null);
__decorate([
    Post('preview'),
    HttpCode(200),
    __param(0, Body({ schema: loanTermsSchema })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], LoansController.prototype, "preview", null);
__decorate([
    Post(),
    __param(0, Body({ schema: createLoanSchema })),
    __param(1, Query({ schema: todayQuery })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], LoansController.prototype, "create", null);
__decorate([
    Get(':id'),
    __param(0, Param('id', { schema: idParam })),
    __param(1, Query({ schema: todayQuery })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], LoansController.prototype, "get", null);
__decorate([
    Patch(':id'),
    __param(0, Param('id', { schema: idParam })),
    __param(1, Body({ schema: updateLoanSchema })),
    __param(2, Query({ schema: todayQuery })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], LoansController.prototype, "update", null);
__decorate([
    Delete(':id'),
    HttpCode(204),
    __param(0, Param('id', { schema: idParam })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], LoansController.prototype, "delete", null);
__decorate([
    Post(':id/payments'),
    __param(0, Param('id', { schema: idParam })),
    __param(1, Body({ schema: createPaymentSchema })),
    __param(2, Query({ schema: todayQuery })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], LoansController.prototype, "addPayment", null);
LoansController = __decorate([
    Controller('loans'),
    __metadata("design:paramtypes", [LoansService])
], LoansController);
export { LoansController };
let PaymentsController = class PaymentsController {
    loans;
    constructor(loans) {
        this.loans = loans;
    }
    async delete(id) {
        await this.loans.deletePayment(id);
    }
};
__decorate([
    Delete(':id'),
    HttpCode(204),
    __param(0, Param('id', { schema: idParam })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], PaymentsController.prototype, "delete", null);
PaymentsController = __decorate([
    Controller('payments'),
    __metadata("design:paramtypes", [LoansService])
], PaymentsController);
export { PaymentsController };
//# sourceMappingURL=loans.controller.js.map