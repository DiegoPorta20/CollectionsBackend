import { calculateLoan } from '../../loans/domain/loan-calculator.js';
import { buildLedger } from '../../loans/domain/loan-ledger.js';
import type { Loan, Payment } from '../../loans/domain/loan.js';
import { buildAgenda, buildDashboard, type ReportLoan } from './portfolio-report.js';

function makeLoan(id: string, principal: number, startDate: string, installmentsCount = 4): Loan {
  const calc = calculateLoan({ principal, interestRate: 10, frequency: 'WEEKLY', installmentsCount, startDate });
  const at = new Date(`${startDate}T10:00:00Z`);
  return {
    id,
    clientId: `client-${id}`,
    principal,
    interestRate: 10,
    frequency: 'WEEKLY',
    installmentsCount,
    startDate,
    firstDueDate: calc.firstDueDate,
    interestAmount: calc.interestAmount,
    totalAmount: calc.totalAmount,
    lateFeePerInstallment: 100,
    notes: null,
    createdAt: at,
    updatedAt: at,
    deletedAt: null,
  };
}

function pay(loanId: string, amount: number, paidAt: string, lateFee = 0): Payment {
  const at = new Date(`${paidAt}T12:00:00Z`);
  return { id: `${loanId}-${paidAt}`, loanId, amount, lateFee, paidAt, note: null, createdAt: at, updatedAt: at, deletedAt: null };
}

function report(loan: Loan, payments: Payment[], today: string): ReportLoan {
  return { loan, client: { id: loan.clientId, fullName: `Cliente ${loan.id}`, phone: null }, ledger: buildLedger(loan, payments, today) };
}

describe('buildDashboard', () => {
  const today = '2025-02-10';
  const loanA = makeLoan('A', 100_000, '2025-01-01'); // total 1100, fully paid in January
  const loanB = makeLoan('B', 200_000, '2025-02-01'); // total 2200, first payment in February
  const loans = [
    report(loanA, [pay('A', 55_000, '2025-01-15'), pay('A', 55_000, '2025-01-29', 1_000)], today),
    report(loanB, [pay('B', 55_000, '2025-02-08')], today),
  ];

  it('computes the period, the open portfolio and totals; late fees stay outside accounting', () => {
    const d = buildDashboard(loans, { from: '2025-02-01', to: '2025-02-28' }, 2);
    expect(d.period).toMatchObject({ lent: 200_000, collected: 55_000, interestEarned: 5_000, principalRecovered: 50_000, newLoans: 1 });
    expect(d.portfolio).toMatchObject({ principalOutstanding: 150_000, receivable: 165_000, interestPending: 15_000, activeLoans: 1 });
    expect(d.totals).toEqual({ lent: 300_000, collected: 165_000, interestEarned: 15_000, lateFeesCollected: 1_000 });
  });

  it('groups the last 12 months', () => {
    const d = buildDashboard(loans, { from: '2025-02-01', to: '2025-02-28' }, 2);
    expect(d.monthly).toHaveLength(12);
    expect(d.monthly[0].month).toBe('2024-03');
    expect(d.monthly.at(-2)).toEqual({ month: '2025-01', lent: 100_000, collected: 110_000, interestEarned: 10_000 });
    expect(d.monthly.at(-1)).toEqual({ month: '2025-02', lent: 200_000, collected: 55_000, interestEarned: 5_000 });
  });
});

describe('buildAgenda', () => {
  it('lists unpaid installments up to the date, overdue first', () => {
    const loan = makeLoan('C', 100_000, '2025-01-01'); // due 01-08, 01-15, 01-22, 01-29
    const items = buildAgenda([report(loan, [pay('C', 30_000, '2025-01-08')], '2025-01-22')], '2025-01-22', '2025-01-22');
    expect(items.map((i) => [i.installmentNumber, i.amountDue, i.isOverdue, i.daysOverdue])).toEqual([
      [2, 25_000, true, 7],
      [3, 27_500, false, 0],
    ]);
  });
});
