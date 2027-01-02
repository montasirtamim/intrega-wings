/**
 * Local-timezone-safe ISO date helpers.
 * Avoids `toISOString().slice(0, 10)` which can shift calendar dates near UTC midnight.
 */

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

export function addDaysToISODate(isoDate: string, offsetDays: number): string {
  if (!isValidISODate(isoDate)) {
    return getLocalISODate(offsetDays);
  }
  const [y, m, d] = isoDate.split('-').map(Number);
  const parsed = new Date(y, m - 1, d);
  parsed.setDate(parsed.getDate() + offsetDays);
  return toLocalISOString(parsed);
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
} {
  if (!isoDate) return { shortDate: 'Select date', weekday: '' };
  let parsed: Date;
  if (isValidISODate(isoDate)) {
    const [y, m, d] = isoDate.split('-').map(Number);
    parsed = new Date(y, m - 1, d);
  } else {
    parsed = new Date(`${isoDate}T00:00:00`);
  }
  if (Number.isNaN(parsed.getTime())) return { shortDate: isoDate, weekday: '' };
  const day = parsed.getDate();
  const month = parsed.toLocaleString('en-US', { month: 'short' });
  const year = String(parsed.getFullYear()).slice(-2);
  const weekday = parsed.toLocaleString('en-US', { weekday: 'long' });
  return { shortDate: `${day} ${month}'${year}`, weekday };
}
