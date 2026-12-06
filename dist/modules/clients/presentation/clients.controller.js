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
import { dateOnly, idParam, optionalText, todayQuery, uuid } from '../../../shared/presentation/schemas.js';
import { presentLoanSummary } from '../../loans/presentation/loan.presenter.js';
import { ClientsService } from '../application/clients.service.js';
const clientFields = {
    fullName: z.string().trim().min(2).max(150),
    phone: optionalText(30),
    documentId: optionalText(30),
    address: optionalText(255),
    notes: optionalText(2000),
};
const createClientSchema = z.object({ id: uuid.optional(), ...clientFields });
const updateClientSchema = z.object(clientFields).partial();
const listQuery = z.object({ search: z.string().max(100).optional(), today: dateOnly.optional() });
let ClientsController = class ClientsController {
    clients;
    constructor(clients) {
        this.clients = clients;
    }
    async list(query) {
        return (await this.clients.list(query.search, query.today)).map(presentSummary);
    }
    async get(id, query) {
        const { client, loans } = await this.clients.get(id, query.today);
        return { ...presentClient(client), loans: loans.map(presentLoanSummary) };
    }
    async create(body) {
        return presentClient(await this.clients.create(body));
    }
    async update(id, body) {
        return presentClient(await this.clients.update(id, body));
    }
    async delete(id) {
        await this.clients.delete(id);
    }
};
__decorate([
    Get(),
    __param(0, Query({ schema: listQuery })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ClientsController.prototype, "list", null);
__decorate([
    Get(':id'),
    __param(0, Param('id', { schema: idParam })),
    __param(1, Query({ schema: todayQuery })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], ClientsController.prototype, "get", null);
__decorate([
    Post(),
    __param(0, Body({ schema: createClientSchema })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ClientsController.prototype, "create", null);
__decorate([
    Patch(':id'),
    __param(0, Param('id', { schema: idParam })),
    __param(1, Body({ schema: updateClientSchema })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], ClientsController.prototype, "update", null);
__decorate([
    Delete(':id'),
    HttpCode(204),
    __param(0, Param('id', { schema: idParam })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ClientsController.prototype, "delete", null);
ClientsController = __decorate([
    Controller('clients'),
    __metadata("design:paramtypes", [ClientsService])
], ClientsController);
export { ClientsController };
function presentClient(client) {
    return {
        id: client.id,
        fullName: client.fullName,
        phone: client.phone,
        documentId: client.documentId,
        address: client.address,
        notes: client.notes,
        createdAt: client.createdAt.toISOString(),
        updatedAt: client.updatedAt.toISOString(),
    };
}
function presentSummary(summary) {
    return {
        ...presentClient(summary.client),
        activeLoans: summary.activeLoans,
        balance: fromCents(summary.balance),
        overdueAmount: fromCents(summary.overdueAmount),
    };
}
//# sourceMappingURL=clients.controller.js.map