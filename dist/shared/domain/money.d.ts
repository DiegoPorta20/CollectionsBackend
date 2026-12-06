export type Cents = number;
export declare function toCents(amount: number): Cents;
export declare function fromCents(cents: Cents): number;
export declare function decimalStringToCents(value: string | number): Cents;
export declare function centsToDecimalString(cents: Cents): string;
export declare function divideRoundHalfUp(numerator: bigint, denominator: bigint): bigint;
export declare function proportion(value: Cents, part: Cents, whole: Cents): Cents;
