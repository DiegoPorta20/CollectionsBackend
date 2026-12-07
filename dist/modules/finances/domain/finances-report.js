import { monthOf } from '../../../shared/domain/date-only.js';
const inRange = (date, range) => date >= range.from && date <= range.to;
function summary(interestEarned, otherIncome, expenses) {
    const total = interestEarned + otherIncome;
    return { interestEarned, otherIncome, total, expenses, net: total - expenses };
}
export function summarizeFinances(payments, movements, range) {
    let interest = 0;
    let income = 0;
    let expenses = 0;
    for (const p of payments)
        if (inRange(p.payment.paidAt, range))
            interest += p.interestPart;
    for (const m of movements) {
        if (m.deletedAt || !inRange(m.date, range))
            continue;
        if (m.type === 'INCOME')
            income += m.amount;
        else
            expenses += m.amount;
    }
    return summary(interest, income, expenses);
}
export function buildYearFinances(year, payments, movements) {
    const months = Array.from({ length: 12 }, (_, i) => ({ month: `${year}-${String(i + 1).padStart(2, '0')}`, interest: 0, income: 0, expenses: 0 }));
    const byMonth = new Map(months.map((m) => [m.month, m]));
    for (const p of payments) {
        const bucket = byMonth.get(monthOf(p.payment.paidAt));
        if (bucket)
            bucket.interest += p.interestPart;
    }
    for (const m of movements) {
        const bucket = m.deletedAt ? undefined : byMonth.get(monthOf(m.date));
        if (!bucket)
            continue;
        if (m.type === 'INCOME')
            bucket.income += m.amount;
        else
            bucket.expenses += m.amount;
    }
    const lines = months.map((m) => ({ month: m.month, ...summary(m.interest, m.income, m.expenses) }));
    const sum = (key) => lines.reduce((total, m) => total + m[key], 0);
    return { year, months: lines, totals: summary(sum('interestEarned'), sum('otherIncome'), sum('expenses')) };
}
//# sourceMappingURL=finances-report.js.map