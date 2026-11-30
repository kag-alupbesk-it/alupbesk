export type OwnerPeriod = "daily" | "weekly" | "monthly" | "yearly";

export interface CalendarDateRange {
  startDate: string;
  endDate: string;
}

export const OWNER_TIME_ZONE = "Asia/Jakarta";

const dateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: OWNER_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

function formatUtcDate(date: Date): string {
  return [
    String(date.getUTCFullYear()).padStart(4, "0"),
    String(date.getUTCMonth() + 1).padStart(2, "0"),
    String(date.getUTCDate()).padStart(2, "0"),
  ].join("-");
}

function utcDate(value: string): Date {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

export function getCalendarDate(value: string | number | Date): string | null {
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const date = utcDate(value);
    return formatUtcDate(date) === value ? value : null;
  }

  const date = value instanceof Date ? value : new Date(value);
  if (!Number.isFinite(date.getTime())) return null;
  const parts = dateFormatter.formatToParts(date);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

export function getCalendarPeriodRange(
  period: OwnerPeriod,
  now: number | Date = Date.now(),
): CalendarDateRange {
  const today = getCalendarDate(now);
  if (!today) throw new Error("Tanggal acuan periode tidak valid.");
  const date = utcDate(today);
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();
  const day = date.getUTCDate();

  if (period === "daily") return { startDate: today, endDate: today };
  if (period === "weekly") {
    const daysSinceMonday = (date.getUTCDay() + 6) % 7;
    const start = new Date(Date.UTC(year, month, day - daysSinceMonday));
    const end = new Date(Date.UTC(year, month, day - daysSinceMonday + 6));
    return { startDate: formatUtcDate(start), endDate: formatUtcDate(end) };
  }
  if (period === "yearly") {
    return { startDate: `${year}-01-01`, endDate: `${year}-12-31` };
  }

  return {
    startDate: `${year}-${String(month + 1).padStart(2, "0")}-01`,
    endDate: formatUtcDate(new Date(Date.UTC(year, month + 1, 0))),
  };
}

export function isDateInCalendarRange(value: string, range: CalendarDateRange): boolean {
  const date = getCalendarDate(value);
  return date !== null && date >= range.startDate && date <= range.endDate;
}

export function filterOrdersByCalendarPeriod<T extends { createdAt: string }>(
  orders: T[],
  period: OwnerPeriod,
  now: number | Date = Date.now(),
): T[] {
  const range = getCalendarPeriodRange(period, now);
  const today = getCalendarDate(now);
  const endDate = today && today < range.endDate ? today : range.endDate;
  return orders.filter((order) =>
    isDateInCalendarRange(order.createdAt, { ...range, endDate }),
  );
}
