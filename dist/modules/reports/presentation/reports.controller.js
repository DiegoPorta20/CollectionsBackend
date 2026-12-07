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
import { Controller, Get, Query } from '@nestjs/common';
import { z } from 'zod';
import { fromCents } from '../../../shared/domain/money.js';
import { dateOnly } from '../../../shared/presentation/schemas.js';
import { presentPayment } from '../../loans/presentation/loan.presenter.js';
import { ReportsService } from '../application/reports.service.js';
const rangeQuery = z
    .object({ from: dateOnly.optional(), to: dateOnly.optional(), today: dateOnly.optional() })
    .refine((q) => !q.from || !q.to || q.from <= q.to, { path: ['to'], message: 'debe ser posterior a from' });
const agendaQuery = z.object({ today: dateOnly.optional(), until: dateOnly.optional() });
let ReportsController = class ReportsController {
    reports;
    constructor(reports) {
        this.reports = reports;
    }
    async dashboard(query) {
        return presentDashboard(await this.reports.dashboard(query));
    }
    async agenda(query) {
        return (await this.reports.agenda(query)).map((item) => ({ ...item, amountDue: fromCents(item.amountDue) }));
    }
    async payments(query) {
        return (await this.reports.payments(query)).map((p) => ({ ...presentPayment(p), clientId: p.clientId, clientName: p.clientName }));
    }
};
__decorate([
    Get('dashboard'),
    __param(0, Query({ schema: rangeQuery })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "dashboard", null);
__decorate([
    Get('agenda'),
    __param(0, Query({ schema: agendaQuery })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "agenda", null);
__decorate([
    Get('payments'),
    __param(0, Query({ schema: rangeQuery })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "payments", null);
ReportsController = __decorate([
    Controller(),
    __metadata("design:paramtypes", [ReportsService])
], ReportsController);
export { ReportsController };
function presentDashboard(d) {
    const money = (obj, keys) => Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, keys.includes(k) ? fromCents(v) : v]));
    return {
        period: money(d.period, ['lent', 'collected', 'interestEarned', 'principalRecovered', 'lateFeesCollected', 'otherIncome', 'expenses', 'net']),
        portfolio: money(d.portfolio, ['principalOutstanding', 'receivable', 'overdue', 'interestPending']),
        totals: money(d.totals, ['lent', 'collected', 'interestEarned', 'lateFeesCollected']),
        monthly: d.monthly.map((m) => money(m, ['lent', 'collected', 'interestEarned'])),
    };
}
//# sourceMappingURL=reports.controller.js.map