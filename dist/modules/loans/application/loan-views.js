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
import { ClientsRepository } from '../../clients/domain/client.js';
import { buildLedger } from '../domain/loan-ledger.js';
import { LoansRepository, PaymentsRepository } from '../domain/loans.repository.js';
let LoanViews = class LoanViews {
    loans;
    payments;
    clients;
    constructor(loans, payments, clients) {
        this.loans = loans;
        this.payments = payments;
        this.clients = clients;
    }
    async list(filter, today) {
        return this.build(await this.loans.list(filter), today);
    }
    async one(loan, today) {
        const [view] = await this.build([loan], today);
        return view;
    }
    async build(loans, today) {
        const loanIds = loans.map((l) => l.id);
        const [payments, clients] = await Promise.all([
            this.payments.listByLoanIds(loanIds),
            this.clients.findByIds([...new Set(loans.map((l) => l.clientId))]),
        ]);
        const paymentsByLoan = groupBy(payments, (p) => p.loanId);
        const clientsById = new Map(clients.map((c) => [c.id, c]));
        return loans.map((loan) => {
            const client = clientsById.get(loan.clientId);
            return {
                loan,
                client: { id: loan.clientId, fullName: client?.fullName ?? '(cliente eliminado)', phone: client?.phone ?? null },
                ledger: buildLedger(loan, paymentsByLoan.get(loan.id) ?? [], today),
            };
        });
    }
};
LoanViews = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [LoansRepository,
        PaymentsRepository,
        ClientsRepository])
], LoanViews);
export { LoanViews };
export function groupBy(items, key) {
    const map = new Map();
    for (const item of items) {
        const k = key(item);
        const list = map.get(k);
        if (list)
            list.push(item);
        else
            map.set(k, [item]);
    }
    return map;
}
//# sourceMappingURL=loan-views.js.map