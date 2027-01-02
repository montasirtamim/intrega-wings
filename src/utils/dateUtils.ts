/**
 * Centralized local-timezone-safe date utilities for Intrega Wings.
 * Avoids `toISOString().slice(0, 10)` so dates never shift off-by-one near UTC midnight.
 */

const MS_PER_DAY = 1000 * 60 * 60 * 24;

function toLocalISOString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getLocalISODate(offsetDays = 0): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return toLocalISOString(date);
}

export function isValidISODate(isoDate: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return false;
  const [y, m, d] = isoDate.split('-').map(Number);
  const parsed = new Date(y, m - 1, d);
  return (
    parsed.getFullYear() === y &&
    parsed.getMonth() === m - 1 &&
    parsed.getDate() === d
  );
}

export function parseLocalDate(isoDate: string): Date | null {
  if (!isoDate) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
    const [y, m, d] = isoDate.split('-').map(Number);
    const parsed = new Date(y, m - 1, d);
    if (
      parsed.getFullYear() !== y ||
      parsed.getMonth() !== m - 1 ||
      parsed.getDate() !== d
    ) {
      return null;
    }
    return parsed;
  }
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed;
}

export function addDaysToISODate(isoDate: string, offsetDays: number): string {
  const base = isValidISODate(isoDate) ? parseLocalDate(isoDate) : null;
  if (!base) {
    return getLocalISODate(offsetDays);
  }
  base.setDate(base.getDate() + offsetDays);
  return toLocalISOString(base);
}

export function addMonthsToISODate(isoDate: string, months: number): string {
  const base = parseLocalDate(isoDate) ?? parseLocalDate(getLocalISODate(0))!;
  const targetDay = base.getDate();
  const result = new Date(base.getFullYear(), base.getMonth() + months, 1);
  const maxDayInMonth = new Date(result.getFullYear(), result.getMonth() + 1, 0).getDate();
  result.setDate(Math.min(targetDay, maxDayInMonth));
  return toLocalISOString(result);
}

export function getDaysBetween(startIso: string, endIso: string): number {
  const start = parseLocalDate(startIso);
  const end = parseLocalDate(endIso);
  if (!start || !end) return 0;
  const startMid = new Date(start.getFullYear(), start.getMonth(), start.getDate()).getTime();
  const endMid = new Date(end.getFullYear(), end.getMonth(), end.getDate()).getTime();
  return Math.round((endMid - startMid) / MS_PER_DAY);
}

export function isExpired(isoDate: string, minMonthsAhead = 0): boolean {
  if (!isoDate) return false;
  const parsed = parseLocalDate(isoDate);
  if (!parsed) return false;
  const dateMid = new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
  const today = new Date();
  const threshold = new Date(
    today.getFullYear(),
    today.getMonth() + minMonthsAhead,
    today.getDate()
  );
  // Clamp threshold day if adding months overflowed (e.g., Aug 31 + 6 months -> Feb 28)
  const expectedMonth = (((today.getMonth() + minMonthsAhead) % 12) + 12) % 12;
  if (threshold.getMonth() !== expectedMonth) {
    threshold.setDate(0);
  }
  return dateMid.getTime() < threshold.getTime();
}

export function clampToTodayOrLater(
  isoDate: string | undefined,
  fallbackOffsetDays = 0
): string {
  const today = getLocalISODate(0);
  if (!isoDate || !isValidISODate(isoDate) || isoDate < today) {
    return getLocalISODate(fallbackOffsetDays);
  }
  return isoDate;
}

export function ensureValidEndDate(
  startIso: string,
  endIso: string | undefined,
  defaultGapDays = 7,
  allowSameDay = true
): string {
  const safeStart = isValidISODate(startIso) ? startIso : getLocalISODate(0);
  if (
    endIso &&
    isValidISODate(endIso) &&
    (allowSameDay ? endIso >= safeStart : endIso > safeStart)
  ) {
    return endIso;
  }
  return addDaysToISODate(safeStart, defaultGapDays);
}

export function formatEditorialDate(isoDate: string): {
  shortDate: string;
  weekday: string;
  fullDate: string;
} {
  if (!isoDate) return { shortDate: 'Select date', weekday: '', fullDate: '' };
  const parsed = parseLocalDate(isoDate);
  if (!parsed) return { shortDate: isoDate, weekday: '', fullDate: isoDate };
  const day = parsed.getDate();
  const month = parsed.toLocaleString('en-US', { month: 'short' });
  const year = String(parsed.getFullYear()).slice(-2);
  const weekday = parsed.toLocaleString('en-US', { weekday: 'long' });
  const fullDate = parsed.toLocaleString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
  return { shortDate: `${day} ${month}'${year}`, weekday, fullDate };
}
