var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var SyncService_1;
import { Injectable, Logger } from '@nestjs/common';
import { Clock } from '../../../shared/application/clock.js';
import { ClientsRepository } from '../../clients/domain/client.js';
import { MovementsRepository } from '../../finances/domain/movement.js';
import { calculateLoan } from '../../loans/domain/loan-calculator.js';
import { LoansRepository, PaymentsRepository } from '../../loans/domain/loans.repository.js';
export const MAX_CLOCK_AHEAD_MS = 2 * 60 * 1000;
let SyncService = SyncService_1 = class SyncService {
    clients;
    loans;
    payments;
    movements;
    clock;
    logger = new Logger(SyncService_1.name);
    constructor(clients, loans, payments, movements, clock) {
        this.clients = clients;
        this.loans = loans;
        this.payments = payments;
        this.movements = movements;
        this.clock = clock;
    }
    async sync(since, changes) {
        const rejected = [];
        const reject = (entity, id, reason) => rejected.push({ entity, id, reason });
        const now = this.clock.now();
        const limit = now.getTime() + MAX_CLOCK_AHEAD_MS;
        const clamp = (r) => ({
            ...r,
            createdAt: r.createdAt.getTime() > limit ? now : r.createdAt,
            updatedAt: r.updatedAt.getTime() > limit ? now : r.updatedAt,
        });
        for (const client of changes.clients.map(clamp)) {
            await this.apply('client', client, reject, (id) => this.clients.findById(id, { withDeleted: true }), (c) => this.clients.save(c));
        }
        for (const loan of changes.loans.map(clamp)) {
            if (!(await this.clients.findById(loan.clientId, { withDeleted: true }))) {
                reject('loan', loan.id, 'El cliente no existe');
                continue;
            }
            const calc = calculateLoan(loan);
            if (calc.interestAmount !== loan.interestAmount || calc.totalAmount !== loan.totalAmount) {
                reject('loan', loan.id, 'Los montos no coinciden con el cálculo del servidor');
                continue;
            }
            await this.apply('loan', loan, reject, (id) => this.loans.findById(id, { withDeleted: true }), (l) => this.loans.save(l));
        }
        for (const payment of changes.payments.map(clamp)) {
            const loan = await this.loans.findById(payment.loanId, { withDeleted: true });
            if (!loan) {
                reject('payment', payment.id, 'El préstamo no existe');
                continue;
            }
            await this.apply('payment', payment, reject, (id) => this.payments.findById(id, { withDeleted: true }), (p) => this.payments.save(p), async (p) => {
                if (p.deletedAt)
                    return null;
                const others = (await this.payments.listByLoanIds([loan.id])).filter((o) => o.id !== p.id);
                const paid = others.reduce((sum, o) => sum + o.amount, 0);
                return paid + p.amount > loan.totalAmount
                    ? 'El pago supera el saldo del préstamo. Puede ser un pago duplicado: revíselo y descártelo o corrija el monto.'
                    : null;
            });
        }
        for (const movement of changes.movements.map(clamp)) {
            await this.apply('movement', movement, reject, (id) => this.movements.findById(id, { withDeleted: true }), (m) => this.movements.save(m));
        }
        const serverTime = this.clock.now();
        const [clients, loans, payments, movements] = await Promise.all([
            this.clients.changedSince(since),
            this.loans.changedSince(since),
            this.payments.changedSince(since),
            this.movements.changedSince(since),
        ]);
        return { serverTime, clients, loans, payments, movements, rejected };
    }
    async apply(entity, incoming, reject, find, save, validate) {
        try {
            const existing = await find(incoming.id);
            if (existing && existing.updatedAt.getTime() >= incoming.updatedAt.getTime())
                return;
            const problem = validate ? await validate(incoming) : null;
            if (problem) {
                reject(entity, incoming.id, problem);
                return;
            }
            await save(incoming);
        }
        catch (error) {
            this.logger.error(`Sync of ${entity} ${incoming.id} failed`, error instanceof Error ? error.stack : String(error));
            reject(entity, incoming.id, 'Error al guardar el registro');
        }
    }
};
SyncService = SyncService_1 = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [ClientsRepository,
        LoansRepository,
        PaymentsRepository,
        MovementsRepository,
        Clock])
], SyncService);
export { SyncService };
//# sourceMappingURL=sync.service.js.map