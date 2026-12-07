var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Global, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ClientsRepository } from '../../../modules/clients/domain/client.js';
import { ClientOrmEntity } from '../../../modules/clients/infrastructure/client.orm-entity.js';
import { TypeOrmClientsRepository } from '../../../modules/clients/infrastructure/typeorm-clients.repository.js';
import { MovementsRepository } from '../../../modules/finances/domain/movement.js';
import { MovementOrmEntity } from '../../../modules/finances/infrastructure/movement.orm-entity.js';
import { TypeOrmMovementsRepository } from '../../../modules/finances/infrastructure/typeorm-movements.repository.js';
import { LoansRepository, PaymentsRepository } from '../../../modules/loans/domain/loans.repository.js';
import { LoanOrmEntity, PaymentOrmEntity } from '../../../modules/loans/infrastructure/loan.orm-entity.js';
import { TypeOrmLoansRepository, TypeOrmPaymentsRepository } from '../../../modules/loans/infrastructure/typeorm-loans.repository.js';
import { Clock } from '../../application/clock.js';
let PersistenceModule = class PersistenceModule {
};
PersistenceModule = __decorate([
    Global(),
    Module({
        imports: [TypeOrmModule.forFeature([ClientOrmEntity, LoanOrmEntity, PaymentOrmEntity, MovementOrmEntity])],
        providers: [
            Clock,
            { provide: ClientsRepository, useClass: TypeOrmClientsRepository },
            { provide: LoansRepository, useClass: TypeOrmLoansRepository },
            { provide: PaymentsRepository, useClass: TypeOrmPaymentsRepository },
            { provide: MovementsRepository, useClass: TypeOrmMovementsRepository },
        ],
        exports: [Clock, ClientsRepository, LoansRepository, PaymentsRepository, MovementsRepository],
    })
], PersistenceModule);
export { PersistenceModule };
//# sourceMappingURL=persistence.module.js.map