import { addDays, addMonths } from '../../../shared/domain/date-only.js';
import { divideRoundHalfUp, proportion } from '../../../shared/domain/money.js';
const INSTALLMENTS_PER_MONTH = { WEEKLY: 4, BIWEEKLY: 2, MONTHLY: 1 };
export function calculateInterest(terms) {
    const rateHundredths = BigInt(Math.round(terms.interestRate * 100));
    const numerator = BigInt(terms.principal) * rateHundredths * BigInt(terms.installmentsCount);
    const denominator = 10000n * BigInt(INSTALLMENTS_PER_MONTH[terms.frequency]);
    return Number(divideRoundHalfUp(numerator, denominator));
}
export function defaultFirstDueDate(startDate, frequency) {
    return dueDateAfter(startDate, frequency, 1);
}
function dueDateAfter(base, frequency, periods) {
    switch (frequency) {
        case 'WEEKLY':
            return addDays(base, 7 * periods);
        case 'BIWEEKLY':
            return addDays(base, 14 * periods);
        case 'MONTHLY':
            return addMonths(base, periods);
    }
}
export function calculateLoan(terms) {
    const interestAmount = calculateInterest(terms);
    const totalAmount = terms.principal + interestAmount;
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
    for (let i = 1; i <= n; i++) {
        const amount = i < n ? base : loan.totalAmount - base * (n - 1);
        cumulativeAmount += amount;
        const interestUpToHere = proportion(cumulativeAmount, loan.interestAmount, loan.totalAmount);
        const interest = interestUpToHere - cumulativeInterest;
        cumulativeInterest = interestUpToHere;
        installments.push({
            number: i,
            dueDate: dueDateAfter(loan.firstDueDate, loan.frequency, i - 1),
            amount,
            principal: amount - interest,
            interest,
        });
    }
    return installments;
}
//# sourceMappingURL=loan-calculator.js.map