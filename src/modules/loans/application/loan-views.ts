import { Injectable } from '@nestjs/common';
import type { DateOnly } from '../../../shared/domain/date-only.js';
import { ClientsRepository, type Client } from '../../clients/domain/client.js';
import { buildLedger, type LoanLedger } from '../domain/loan-ledger.js';
import type { Loan } from '../domain/loan.js';
import { LoansRepository, PaymentsRepository, type LoanFilter } from '../domain/loans.repository.js';

/** A loan with its client and the balances derived from its payments. */
export interface LoanView {
  loan: Loan;
  client: Pick<Client, 'id' | 'fullName' | 'phone'>;
  ledger: LoanLedger;
}

/** Read side shared by loans, clients and reports: loads loans with their payments and builds ledgers. */
@Injectable()
export class LoanViews {
  constructor(
    private readonly loans: LoansRepository,
    private readonly payments: PaymentsRepository,
    private readonly clients: ClientsRepository,
  ) {}

  async list(filter: LoanFilter, today: DateOnly): Promise<LoanView[]> {
    return this.build(await this.loans.list(filter), today);
  }

  async one(loan: Loan, today: DateOnly): Promise<LoanView> {
    const [view] = await this.build([loan], today);
    return view;
  }

  private async build(loans: Loan[], today: DateOnly): Promise<LoanView[]> {
    const loanIds = loans.map((l) => l.id);
    const [payments, clients] = await Promise.all([
      this.payments.listByLoanIds(loanIds),
      this.clients.findByIds([...new Set(loans.map((l) => l.clientId))]),
    ]);
    const paymentsByLoan = groupBy(payments, (p) => p.loanId);
    const clientsById = new Map(clients.map((c) => [c.id, c]));
    return loans.map((loan) => {
      const client = clientsById.get(loan.clientId);
      return {
        loan,
        client: { id: loan.clientId, fullName: client?.fullName ?? '(cliente eliminado)', phone: client?.phone ?? null },
        ledger: buildLedger(loan, paymentsByLoan.get(loan.id) ?? [], today),
      };
    });
  }
}

export function groupBy<T, K>(items: T[], key: (item: T) => K): Map<K, T[]> {
  const map = new Map<K, T[]>();
  for (const item of items) {
    const k = key(item);
    const list = map.get(k);
    if (list) list.push(item);
    else map.set(k, [item]);
  }
  return map;
}
