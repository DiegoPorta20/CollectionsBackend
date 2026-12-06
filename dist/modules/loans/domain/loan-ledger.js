import { daysBetween } from '../../../shared/domain/date-only.js';
import { proportion } from '../../../shared/domain/money.js';
import { buildSchedule } from './loan-calculator.js';
export function sortPayments(payments) {
    return [...payments].sort((a, b) => a.paidAt.localeCompare(b.paidAt) ||
        a.createdAt.getTime() - b.createdAt.getTime() ||
        a.id.localeCompare(b.id));
}
export function breakDownPayments(loan, payments) {
    let cumulativePaid = 0;
    let cumulativeInterest = 0;
    return sortPayments(payments).map((payment) => {
        cumulativePaid += payment.amount;
        const interestUpToHere = proportion(Math.min(cumulativePaid, loan.totalAmount), loan.interestAmount, loan.totalAmount);
        const interestPart = interestUpToHere - cumulativeInterest;
        cumulativeInterest = interestUpToHere;
        return { payment, interestPart, principalPart: payment.amount - interestPart };
    });
}
export function buildLedger(loan, payments, today) {
    const active = payments.filter((p) => !p.deletedAt);
    const breakdown = breakDownPayments(loan, active);
    const paidAmount = active.reduce((sum, p) => sum + p.amount, 0);
    const interestPaid = breakdown.reduce((sum, p) => sum + p.interestPart, 0);
    let remaining = paidAmount;
    const installments = buildSchedule(loan).map((installment) => {
        const paid = Math.min(installment.amount, remaining);
        remaining -= paid;
        return { ...installment, paidAmount: paid, status: installmentStatus(installment, paid, today) };
    });
    const overdue = installments.filter((i) => i.status === 'OVERDUE');
    const balance = Math.max(loan.totalAmount - paidAmount, 0);
    const status = balance === 0 ? 'PAID' : overdue.length > 0 ? 'OVERDUE' : 'ACTIVE';
    return {
        installments,
        payments: breakdown,
        paidAmount,
        balance,
        interestPaid,
        principalPaid: paidAmount - interestPaid,
        lateFeesCollected: active.reduce((sum, p) => sum + p.lateFee, 0),
        overdueAmount: overdue.reduce((sum, i) => sum + i.amount - i.paidAmount, 0),
        overdueInstallments: overdue.length,
        daysOverdue: overdue.length > 0 ? daysBetween(overdue[0].dueDate, today) : 0,
        nextDue: installments.find((i) => i.status !== 'PAID') ?? null,
        status,
    };
}
function installmentStatus(installment, paid, today) {
    if (paid >= installment.amount)
        return 'PAID';
    if (installment.dueDate < today)
        return 'OVERDUE';
    return paid > 0 ? 'PARTIAL' : 'PENDING';
}
//# sourceMappingURL=loan-ledger.js.map