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

/**
 * Binds the domain repository ports to their TypeORM adapters. Feature modules depend on the ports only,
 * which also avoids import cycles between clients, loans, reports and sync.
 */
@Global()
@Module({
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
export class PersistenceModule {}
