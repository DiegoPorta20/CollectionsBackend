import { addDays, addMonths, isSunday } from '../../../shared/domain/date-only.js';
import { divideRoundHalfUp, proportion } from '../../../shared/domain/money.js';
const INSTALLMENTS_PER_MONTH = { DAILY: 30, WEEKLY: 4, BIWEEKLY: 2, MONTHLY: 1 };
export const INSTALLMENT_ROUNDING = 50;
export function calculateInterest(terms) {
    const rateHundredths = BigInt(Math.round(terms.interestRate * 100));
    const numerator = BigInt(terms.principal) * rateHundredths * BigInt(terms.installmentsCount);
    const denominator = 10000n * BigInt(INSTALLMENTS_PER_MONTH[terms.frequency]);
    return Number(divideRoundHalfUp(numerator, denominator));
}
export function calculateInstallment(principal, interest, installmentsCount) {
    const raw = principal + interest;
    const perInstallment = Math.ceil(raw / installmentsCount);
    return Math.ceil(perInstallment / INSTALLMENT_ROUNDING) * INSTALLMENT_ROUNDING;
}
export function defaultFirstDueDate(startDate, frequency) {
    return dueDateAfter(startDate, frequency, 1);
}
function nextCollectionDay(date) {
    const next = addDays(date, 1);
    return isSunday(next) ? addDays(next, 1) : next;
}
function dueDateAfter(base, frequency, periods) {
    switch (frequency) {
        case 'DAILY': {
            let date = base;
            for (let i = 0; i < periods; i++)
                date = nextCollectionDay(date);
            return date;
        }
        case 'WEEKLY':
            return addDays(base, 7 * periods);
        case 'BIWEEKLY':
            return addDays(base, 14 * periods);
        case 'MONTHLY':
            return addMonths(base, periods);
    }
}
export function calculateLoan(terms) {
    const installment = calculateInstallment(terms.principal, calculateInterest(terms), terms.installmentsCount);
    const totalAmount = installment * terms.installmentsCount;
    const interestAmount = totalAmount - terms.principal;
    const firstDueDate = terms.firstDueDate ?? defaultFirstDueDate(terms.startDate, terms.frequency);
    return {
        firstDueDate,
        interestAmount,
        totalAmount,
        installments: buildSchedule({ ...terms, firstDueDate, interestAmount, totalAmount }),
    };
}
export function buildSchedule(loan) {
    const n = loan.installmentsCount;
    const base = Math.floor(loan.totalAmount / n);
    const installments = [];
    let cumulativeAmount = 0;
    let cumulativeInterest = 0;
    let dueDate = loan.frequency === 'DAILY' && isSunday(loan.firstDueDate) ? addDays(loan.firstDueDate, 1) : loan.firstDueDate;
    for (let i = 1; i <= n; i++) {
        const amount = i < n ? base : loan.totalAmount - base * (n - 1);
        cumulativeAmount += amount;
        const interestUpToHere = proportion(cumulativeAmount, loan.interestAmount, loan.totalAmount);
        const interest = interestUpToHere - cumulativeInterest;
        cumulativeInterest = interestUpToHere;
        if (i > 1)
            dueDate = loan.frequency === 'DAILY' ? nextCollectionDay(dueDate) : dueDateAfter(loan.firstDueDate, loan.frequency, i - 1);
        installments.push({ number: i, dueDate, amount, principal: amount - interest, interest });
    }
    return installments;
}
//# sourceMappingURL=loan-calculator.js.map