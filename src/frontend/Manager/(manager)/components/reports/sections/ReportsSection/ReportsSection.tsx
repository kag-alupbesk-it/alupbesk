"use client";

import { useState } from "react";
import * as styles from "../../style/style";
import type { Period } from "@/frontend/Manager/(manager)/types/types";
import { useApi } from "@/frontend/Manager/(manager)/hooks/useApi/useApi";
import { fetchFinancialsData } from "@/frontend/Manager/(manager)/services/financials/financials";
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

export default function ReportsSection() {
  const [period, setPeriod] = useState<Period>("monthly");
  const { language, t } = useLanguage();
  const periodLabel = t(periodLabelKeys[period]).toLocaleLowerCase(language === "en" ? "en-US" : "id-ID");
  const { data, loading, error, refetch } = useApi(
    () => fetchFinancialsData(period),
    { interval: 30000, key: period },
  );

  return (
    <div className={styles.container}>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className={styles.title}>{t("reports")}</h2>
          <p className={styles.subtitle}>{t("managerReportsPeriodDescription").replace("{period}", periodLabel)}</p>
        </div>
        <div className={styles.toggleGroup} aria-label={t("managerSelectPeriod")}>
          {(["daily", "weekly", "monthly", "yearly"] as Period[]).map((p) => (
            <button
              key={p}
              type="button"
              aria-pressed={period === p}
              onClick={() => setPeriod(p)}
              className={`${styles.toggleButton} ${period === p ? styles.toggleActive : styles.toggleInactive}`}
            >
              {t(periodLabelKeys[p])}
            </button>
          ))}
        </div>
      </div>

      {loading && !data ? (
        <p role="status" className={styles.subtitle}>{t("auditLoading")}</p>
      ) : error ? (
        <div role="alert" className="space-y-3">
          <p className={styles.subtitle}>{error}</p>
          <button type="button" onClick={() => void refetch()} className={styles.toggleButton}>
            {t("commonRetry")}
          </button>
        </div>
      ) : (
        <>
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {(data?.metrics ?? []).map((metric) => (
              <article key={metric.label} className="rounded-2xl border border-outline/20 bg-surface-container p-5">
                <p className="text-xs font-semibold text-on-surface-variant">
                  {metricLabelKeys[metric.label] ? t(metricLabelKeys[metric.label]) : metric.label}
                </p>
                <p className="mt-3 text-xl font-bold text-on-surface">{metric.value}</p>
              </article>
            ))}
          </section>

          <section className="mt-6 rounded-2xl border border-outline/20 bg-surface-container p-5">
            <h3 className="mb-4 text-lg font-bold text-on-surface">{t("managerFinancialStatements")}</h3>
            {(data?.statements.length ?? 0) === 0 ? (
              <p className="py-6 text-sm text-on-surface-variant">{t("managerNoStatements")}</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-on-surface">
                  <thead className="border-b border-outline/20 text-xs text-on-surface-variant">
                    <tr>
                      <th className="px-3 py-3">{t("managerStatementPeriod")}</th>
                      <th className="px-3 py-3">{t("managerRevenue")}</th>
                      <th className="px-3 py-3">{t("managerNetProfit")}</th>
                      <th className="px-3 py-3">{t("managerMargin")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline/10">
                    {data?.statements.map((statement) => (
                      <tr key={statement.period}>
                        <td className="px-3 py-3">{statement.period}</td>
                        <td className="px-3 py-3">{statement.revenue}</td>
                        <td className="px-3 py-3">{statement.profit}</td>
                        <td className="px-3 py-3">{statement.margin}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
