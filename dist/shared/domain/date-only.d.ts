export type DateOnly = string;
export declare function isValidDateOnly(value: string): boolean;
export declare function addDays(value: DateOnly, days: number): DateOnly;
export declare function addMonths(value: DateOnly, months: number): DateOnly;
export declare function daysBetween(from: DateOnly, to: DateOnly): number;
export declare function todayIn(timeZone: string, now?: Date): DateOnly;
export declare function monthOf(value: DateOnly): string;
export declare function startOfMonth(value: DateOnly): DateOnly;
export declare function endOfMonth(value: DateOnly): DateOnly;
