import { request } from "@/services/api/request";
import type { Period } from "@/frontend/Manager/(manager)/types/types";

export interface Metric {
  label: string;
  value: string;
  sub: string | null;
  icon: string | null;
  isProgress?: boolean;
}

export interface Statement {
  period: string;
  revenue: string;
  profit: string;
  margin: string;
}

export interface Expense {
  label: string;
  value: string;
  pct: number;
  color: string;
}

export interface BarData {
  value: number;
  label?: string;
}

export interface FinancialsData {
  metrics: Metric[];
  statements: Statement[];
  expenses: Expense[];
  barChart: BarData[];
  donut: { value: number; label: string; color: string }[];
}

export function isValidFinancialDateRange(startDate: string, endDate: string): boolean {
  const isValidDate = (value: string) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(`${value}T00:00:00.000Z`);
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
  };
  return isValidDate(startDate) && isValidDate(endDate) && startDate <= endDate;
}

export function fetchFinancialsData(period: Period = "monthly", opts?: { startDate?: string; endDate?: string }): Promise<FinancialsData> {
  const params = new URLSearchParams({ period });
  if (opts?.startDate) params.set("startDate", opts.startDate);
  if (opts?.endDate) params.set("endDate", opts.endDate);
  return request<FinancialsData>(`/manager/financials?${params.toString()}`);
}
