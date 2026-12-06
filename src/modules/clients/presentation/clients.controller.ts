import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query } from '@nestjs/common';
import { z } from 'zod';
import { fromCents } from '../../../shared/domain/money.js';
import { dateOnly, idParam, optionalText, todayQuery, uuid } from '../../../shared/presentation/schemas.js';
import { presentLoanSummary } from '../../loans/presentation/loan.presenter.js';
import { ClientsService, type ClientSummary } from '../application/clients.service.js';
import type { Client } from '../domain/client.js';

const clientFields = {
  fullName: z.string().trim().min(2).max(150),
  phone: optionalText(30),
  documentId: optionalText(30),
  address: optionalText(255),
  notes: optionalText(2000),
};

const createClientSchema = z.object({ id: uuid.optional(), ...clientFields });
const updateClientSchema = z.object(clientFields).partial();
const listQuery = z.object({ search: z.string().max(100).optional(), today: dateOnly.optional() });

@Controller('clients')
export class ClientsController {
  constructor(private readonly clients: ClientsService) {}

  @Get()
  async list(@Query({ schema: listQuery }) query: z.infer<typeof listQuery>) {
    return (await this.clients.list(query.search, query.today)).map(presentSummary);
  }

  @Get(':id')
  async get(@Param('id', { schema: idParam }) id: string, @Query({ schema: todayQuery }) query: z.infer<typeof todayQuery>) {
    const { client, loans } = await this.clients.get(id, query.today);
    return { ...presentClient(client), loans: loans.map(presentLoanSummary) };
  }

  @Post()
  async create(@Body({ schema: createClientSchema }) body: z.infer<typeof createClientSchema>) {
    return presentClient(await this.clients.create(body));
  }

  @Patch(':id')
  async update(@Param('id', { schema: idParam }) id: string, @Body({ schema: updateClientSchema }) body: z.infer<typeof updateClientSchema>) {
    return presentClient(await this.clients.update(id, body));
  }

  @Delete(':id')
  @HttpCode(204)
  async delete(@Param('id', { schema: idParam }) id: string) {
    await this.clients.delete(id);
  }
}

function presentClient(client: Client) {
  return {
    id: client.id,
    fullName: client.fullName,
    phone: client.phone,
    documentId: client.documentId,
    address: client.address,
    notes: client.notes,
    createdAt: client.createdAt.toISOString(),
    updatedAt: client.updatedAt.toISOString(),
  };
}

function presentSummary(summary: ClientSummary) {
  return {
    ...presentClient(summary.client),
    activeLoans: summary.activeLoans,
    balance: fromCents(summary.balance),
    overdueAmount: fromCents(summary.overdueAmount),
  };
}
