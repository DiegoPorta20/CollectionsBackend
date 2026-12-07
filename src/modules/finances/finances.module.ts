import { Module } from '@nestjs/common';
import { LoansModule } from '../loans/loans.module.js';
import { FinancesService } from './application/finances.service.js';
import { FinancesController } from './presentation/finances.controller.js';

@Module({
  imports: [LoansModule],
  controllers: [FinancesController],
  providers: [FinancesService],
})
export class FinancesModule {}
