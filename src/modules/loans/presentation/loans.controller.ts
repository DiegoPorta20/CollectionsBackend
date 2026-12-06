import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query } from '@nestjs/common';
import { z } from 'zod';
import { idParam, todayQuery } from '../../../shared/presentation/schemas.js';
import { LoansService } from '../application/loans.service.js';
import { presentLoanDetail, presentLoanSummary, presentPreview } from './loan.presenter.js';
import { createLoanSchema, createPaymentSchema, listLoansQuery, loanTermsSchema, updateLoanSchema, type CreateLoanBody } from './loans.schemas.js';

@Controller('loans')
export class LoansController {
  constructor(private readonly loans: LoansService) {}

  @Get()
  async list(@Query({ schema: listLoansQuery }) query: z.infer<typeof listLoansQuery>) {
    const views = await this.loans.list({ clientId: query.clientId, status: query.status }, query.today);
    return views.map(presentLoanSummary);
  }

  @Post('preview')
  @HttpCode(200)
  preview(@Body({ schema: loanTermsSchema }) body: z.infer<typeof loanTermsSchema>) {
    return presentPreview(this.loans.preview(body));
  }

  @Post()
  async create(@Body({ schema: createLoanSchema }) body: CreateLoanBody, @Query({ schema: todayQuery }) query: z.infer<typeof todayQuery>) {
    return presentLoanDetail(await this.loans.create(body, query.today));
  }

  @Get(':id')
  async get(@Param('id', { schema: idParam }) id: string, @Query({ schema: todayQuery }) query: z.infer<typeof todayQuery>) {
    return presentLoanDetail(await this.loans.get(id, query.today));
  }

  @Patch(':id')
  async update(
    @Param('id', { schema: idParam }) id: string,
    @Body({ schema: updateLoanSchema }) body: z.infer<typeof updateLoanSchema>,
    @Query({ schema: todayQuery }) query: z.infer<typeof todayQuery>,
  ) {
    return presentLoanDetail(await this.loans.updateNotes(id, body.notes, query.today));
  }

  @Delete(':id')
  @HttpCode(204)
  async delete(@Param('id', { schema: idParam }) id: string) {
    await this.loans.delete(id);
  }

  @Post(':id/payments')
  async addPayment(
    @Param('id', { schema: idParam }) id: string,
    @Body({ schema: createPaymentSchema }) body: z.infer<typeof createPaymentSchema>,
    @Query({ schema: todayQuery }) query: z.infer<typeof todayQuery>,
  ) {
    return presentLoanDetail(await this.loans.addPayment(id, body, query.today));
  }
}

@Controller('payments')
export class PaymentsController {
  constructor(private readonly loans: LoansService) {}

  @Delete(':id')
  @HttpCode(204)
  async delete(@Param('id', { schema: idParam }) id: string) {
    await this.loans.deletePayment(id);
  }
}
