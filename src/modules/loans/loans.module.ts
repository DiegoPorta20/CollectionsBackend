import { Module } from '@nestjs/common';
import { LoanViews } from './application/loan-views.js';
import { LoansService } from './application/loans.service.js';
import { LoansController, PaymentsController } from './presentation/loans.controller.js';

@Module({
  controllers: [LoansController, PaymentsController],
  providers: [LoansService, LoanViews],
  exports: [LoanViews],
})
export class LoansModule {}
