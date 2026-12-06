import { Module } from '@nestjs/common';
import { LoansModule } from '../loans/loans.module.js';
import { ClientsService } from './application/clients.service.js';
import { ClientsController } from './presentation/clients.controller.js';

@Module({
  imports: [LoansModule],
  controllers: [ClientsController],
  providers: [ClientsService],
})
export class ClientsModule {}
