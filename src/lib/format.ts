import { APP_CONFIG } from "@/lib/constants";
import type { Expense, TimeFilter } from "@/types/expense";

const thbFormatter = new Intl.NumberFormat(APP_CONFIG.locale, {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const bangkokDateKeyFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: APP_CONFIG.timezone,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const thaiDatePartFormatter = new Intl.DateTimeFormat(APP_CONFIG.locale, {
  timeZone: APP_CONFIG.timezone,
  day: "numeric",
  month: "short",
});

const thaiTimePartFormatter = new Intl.DateTimeFormat(APP_CONFIG.locale, {
  timeZone: APP_CONFIG.timezone,
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

export function formatTHB(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  return `฿${thbFormatter.format(safeAmount)}`;
}

export function formatThaiDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return "-";
  }
  const datePart = thaiDatePartFormatter.format(date);
  const timePart = thaiTimePartFormatter.format(date);
  return `${datePart} ${timePart} น.`;
}

export function getBangkokDateKey(input: Date | string): string {
  const date = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  return bangkokDateKeyFormatter.format(date);
}

export function getBangkokMonthKey(input: Date | string): string {
  const dateKey = getBangkokDateKey(input);
  return dateKey ? dateKey.slice(0, 7) : "";
}

export function isInTimeFilter(
  expense: Expense,
  filter: TimeFilter,
  now: Date = new Date()
): boolean {
  if (filter === "all") {
    return true;
  }

  const targetIso = expense.slip_date || expense.created_at;
  if (filter === "today") {
    return getBangkokDateKey(targetIso) === getBangkokDateKey(now);
  }

  return getBangkokMonthKey(targetIso) === getBangkokMonthKey(now);
}

export function formatShortRef(transRef: string): string {
  if (!transRef) return "-";
  if (transRef.length <= 12) return transRef;
  return `${transRef.slice(0, 6)}…${transRef.slice(-4)}`;
}
