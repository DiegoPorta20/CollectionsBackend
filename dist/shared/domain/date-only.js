const PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
export function isValidDateOnly(value) {
    const match = PATTERN.exec(value);
    if (!match)
        return false;
    const [, y, m, d] = match.map(Number);
    const date = new Date(Date.UTC(y, m - 1, d));
    return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}
function toUtcDate(value) {
    const [y, m, d] = value.split('-').map(Number);
    return new Date(Date.UTC(y, m - 1, d));
}
function format(date) {
    return date.toISOString().slice(0, 10);
}
export function addDays(value, days) {
    const date = toUtcDate(value);
    date.setUTCDate(date.getUTCDate() + days);
    return format(date);
}
export function addMonths(value, months) {
    const [y, m, d] = value.split('-').map(Number);
    const monthIndex = m - 1 + months;
    const year = y + Math.floor(monthIndex / 12);
    const month = ((monthIndex % 12) + 12) % 12;
    const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    return format(new Date(Date.UTC(year, month, Math.min(d, lastDay))));
}
export function daysBetween(from, to) {
    return Math.round((toUtcDate(to).getTime() - toUtcDate(from).getTime()) / 86_400_000);
}
export function isSunday(value) {
    return toUtcDate(value).getUTCDay() === 0;
}
export function todayIn(timeZone, now = new Date()) {
    return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}
export function monthOf(value) {
    return value.slice(0, 7);
}
export function startOfMonth(value) {
    return `${value.slice(0, 7)}-01`;
}
export function endOfMonth(value) {
    return addDays(addMonths(startOfMonth(value), 1), -1);
}
//# sourceMappingURL=date-only.js.map