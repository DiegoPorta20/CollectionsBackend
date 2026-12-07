import { addMonths, daysBetween, monthOf, startOfMonth, type DateOnly } from '../../../shared/domain/date-only.js';
import type { Cents } from '../../../shared/domain/money.js';
import { summarizeFinances } from '../../finances/domain/finances-report.js';
import type { Movement } from '../../finances/domain/movement.js';
import type { LoanLedger } from '../../loans/domain/loan-ledger.js';
import type { Loan } from '../../loans/domain/loan.js';

/** Pure reporting over loans and their ledgers. Spec: "Indicadores del panel" in docs/CALCULOS.md. */

export interface ReportLoan {
  loan: Loan;
  client: { id: string; fullName: string; phone: string | null };
  ledger: LoanLedger;
}

export interface Dashboard {
  period: {
    from: DateOnly;
    to: DateOnly;
    lent: Cents;
    collected: Cents;
    interestEarned: Cents;
    principalRecovered: Cents;
    lateFeesCollected: Cents;
    newLoans: number;
    /** Movements outside the lending business ("Cuentas"). */
    otherIncome: Cents;
    expenses: Cents;
    /** interestEarned + otherIncome - expenses */
    net: Cents;
  };
  portfolio: {
    principalOutstanding: Cents;
    receivable: Cents;
    overdue: Cents;
    interestPending: Cents;
    activeLoans: number;
    overdueLoans: number;
    clients: number;
  };
  totals: { lent: Cents; collected: Cents; interestEarned: Cents; lateFeesCollected: Cents };
  monthly: { month: string; lent: Cents; collected: Cents; interestEarned: Cents }[];
}

const inRange = (date: DateOnly, from: DateOnly, to: DateOnly) => date >= from && date <= to;

export function buildDashboard(
  loans: ReportLoan[],
  range: { from: DateOnly; to: DateOnly },
  clientsCount: number,
  movements: Movement[] = [],
): Dashboard {
  const payments = loans.flatMap((l) => l.ledger.payments);
  const finances = summarizeFinances(payments, movements, range);
  const open = loans.filter((l) => l.ledger.status !== 'PAID');
  const sum = <T>(items: T[], value: (item: T) => number) => items.reduce((total, item) => total + value(item), 0);

  const periodLoans = loans.filter((l) => inRange(l.loan.startDate, range.from, range.to));
  const periodPayments = payments.filter((p) => inRange(p.payment.paidAt, range.from, range.to));
  const collected = sum(periodPayments, (p) => p.payment.amount);
  const interestEarned = sum(periodPayments, (p) => p.interestPart);

  const firstMonth = addMonths(startOfMonth(range.to), -11);
  const monthly = Array.from({ length: 12 }, (_, i) => ({ month: monthOf(addMonths(firstMonth, i)), lent: 0, collected: 0, interestEarned: 0 }));
  const byMonth = new Map(monthly.map((m) => [m.month, m]));
  for (const l of loans) {
    const bucket = byMonth.get(monthOf(l.loan.startDate));
    if (bucket) bucket.lent += l.loan.principal;
  }
  for (const p of payments) {
    const bucket = byMonth.get(monthOf(p.payment.paidAt));
    if (bucket) {
      bucket.collected += p.payment.amount;
      bucket.interestEarned += p.interestPart;
    }
  }

  return {
    period: {
      from: range.from,
      to: range.to,
      lent: sum(periodLoans, (l) => l.loan.principal),
      collected,
      interestEarned,
      principalRecovered: collected - interestEarned,
      lateFeesCollected: sum(periodPayments, (p) => p.payment.lateFee),
      newLoans: periodLoans.length,
      otherIncome: finances.otherIncome,
      expenses: finances.expenses,
      net: finances.net,
    },
    portfolio: {
      principalOutstanding: sum(open, (l) => l.loan.principal - l.ledger.principalPaid),
      receivable: sum(open, (l) => l.ledger.balance),
      overdue: sum(open, (l) => l.ledger.overdueAmount),
      interestPending: sum(open, (l) => l.loan.interestAmount - l.ledger.interestPaid),
      activeLoans: open.length,
      overdueLoans: open.filter((l) => l.ledger.status === 'OVERDUE').length,
      clients: clientsCount,
    },
    totals: {
      lent: sum(loans, (l) => l.loan.principal),
      collected: sum(payments, (p) => p.payment.amount),
      interestEarned: sum(payments, (p) => p.interestPart),
      lateFeesCollected: sum(payments, (p) => p.payment.lateFee),
    },
    monthly,
  };
}

export interface AgendaItem {
  loanId: string;
  clientId: string;
  clientName: string;
  phone: string | null;
  installmentNumber: number;
  installmentsCount: number;
  dueDate: DateOnly;
  amountDue: Cents;
  isOverdue: boolean;
  daysOverdue: number;
}

/** Unpaid installments due on or before `until`, oldest first. */
export function buildAgenda(loans: ReportLoan[], today: DateOnly, until: DateOnly): AgendaItem[] {
  return loans
    .flatMap(({ loan, client, ledger }) =>
      ledger.installments
        .filter((i) => i.status !== 'PAID' && i.dueDate <= until)
        .map((i) => ({
          loanId: loan.id,
          clientId: client.id,
          clientName: client.fullName,
          phone: client.phone,
          installmentNumber: i.number,
          installmentsCount: loan.installmentsCount,
          dueDate: i.dueDate,
          amountDue: i.amount - i.paidAmount,
          isOverdue: i.dueDate < today,
          daysOverdue: i.dueDate < today ? daysBetween(i.dueDate, today) : 0,
        })),
    )
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate) || a.clientName.localeCompare(b.clientName));
}
