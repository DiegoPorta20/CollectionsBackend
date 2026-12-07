import { Controller, Get, Query } from '@nestjs/common';
import { z } from 'zod';
import { fromCents } from '../../../shared/domain/money.js';
import { dateOnly } from '../../../shared/presentation/schemas.js';
import { presentPayment } from '../../loans/presentation/loan.presenter.js';
import { ReportsService } from '../application/reports.service.js';
import type { Dashboard } from '../domain/portfolio-report.js';

const rangeQuery = z
  .object({ from: dateOnly.optional(), to: dateOnly.optional(), today: dateOnly.optional() })
  .refine((q) => !q.from || !q.to || q.from <= q.to, { path: ['to'], message: 'debe ser posterior a from' });
const agendaQuery = z.object({ today: dateOnly.optional(), until: dateOnly.optional() });

@Controller()
export class ReportsController {
  constructor(private readonly reports: ReportsService) {}

  @Get('dashboard')
  async dashboard(@Query({ schema: rangeQuery }) query: z.infer<typeof rangeQuery>) {
    return presentDashboard(await this.reports.dashboard(query));
  }

  @Get('agenda')
  async agenda(@Query({ schema: agendaQuery }) query: z.infer<typeof agendaQuery>) {
    return (await this.reports.agenda(query)).map((item) => ({ ...item, amountDue: fromCents(item.amountDue) }));
  }

  @Get('payments')
  async payments(@Query({ schema: rangeQuery }) query: z.infer<typeof rangeQuery>) {
    return (await this.reports.payments(query)).map((p) => ({ ...presentPayment(p), clientId: p.clientId, clientName: p.clientName }));
  }
}

function presentDashboard(d: Dashboard) {
  const money = <T extends Record<string, unknown>>(obj: T, keys: (keyof T)[]) =>
    Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, keys.includes(k) ? fromCents(v as number) : v]));
  return {
    period: money(d.period, ['lent', 'collected', 'interestEarned', 'principalRecovered', 'lateFeesCollected', 'otherIncome', 'expenses', 'net']),
    portfolio: money(d.portfolio, ['principalOutstanding', 'receivable', 'overdue', 'interestPending']),
    totals: money(d.totals, ['lent', 'collected', 'interestEarned', 'lateFeesCollected']),
    monthly: d.monthly.map((m) => money(m, ['lent', 'collected', 'interestEarned'])),
  };
}
