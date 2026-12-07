/** A calendar date without time, formatted YYYY-MM-DD. Lexicographic order equals chronological order. */
export type DateOnly = string;

const PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

export function isValidDateOnly(value: string): boolean {
  const match = PATTERN.exec(value);
  if (!match) return false;
  const [, y, m, d] = match.map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

function toUtcDate(value: DateOnly): Date {
  const [y, m, d] = value.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function format(date: Date): DateOnly {
  return date.toISOString().slice(0, 10);
}

export function addDays(value: DateOnly, days: number): DateOnly {
  const date = toUtcDate(value);
  date.setUTCDate(date.getUTCDate() + days);
  return format(date);
}

/** Adds months keeping the day; if the target month is shorter, uses its last day (Jan 31 + 1 = Feb 28). */
export function addMonths(value: DateOnly, months: number): DateOnly {
  const [y, m, d] = value.split('-').map(Number);
  const monthIndex = m - 1 + months;
  const year = y + Math.floor(monthIndex / 12);
  const month = ((monthIndex % 12) + 12) % 12;
  const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return format(new Date(Date.UTC(year, month, Math.min(d, lastDay))));
}

export function daysBetween(from: DateOnly, to: DateOnly): number {
  return Math.round((toUtcDate(to).getTime() - toUtcDate(from).getTime()) / 86_400_000);
}

export function isSunday(value: DateOnly): boolean {
  return toUtcDate(value).getUTCDay() === 0;
}

/** Today's date in the given IANA time zone. */
export function todayIn(timeZone: string, now: Date = new Date()): DateOnly {
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

export function monthOf(value: DateOnly): string {
  return value.slice(0, 7);
}

export function startOfMonth(value: DateOnly): DateOnly {
  return `${value.slice(0, 7)}-01`;
}

export function endOfMonth(value: DateOnly): DateOnly {
  return addDays(addMonths(startOfMonth(value), 1), -1);
}
