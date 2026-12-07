var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Injectable } from '@nestjs/common';
import { Clock } from '../../../shared/application/clock.js';
import { endOfMonth, startOfMonth } from '../../../shared/domain/date-only.js';
import { ClientsRepository } from '../../clients/domain/client.js';
import { MovementsRepository } from '../../finances/domain/movement.js';
import { LoanViews } from '../../loans/application/loan-views.js';
import { buildAgenda, buildDashboard } from '../domain/portfolio-report.js';
let ReportsService = class ReportsService {
    loanViews;
    clients;
    movements;
    clock;
    constructor(loanViews, clients, movements, clock) {
        this.loanViews = loanViews;
        this.clients = clients;
        this.movements = movements;
        this.clock = clock;
    }
    async dashboard(query) {
        const today = this.clock.today(query.today);
        const from = query.from ?? startOfMonth(today);
        const to = query.to ?? endOfMonth(from);
        const [loans, clients, movements] = await Promise.all([
            this.loanViews.list({}, today),
            this.clients.list(),
            this.movements.list({ from, to }),
        ]);
        return buildDashboard(loans, { from, to }, clients.length, movements);
    }
    async agenda(query) {
        const today = this.clock.today(query.today);
        return buildAgenda(await this.loanViews.list({}, today), today, query.until ?? today);
    }
    async payments(query) {
        const loans = await this.loanViews.list({}, this.clock.today());
        return loans
            .flatMap(({ client, ledger }) => ledger.payments.map((p) => ({ ...p, clientId: client.id, clientName: client.fullName })))
            .filter((p) => (!query.from || p.payment.paidAt >= query.from) && (!query.to || p.payment.paidAt <= query.to))
            .sort((a, b) => b.payment.paidAt.localeCompare(a.payment.paidAt) || b.payment.createdAt.getTime() - a.payment.createdAt.getTime());
    }
};
ReportsService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [LoanViews,
        ClientsRepository,
        MovementsRepository,
        Clock])
], ReportsService);
export { ReportsService };
//# sourceMappingURL=reports.service.js.map