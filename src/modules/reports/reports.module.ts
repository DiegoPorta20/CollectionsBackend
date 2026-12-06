import { Module } from '@nestjs/common';
import { LoansModule } from '../loans/loans.module.js';
import { ReportsService } from './application/reports.service.js';
import { ReportsController } from './presentation/reports.controller.js';

@Module({
  imports: [LoansModule],
  controllers: [ReportsController],
  providers: [ReportsService],
})
export class ReportsModule {}
