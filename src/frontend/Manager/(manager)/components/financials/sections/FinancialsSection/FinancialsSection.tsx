"use client";

import { useState } from "react";
import * as styles from "../../style/style";
import { useApi } from "@/frontend/Manager/(manager)/hooks/useApi/useApi";
import {
  fetchFinancialsData,
  isValidFinancialDateRange,
} from "@/frontend/Manager/(manager)/services/financials/financials";
import type { Period } from "@/frontend/Manager/(manager)/types/types";
import { useLanguage } from "@/frontend/shared/i18n/LanguageProvider";
import type { MessageKey } from "@/frontend/shared/i18n/translations";

const periodLabelKeys: Record<Period, MessageKey> = {
  daily: "periodToday",
  weekly: "periodThisWeek",
  monthly: "periodThisMonth",
  yearly: "periodThisYear",
};

const metricLabelKeys: Record<string, MessageKey> = {
  "Net Revenue": "managerNetRevenue",
  "Total Pesanan": "managerOrders",
  "Pesanan Disetujui": "managerApprovedOrders",
  "Pesanan Ditolak": "managerRejectedOrders",
};

const revenueLabelKeys: Record<string, MessageKey> = {
  "Penjualan Eceran": "managerRetailSales",
  "Pendapatan Proyek": "managerProjectRevenue",
};

function LoadingSkeleton() {
  return (
    <div className={styles.container}>
      <section className={styles.metricsGrid}>
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className={styles.metricCard}>
            <div className="h-3 w-20 bg-white/5 rounded animate-pulse mb-3" />
            <div className="h-6 w-24 bg-white/5 rounded animate-pulse" />
          </div>
        ))}
      </section>
      <div className="h-80 bg-white/5 rounded animate-pulse mt-6" />
    </div>
  );
}

export default function FinancialsSection() {
  const { language, t } = useLanguage();
  const [period, setPeriod] = useState<Period>("monthly");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [appliedRange, setAppliedRange] = useState<{ startDate: string; endDate: string } | null>(null);
  const [rangeError, setRangeError] = useState("");
  const { data, loading, error, refetch } = useApi(
    () => fetchFinancialsData(period, appliedRange ?? undefined),
    {
      interval: 30000,
      key: `${period}${appliedRange?.startDate ?? ""}${appliedRange?.endDate ?? ""}`,
    },
  );

  const applyDateRange = () => {
    if (!startDate && !endDate) {
      setAppliedRange(null);
      setRangeError("");
      return;
    }
    if (!isValidFinancialDateRange(startDate, endDate)) {
      setRangeError(t("managerInvalidDateRange"));
      return;
    }
    setAppliedRange({ startDate, endDate });
    setRangeError("");
  };

  const handleDownloadAll = () => {
    const stmts = data?.statements ?? [];
    const header = `${t("managerFinancialStatements")},${t("managerRevenue")},${t("managerNetProfit")},${t("managerMargin")}\n`;
    const rows = stmts.map((s) => `${s.period},${s.revenue},${s.profit},${s.margin}`).join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Financial_Statements_All.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadRow = (period: string) => {
    const s = data?.statements.find((st) => st.period === period);
    if (!s) return;
    const csv = `${t("managerFinancialStatements")},${t("managerRevenue")},${t("managerNetProfit")},${t("managerMargin")}\n${s.period},${s.revenue},${s.profit},${s.margin}`;
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${period.replace(/\s+/g, "_")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading && !data) return <LoadingSkeleton />;

  if (error) {
    return (
      <div className={styles.container}>
        <div className="flex flex-col items-center justify-center py-20">
          <span className="material-icons text-4xl text-red-400 mb-4">error_outline</span>
          <p className="text-white/60 mb-4">{error}</p>
          <button onClick={refetch} className="px-4 py-2 bg-secondary text-primary rounded-pill text-sm hover:brightness-110 transition-all">{t("commonRetry")}</button>
        </div>
      </div>
    );
  }

  const metrics = data?.metrics ?? [];
  const statements = data?.statements ?? [];
  const expenses = data?.expenses ?? [];
  const donut = data?.donut ?? [];
  const donutTotal = donut.reduce((sum, d) => sum + d.value, 0);
  const circumference = 2 * Math.PI * 40;
  const lead = donut[0];
  const leadPct = donutTotal > 0 && lead ? Math.round((lead.value / donutTotal) * 100) : 0;

  return (
    <div className={styles.container}>
      <section className={styles.metricsGrid}>
        {metrics.map((m, i) => (
          <div key={m.label} className={styles.metricCard}>
            <div className={styles.metricHeader}>
              <span className={styles.metricLabel}>{metricLabelKeys[m.label] ? t(metricLabelKeys[m.label]) : m.label}</span>
              {m.icon && <span className={styles.metricIcon}>{m.icon}</span>}
              {m.isProgress && <div className={styles.metricPulse} />}
            </div>
            <div className={styles.metricValueWrapper}>
              <h3 className={styles.metricValue}>{m.value}</h3>
              {m.isProgress ? (
                <div className={styles.progressTrack}><div className={styles.progressFill} /></div>
              ) : m.sub ? (
                <p className={`${i === 0 ? styles.subColorSecondary : styles.subColorMuted} ${styles.metricSubtext}`}>{m.sub}</p>
              ) : null}
            </div>
          </div>
        ))}
      </section>

      <section className={styles.chartsRow}>
        <div className={styles.revenueChart}>
          <div className={styles.revenueChartHeader}>
            <div>
              <h4 className={styles.sectionTitle}>{t("managerFinancialRevenueAnalysis")}</h4>
              <p className={styles.sectionSubtitle}>{t("managerFinancialRevenueSubtitle")}</p>
            </div>
            <div className="flex flex-col gap-2 items-end">
              <div className={styles.toggleGroup}>
                {(["daily", "weekly", "monthly", "yearly"] as Period[]).map((p) => (
                  <button key={p} type="button" aria-pressed={period === p} onClick={() => setPeriod(p)} className={`${styles.toggleButton} ${period === p ? styles.toggleActive : styles.toggleInactive}`}>{t(periodLabelKeys[p])}</button>
                ))}
              </div>
              <div className="flex flex-wrap gap-1 text-[10px] items-center">
                <input type="date" aria-label={t("managerStartDate")} value={startDate} onChange={(e)=>setStartDate(e.target.value)} className="bg-white/5 border border-white/10 rounded px-1 py-0.5" />
                <span className="text-white/40">-</span>
                <input type="date" aria-label={t("managerEndDate")} value={endDate} onChange={(e)=>setEndDate(e.target.value)} className="bg-white/5 border border-white/10 rounded px-1 py-0.5" />
                <button type="button" onClick={applyDateRange} className="px-1 py-0.5 bg-white/5 rounded border border-white/10">{t("managerApplyDates")}</button>
                <button type="button" onClick={()=>{setStartDate(""); setEndDate(""); setAppliedRange(null); setRangeError("");}} className="px-1 py-0.5 bg-white/5 rounded border border-white/10">{t("managerClearDates")}</button>
              </div>
              {rangeError && <p role="alert" className="text-xs text-red-400">{rangeError}</p>}
            </div>
          </div>
          <div className={styles.chartArea}>
            {(data?.barChart ?? Array(9).fill({ value: 0 })).map((b, i) => (
              <div key={i} className={`${styles.bar} ${styles.barNormal}`} style={{ height: `${b.value}%` }} />
            ))}
          </div>
          <div className={styles.chartLabels}>
            {period === "daily" ? Array.from({ length: 7 }, (_, index) => new Date(2024, 0, index + 1).toLocaleDateString(language === "en" ? "en-US" : "id-ID", { weekday: "short" })).map((day, index) => <span key={`${day}-${index}`}>{day}</span>) : period === "weekly" ? ["W1", "W2", "W3", "W4"].map((week) => <span key={week}>{week}</span>) : period === "monthly" ? Array.from({ length: 12 }, (_, index) => new Date(2024, index, 1).toLocaleDateString(language === "en" ? "en-US" : "id-ID", { month: "short" })).map((month, index) => <span key={`${month}-${index}`}>{month}</span>) : ["Q1", "Q2", "Q3", "Q4"].map((quarter) => <span key={quarter}>{quarter}</span>)}
          </div>
        </div>

        <div className={styles.expenseCard}>
          <div className={styles.expenseCardHeader}>
            <h4 className={styles.sectionTitle}>{t("managerRevenueSplit")}</h4>
            <p className={styles.sectionSubtitle}>{t("managerRetailVsProjectRevenue")}</p>
          </div>
          <div className={styles.donutContainer}>
            <svg className={styles.donutSvg} viewBox="0 0 100 100">
              <circle cx="50" cy="50" fill="transparent" r="40" stroke="#242e36" strokeWidth="10" />
              {donut.map((d, i) => {
                const frac = d.value / donutTotal;
                const cumulative = donut.slice(0, i).reduce((sum, x) => sum + x.value, 0) / donutTotal;
                return (
                  <circle
                    key={d.label}
                    cx="50" cy="50" fill="transparent" r="40" stroke={d.color}
                    strokeDasharray={`${frac * circumference} ${circumference}`}
                    strokeDashoffset={-cumulative * circumference}
                    strokeLinecap="round" strokeWidth="10"
                  />
                );
              })}
            </svg>
            <div className={styles.donutCenter}>
              <span className={styles.donutCenterValue}>{donutTotal > 0 ? `${leadPct}%` : "0%"}</span>
              <span className={styles.donutCenterLabel}>{lead ? (revenueLabelKeys[lead.label] ? t(revenueLabelKeys[lead.label]) : lead.label) : t("managerNoData")}</span>
            </div>
          </div>
          <div className={styles.expenseList}>
            {donutTotal > 0 ? donut.map((d) => (
              <div key={d.label} className={styles.expenseItem}>
                <div className={styles.expenseItemLeft}>
                  <span className={styles.expenseDot} style={{ backgroundColor: d.color }} />
                  <span className={styles.expenseLabel}>{revenueLabelKeys[d.label] ? t(revenueLabelKeys[d.label]) : d.label}</span>
                </div>
                <span className={styles.expenseValue}>{Math.round((d.value / donutTotal) * 100)}%</span>
              </div>
            )) : expenses.map((e) => (
              <div key={e.label} className={styles.expenseItem}>
                <div className={styles.expenseItemLeft}>
                  <span className={`${styles.expenseDot} ${e.color} ${e.color === "bg-secondary" ? styles.expenseDotShadow : ""}`} />
                  <span className={styles.expenseLabel}>{e.label}</span>
                </div>
                <span className={styles.expenseValue}>{e.value}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.tableSection}>
        <div className={styles.tableHeader}>
          <h4 className={styles.tableTitle}>{t("managerFinancialStatements")}</h4>
          <button onClick={handleDownloadAll} className={styles.downloadButton}>
            <span className={styles.downloadIcon}>download</span> {t("managerDownloadAll")}
          </button>
        </div>
        <div className={styles.mobileList}>
          {statements.length === 0 && (
            <div className={`${styles.card} py-10 text-center text-xs text-on-surface-variant`}>
              {t("managerNoStatements")}
            </div>
          )}
          {statements.map((s) => (
            <div key={s.period} className={styles.card}>
              <div className={styles.cardTop}>
                <div className="flex items-center gap-2 min-w-0">
                  <span className={styles.iconFont}>description</span>
                  <span className={`${styles.tableCellText} truncate`}>{s.period}</span>
                </div>
                <span className={styles.statusBadge}>{t("managerFinalized")}</span>
              </div>
              <div className={styles.cardInfo}>
                <div className="flex items-center justify-between">
                  <span>{t("managerRevenue")}</span>
                  <span className="font-bold text-on-surface">{s.revenue}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>{t("managerNetProfit")}</span>
                  <span className={styles.tableCellHighlight}>{s.profit}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>{t("managerMargin")}</span>
                  <span className="font-bold text-on-surface">{s.margin}</span>
                </div>
              </div>
              <div className={styles.cardActions}>
                <button
                  onClick={() => handleDownloadRow(s.period)}
                  className={`${styles.actionButton} w-full px-4 border border-outline/30 rounded-pill`}
                  title={t("managerDownload")}
                >
                  <span className={styles.iconFont}>download</span>
                </button>
              </div>
            </div>
          ))}
        </div>
        <div className={`${styles.tableWrapper} ${styles.desktopOnly}`}>
          <table className={styles.table}>
            <thead>
              <tr className={styles.tableHeadRow}>
                <th className={styles.tableHeadCell}>{t("managerStatementPeriod")}</th>
                <th className={styles.tableHeadCell}>{t("managerRevenue")}</th>
                <th className={styles.tableHeadCell}>{t("managerNetProfit")}</th>
                <th className={styles.tableHeadCell}>{t("managerMargin")}</th>
                <th className={styles.tableHeadCell}>{t("managerStatus")}</th>
                <th className={`${styles.tableHeadCell} ${styles.tableHeadCellRight}`}>{t("managerActions")}</th>
              </tr>
            </thead>
            <tbody className={styles.tableBody}>
              {statements.map((s) => (
                <tr key={s.period} className={styles.tableRow}>
                  <td className={styles.tableCell}><div className={styles.tableCellContent}><span className={styles.tableCellIcon}>description</span><span className={styles.tableCellText}>{s.period}</span></div></td>
                  <td className={`${styles.tableCell} ${styles.tableCellSecondary}`}>{s.revenue}</td>
                  <td className={`${styles.tableCell} ${styles.tableCellHighlight}`}>{s.profit}</td>
                  <td className={`${styles.tableCell} ${styles.tableCellSecondary}`}>{s.margin}</td>
                  <td className={styles.tableCell}><span className={styles.statusBadge}>{t("managerFinalized")}</span></td>
                  <td className={`${styles.tableCell} ${styles.tableCellRight}`}><button onClick={() => handleDownloadRow(s.period)} className={styles.actionButton} title={t("managerDownload")}><span className={styles.iconFont}>download</span></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
