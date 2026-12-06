export function toCents(amount) {
    return Math.round(Number((amount * 100).toFixed(4)));
}
export function fromCents(cents) {
    return cents / 100;
}
export function decimalStringToCents(value) {
    if (typeof value === 'number')
        return toCents(value);
    const negative = value.startsWith('-');
    const [whole, fraction = ''] = value.replace('-', '').split('.');
    const cents = Number(whole) * 100 + Number(fraction.padEnd(2, '0').slice(0, 2));
    return negative ? -cents : cents;
}
export function centsToDecimalString(cents) {
    const sign = cents < 0 ? '-' : '';
    const abs = Math.abs(cents);
    return `${sign}${Math.trunc(abs / 100)}.${String(abs % 100).padStart(2, '0')}`;
}
export function divideRoundHalfUp(numerator, denominator) {
    const quotient = numerator / denominator;
    const remainder = numerator % denominator;
    return remainder * 2n >= denominator ? quotient + 1n : quotient;
}
export function proportion(value, part, whole) {
    if (whole === 0)
        return 0;
    return Number(divideRoundHalfUp(BigInt(value) * BigInt(part), BigInt(whole)));
}
//# sourceMappingURL=money.js.map