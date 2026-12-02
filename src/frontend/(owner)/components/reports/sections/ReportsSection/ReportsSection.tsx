"use client";

import { useState } from "react";
import * as styles from "../../style/style";
import { periodLabels, type Period } from "@/frontend/(owner)/types/types";
import { useApi } from "@/frontend/(owner)/hooks/useApi/useApi";
import { fetchOwnerOverview } from "@/frontend/(owner)/services/overview/overview";

const CURRENCY = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

export default function ReportsSection() {
  const [period, setPeriod] = useState<Period>("monthly");
  const { data, loading, error, refetch } = useApi(
    () => fetchOwnerOverview(period),
    { interval: 30000, key: period },
  );
  const marketing = data?.cards.find((card) => card.division === "marketing");

  const formatCurrency = (value: number) => CURRENCY.format(value).replace(/\s/g, " ");
  const getMetric = (metrics: { label: string; value: string }[] | undefined, label: string) =>
    metrics?.find((metric) => metric.label === label)?.value ?? "0";

  return (
    <div className={styles.container}>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className={styles.title}>Reports</h2>
          <p className={styles.subtitle}>Laporan rekapitulasi {periodLabels[period].toLowerCase()}</p>
        </div>
        <div className={styles.toggleGroup} aria-label="Pilih periode laporan">
          {(["daily", "weekly", "monthly", "yearly"] as Period[]).map((p) => (
            <button
              key={p}
              type="button"
              aria-pressed={period === p}
              onClick={() => setPeriod(p)}
              className={`${styles.toggleButton} ${period === p ? styles.toggleActive : styles.toggleInactive}`}
            >
              {periodLabels[p]}
            </button>
          ))}
        </div>
      </div>

      {loading && !data ? (
        <p role="status" className={styles.subtitle}>Memuat laporan...</p>
      ) : error ? (
        <div role="alert" className="space-y-3">
          <p className={styles.subtitle}>{error}</p>
          <button type="button" onClick={() => void refetch()} className={styles.toggleButton}>
            Coba Lagi
          </button>
        </div>
      ) : data ? (
        <div className="space-y-6">
          <section className="rounded-2xl border border-outline/20 bg-surface-container p-5">
            <h3 className="text-lg font-bold text-on-surface">Ringkasan Pesanan</h3>
            <p className="mt-1 text-sm text-on-surface-variant">
              Data pesanan untuk periode {periodLabels[period].toLowerCase()}.
            </p>
            <dl className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <dt className="text-xs font-semibold text-on-surface-variant">Pesanan Masuk</dt>
                <dd className="mt-2 text-2xl font-bold text-on-surface">{marketing?.headline.value ?? "0"}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-on-surface-variant">Menunggu Verifikasi</dt>
                <dd className="mt-2 text-2xl font-bold text-on-surface">
                  {getMetric(marketing?.metrics, "Menunggu Verifikasi")}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-on-surface-variant">Disetujui</dt>
                <dd className="mt-2 text-2xl font-bold text-on-surface">
                  {getMetric(marketing?.metrics, "Disetujui")}
                </dd>
              </div>
            </dl>
          </section>

          <section className="rounded-2xl border border-outline/20 bg-surface-container p-5">
            <h3 className="text-lg font-bold text-on-surface">Ringkasan Keuangan</h3>
            <p className="mt-1 text-sm text-on-surface-variant">
              Arus kas dalam periode terpilih; saldo merupakan saldo kumulatif sampai akhir periode.
            </p>
            <dl className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <div>
                <dt className="text-xs font-semibold text-on-surface-variant">Pemasukan</dt>
                <dd className="mt-2 text-xl font-bold text-on-surface">{formatCurrency(data.totals.totalMasuk)}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-on-surface-variant">Pengeluaran</dt>
                <dd className="mt-2 text-xl font-bold text-on-surface">{formatCurrency(data.totals.totalKeluar)}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-on-surface-variant">Kas Beredar</dt>
                <dd className="mt-2 text-xl font-bold text-on-surface">{formatCurrency(data.totals.totalBeredar)}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-on-surface-variant">Saldo Akhir</dt>
                <dd className="mt-2 text-xl font-bold text-on-surface">
                  {formatCurrency(data.totals.saldo)}
                </dd>
              </div>
            </dl>
          </section>
        </div>
      ) : (
        <p className={styles.subtitle}>Data laporan tidak tersedia.</p>
      )}
    </div>
  );
}
