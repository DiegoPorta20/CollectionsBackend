import { calculateLoan } from '../../loans/domain/loan-calculator.js';
import { breakDownPayments } from '../../loans/domain/loan-ledger.js';
import type { Payment } from '../../loans/domain/loan.js';
import { buildYearFinances, summarizeFinances } from './finances-report.js';
import type { Movement, MovementType } from './movement.js';

// Shared case "Cuentas del mes" in docs/CALCULOS.md: loan case 1 (1000 at 10 % in 4 weekly), payments of 300
// (01-08) and 200 (01-16), interest 27.27 + 18.18 = 45.45.
const calc = calculateLoan({ principal: 100_000, interestRate: 10, frequency: 'WEEKLY', installmentsCount: 4, startDate: '2025-01-01' });

function pay(amount: number, paidAt: string): Payment {
  const at = new Date(`${paidAt}T12:00:00Z`);
  return { id: `p-${paidAt}`, loanId: 'L', amount, lateFee: 0, paidAt, note: null, createdAt: at, updatedAt: at, deletedAt: null };
}

function movement(type: MovementType, amount: number, date: string, deleted = false): Movement {
  const at = new Date(`${date}T12:00:00Z`);
  return { id: `${type}-${date}-${amount}`, type, amount, date, description: 'x', createdAt: at, updatedAt: at, deletedAt: deleted ? at : null };
}

const payments = breakDownPayments(calc, [pay(30_000, '2025-01-08'), pay(20_000, '2025-01-16')]);
const movements = [
  movement('INCOME', 55_000, '2025-01-10'),
  movement('EXPENSE', 232_800, '2025-01-31'),
  movement('EXPENSE', 10_000, '2025-02-03'),
  movement('INCOME', 99_900, '2025-02-05', true),
  movement('EXPENSE', 5_000, '2024-12-31'),
];

describe('buildYearFinances', () => {
  const year = buildYearFinances(2025, payments, movements);

  it('adds the profit and other income, subtracts expenses per month', () => {
    expect(year.months).toHaveLength(12);
    expect(year.months[0]).toEqual({ month: '2025-01', interestEarned: 4_545, otherIncome: 55_000, total: 59_545, expenses: 232_800, net: -173_255 });
    expect(year.months[1]).toEqual({ month: '2025-02', interestEarned: 0, otherIncome: 0, total: 0, expenses: 10_000, net: -10_000 });
    expect(year.months[11]).toMatchObject({ month: '2025-12', net: 0 });
  });

  it('totals the year and ignores deleted movements and other years', () => {
    expect(year.totals).toEqual({ interestEarned: 4_545, otherIncome: 55_000, total: 59_545, expenses: 242_800, net: -183_255 });
  });
});

describe('summarizeFinances', () => {
  it('uses only what is dated inside the range', () => {
    expect(summarizeFinances(payments, movements, { from: '2025-01-01', to: '2025-01-15' })).toEqual({
      interestEarned: 2_727,
      otherIncome: 55_000,
      total: 57_727,
      expenses: 0,
      net: 57_727,
    });
  });
});
