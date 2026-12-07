import { calculateLoan } from './loan-calculator.js';
import { buildLedger } from './loan-ledger.js';
import type { Frequency, Loan, Payment } from './loan.js';

/** Shared test vectors from docs/CALCULOS.md. The mobile app runs the same cases. */

const terms = (principal: number, interestRate: number, frequency: Frequency, installmentsCount: number, startDate: string) => ({
  principal,
  interestRate,
  frequency,
  installmentsCount,
  startDate,
});

describe('calculateLoan', () => {
  it('case 1: 1000 at 10% in 4 weekly installments', () => {
    const result = calculateLoan(terms(100_000, 10, 'WEEKLY', 4, '2025-01-01'));
    expect(result.interestAmount).toBe(10_000);
    expect(result.totalAmount).toBe(110_000);
    expect(result.installments.map((i) => i.amount)).toEqual([27_500, 27_500, 27_500, 27_500]);
    expect(result.installments.map((i) => i.dueDate)).toEqual(['2025-01-08', '2025-01-15', '2025-01-22', '2025-01-29']);
  });

  it('case 2: monthly, clamps to the end of February; 433.33 rounds up to 433.50', () => {
    const result = calculateLoan(terms(100_000, 10, 'MONTHLY', 3, '2025-01-31'));
    expect(result.interestAmount).toBe(30_050);
    expect(result.totalAmount).toBe(130_050);
    expect(result.installments.map((i) => i.amount)).toEqual([43_350, 43_350, 43_350]);
    expect(result.installments.map((i) => i.dueDate)).toEqual(['2025-02-28', '2025-03-28', '2025-04-28']);
    expect(result.installments.map((i) => i.interest)).toEqual([10_017, 10_016, 10_017]);
  });

  it('case 3: 95.83 rounds up to 96.00 and the rounding counts as interest', () => {
    const result = calculateLoan(terms(50_000, 10, 'WEEKLY', 6, '2025-03-01'));
    expect(result.interestAmount).toBe(7_600);
    expect(result.totalAmount).toBe(57_600);
    expect(result.installments.map((i) => i.amount)).toEqual([9_600, 9_600, 9_600, 9_600, 9_600, 9_600]);
    expect(result.installments[0].dueDate).toBe('2025-03-08');
    expect(result.installments.map((i) => i.interest)).toEqual([1_267, 1_266, 1_267, 1_267, 1_266, 1_267]);
  });

  it('case 4: biweekly', () => {
    const result = calculateLoan(terms(100_000, 10, 'BIWEEKLY', 2, '2025-01-01'));
    expect(result.totalAmount).toBe(110_000);
    expect(result.installments.map((i) => i.dueDate)).toEqual(['2025-01-15', '2025-01-29']);
  });

  it('case 5: decimal rate and principal round half up', () => {
    const result = calculateLoan(terms(33_333, 7.5, 'WEEKLY', 3, '2025-01-01'));
    expect(result.interestAmount).toBe(1_917);
    expect(result.totalAmount).toBe(35_250);
    expect(result.installments.map((i) => i.amount)).toEqual([11_750, 11_750, 11_750]);
  });

  it('case 6: biweekly with a chosen first due date, 216.67 rounds up to 217 (real loan)', () => {
    const result = calculateLoan({ ...terms(100_000, 10, 'BIWEEKLY', 6, '2026-10-24'), firstDueDate: '2026-12-05' });
    expect(result.totalAmount).toBe(130_200);
    expect(result.interestAmount).toBe(30_200);
    expect(result.installments.map((i) => i.amount)).toEqual(Array(6).fill(21_700));
    expect(result.installments.map((i) => i.dueDate)).toEqual(['2026-12-05', '2026-12-19', '2027-01-02', '2027-01-16', '2027-01-30', '2027-02-13']);
  });

  it('case 7: daily, 30 installments = 1 month, no collection on Sundays', () => {
    // Starts on a Saturday: the first collection day is Monday.
    const result = calculateLoan(terms(60_000, 10, 'DAILY', 30, '2026-11-07'));
    expect(result.interestAmount).toBe(6_000);
    expect(result.totalAmount).toBe(66_000);
    expect(result.installments.every((i) => i.amount === 2_200)).toBe(true);
    const dates = result.installments.map((i) => i.dueDate);
    expect(dates.slice(0, 7)).toEqual(['2026-11-09', '2026-11-10', '2026-11-11', '2026-11-12', '2026-11-13', '2026-11-14', '2026-11-16']);
    expect(dates[29]).toBe('2026-12-12');
    expect(dates.some((d) => new Date(`${d}T00:00:00Z`).getUTCDay() === 0)).toBe(false);
  });

  it('case 8: exact installments do not change (1500 in 12 = 162.50; 1200 in 10 = 150)', () => {
    expect(calculateLoan(terms(150_000, 10, 'WEEKLY', 12, '2026-11-06')).installments[0].amount).toBe(16_250);
    expect(calculateLoan(terms(120_000, 10, 'WEEKLY', 10, '2026-10-21')).totalAmount).toBe(150_000);
  });

  it('installment parts always add up and are never negative', () => {
    const result = calculateLoan(terms(200, 0.5, 'WEEKLY', 3, '2025-01-01'));
    const sum = result.installments.reduce((s, i) => s + i.amount, 0);
    expect(sum).toBe(result.totalAmount);
    expect(result.installments.every((i) => i.interest >= 0 && i.principal >= 0)).toBe(true);
  });
});

describe('buildLedger', () => {
  const calc = calculateLoan(terms(100_000, 10, 'WEEKLY', 4, '2025-01-01'));
  const loan: Loan = {
    id: 'loan-1',
    clientId: 'client-1',
    principal: 100_000,
    interestRate: 10,
    frequency: 'WEEKLY',
    installmentsCount: 4,
    startDate: '2025-01-01',
    firstDueDate: calc.firstDueDate,
    interestAmount: calc.interestAmount,
    totalAmount: calc.totalAmount,
    lateFeePerInstallment: 100,
    notes: null,
    createdAt: new Date('2025-01-01T10:00:00Z'),
    updatedAt: new Date('2025-01-01T10:00:00Z'),
    deletedAt: null,
  };
  const payment = (id: string, amount: number, paidAt: string, lateFee = 0): Payment => ({
    id,
    loanId: loan.id,
    amount,
    lateFee,
    paidAt,
    note: null,
    createdAt: new Date(`${paidAt}T12:00:00Z`),
    updatedAt: new Date(`${paidAt}T12:00:00Z`),
    deletedAt: null,
  });

  it('applies payments FIFO and splits interest proportionally', () => {
    const ledger = buildLedger(loan, [payment('p2', 20_000, '2025-01-16', 500), payment('p1', 30_000, '2025-01-08')], '2025-01-20');
    expect(ledger.paidAmount).toBe(50_000);
    expect(ledger.balance).toBe(60_000);
    expect(ledger.payments.map((p) => p.interestPart)).toEqual([2_727, 1_818]);
    expect(ledger.interestPaid).toBe(4_545);
    expect(ledger.principalPaid).toBe(45_455);
    expect(ledger.installments.map((i) => i.status)).toEqual(['PAID', 'OVERDUE', 'PENDING', 'PENDING']);
    expect(ledger.overdueAmount).toBe(5_000);
    expect(ledger.daysOverdue).toBe(5);
    expect(ledger.status).toBe('OVERDUE');
    expect(ledger.lateFeesCollected).toBe(500);
    expect(ledger.nextDue?.number).toBe(2);
  });

  it('a partial payment before the due date is PARTIAL', () => {
    const ledger = buildLedger(loan, [payment('p1', 10_000, '2025-01-05')], '2025-01-06');
    expect(ledger.installments[0].status).toBe('PARTIAL');
    expect(ledger.status).toBe('ACTIVE');
  });

  it('ignores deleted payments and marks a fully paid loan PAID', () => {
    const deleted = { ...payment('px', 50_000, '2025-01-02'), deletedAt: new Date() };
    const ledger = buildLedger(loan, [deleted, payment('p1', 110_000, '2025-01-29')], '2025-03-01');
    expect(ledger.status).toBe('PAID');
    expect(ledger.interestPaid).toBe(10_000);
    expect(ledger.nextDue).toBeNull();
  });
});
