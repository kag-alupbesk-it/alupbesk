"use client";

import { useMemo, useState } from "react";
import { useFinance, type InvoiceRingkas } from "../FinanceStore/FinanceStore";
import { FeedbackToast } from "../ui/FeedbackToast/FeedbackToast";
import { FinancialStatCard } from "../ui/FinancialStatCard/FinancialStatCard";
import { StatusBadge } from "../ui/StatusBadge/StatusBadge";
import { InvoicePreviewModal } from "../InvoicePreviewModal/InvoicePreviewModal";
import { InvoiceFormModal } from "../InvoiceFormModal/InvoiceFormModal";
import { formatRp, formatTanggal } from "../format/format";
import type { Invoice, StatusInvoice } from "../types/types";
import * as s from "../style/style";
import { useReadOnly } from "@/frontend/shared/access/AccessModeProvider";

const TONE_STATUS: Record<StatusInvoice, "pending" | "approved" | "overdue"> = {
  dp: "pending",
  lunas: "approved",
  overdue: "overdue",
};

const LABEL_STATUS: Record<StatusInvoice, string> = {
  dp: "DP Terbayar",
  lunas: "Lunas",
  overdue: "Overdue",
};

const IKON_STATUS: Record<StatusInvoice, string> = {
  dp: "payments",
  lunas: "check_circle",
  overdue: "warning",
};

function ModalHapusInvoice({ invoice, onTutup }: { invoice: Invoice; onTutup: () => void }) {
  const { hapusInvoice, state } = useFinance();
  const belumLunas = invoice.termin.filter((item) => !item.lunas);
  const adaPembayaranTercatat =
    invoice.termin.some((item) => item.lunas) ||
    state.transaksi.some(
      (item) =>
        item.jenis === "kas_masuk" &&
        item.sumber === "termin" &&
        item.refId === invoice.id,
    );

  return (
    <div className={s.modalOverlay} onMouseDown={(event) => event.target === event.currentTarget && onTutup()}>
      <section
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="hapus-invoice-judul"
        className={`${s.modalPanel} max-w-md`}
      >
        <header className={s.modalHeader}>
          <div className="min-w-0">
            <p className={s.fieldLabel}>Hapus Invoice</p>
            <h3 id="hapus-invoice-judul" className={s.modalTitle}>
              {invoice.nomor}
            </h3>
          </div>
          <button type="button" onClick={onTutup} aria-label="Batal hapus invoice" className={s.modalClose}>
            <span aria-hidden="true" className={s.iconMd}>
              close
            </span>
          </button>
        </header>

        <div className="space-y-4 px-4 py-4 sm:px-6">
          <p className="text-xs leading-relaxed text-on-surface-variant">
            Invoice <span className="font-bold text-on-surface">{invoice.nomor}</span> untuk{" "}
            <span className="font-bold text-on-surface">{invoice.nama}</span> akan dihapus dari daftar termin.
            {belumLunas.length > 0 && (
              <>
                {" "}
                Masih ada {belumLunas.length} termin yang belum lunas.
              </>
            )}
          </p>
          {adaPembayaranTercatat && (
            <p role="alert" className="text-xs font-medium text-error">
              Invoice yang sudah memiliki pembayaran tidak dapat dihapus agar histori kas tetap utuh.
            </p>
          )}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={onTutup} className={s.secondaryButton}>
              Batal
            </button>
            <button
              type="button"
              disabled={adaPembayaranTercatat}
              onClick={() => {
                hapusInvoice(invoice.id);
                onTutup();
              }}
              className={`${s.dangerButton} disabled:cursor-not-allowed disabled:opacity-50`}
            >
              <span aria-hidden="true" className={s.iconSm}>
                delete
              </span>
              {adaPembayaranTercatat ? "Tidak dapat dihapus" : "Hapus"}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

export function TerminSection() {
  const readOnly = useReadOnly();
  const { state, invoiceRingkas, lunasTermin, clearToast } = useFinance();
  const [filterStatus, setFilterStatus] = useState<"all" | StatusInvoice>("all");
  const [cari, setCari] = useState("");
  const [preview, setPreview] = useState<InvoiceRingkas | null>(null);
  const [form, setForm] = useState<{ invoice?: Invoice } | null>(null);
  const [hapus, setHapus] = useState<Invoice | null>(null);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const toggleExpand = (id: string) => {
    setExpandedIds((curr) => ({ ...curr, [id]: !curr[id] }));
  };

  const daftar = useMemo(() => {
    const query = cari.trim().toLowerCase();
    return invoiceRingkas.filter((item) => {
      const cocokStatus = filterStatus === "all" || item.status === filterStatus;
      const cocokCari =
        !query ||
        `${item.invoice.nomor} ${item.invoice.nama} ${item.invoice.proyek} ${item.invoice.posProyek}`
          .toLowerCase()
          .includes(query);
      return cocokStatus && cocokCari;
    });
  }, [invoiceRingkas, filterStatus, cari]);

  const totalTagihan = invoiceRingkas.reduce((sum, item) => sum + item.totalTagihan, 0);
  const totalTerbayar = invoiceRingkas.reduce((sum, item) => sum + item.terbayar, 0);
  const totalSisa = invoiceRingkas.reduce((sum, item) => sum + item.sisaTagihan, 0);
  const overdue = invoiceRingkas.filter((item) => item.status === "overdue");

  return (
    <div className="space-y-5">
      <div className={s.statGrid}>
        <FinancialStatCard
          label="Total Tagihan"
          value={formatRp(totalTagihan)}
          icon="receipt_long"
          trend={`${invoiceRingkas.length} invoice aktif`}
          tone="gold"
        />
        <FinancialStatCard
          label="Terbayar"
          value={formatRp(totalTerbayar)}
          icon="paid"
          trend="Termin yang sudah lunas"
          tone="success"
        />
        <FinancialStatCard
          label="Sisa Tagihan"
          value={formatRp(totalSisa)}
          icon="pending_actions"
          trend={`${invoiceRingkas.filter((item) => item.status === "dp").length} invoice masih DP`}
          tone="error"
        />
        <FinancialStatCard
          label="Overdue"
          value={String(overdue.length)}
          icon="warning"
          trend={overdue[0] ? `Terlambat: ${overdue[0].invoice.nama}` : "Tidak ada invoice terlambat"}
          tone="neutral"
        />
      </div>

      <section className={s.card}>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className={s.sectionTitle}>Termin & Tagihan Invoice</h2>
            <p className={s.sectionSubtitle}>
              Status DP, lunas, atau overdue berdasarkan termin yang jatuh tempo. Buka preview untuk mencetak invoice.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className={s.dataCounter}>
              {daftar.length} dari {invoiceRingkas.length} invoice
            </span>
            {!readOnly && (
              <button type="button" onClick={() => setForm({})} className={s.primaryButton}>
                <span aria-hidden="true" className={s.iconSm}>
                  add
                </span>
                Tambah Invoice
              </button>
            )}
          </div>
        </div>

        <div className={`mt-4 ${s.toolbarRow}`}>
          <label className="sr-only" htmlFor="termin-cari">
            Cari invoice
          </label>
          <input
            id="termin-cari"
            type="search"
            value={cari}
            onChange={(event) => setCari(event.target.value)}
            placeholder="Cari nomor invoice, nama, atau proyek..."
            className={s.searchInput}
          />
          <label className="sr-only" htmlFor="termin-filter-status">
            Filter status invoice
          </label>
          <select
            id="termin-filter-status"
            value={filterStatus}
            onChange={(event) => setFilterStatus(event.target.value as "all" | StatusInvoice)}
            className={s.filterSelect}
          >
            <option value="all">Semua status</option>
            <option value="dp">DP Terbayar</option>
            <option value="lunas">Lunas</option>
            <option value="overdue">Overdue</option>
          </select>
        </div>

        <div className={`mt-4 ${s.tableWrap}`}>
          <table className={`${s.table} min-w-[880px] xl:min-w-0`}>
            <thead className={s.tableHead}>
              <tr>
                <th scope="col" className={s.th}>
                  No. Invoice
                </th>
                <th scope="col" className={s.th}>
                  Nama Kontraktor/Toko
                </th>
                <th scope="col" className={s.th}>
                  Proyek
                </th>
                <th scope="col" className={`${s.th} text-right`}>
                  Total Tagihan
                </th>
                <th scope="col" className={`${s.th} text-right`}>
                  Terbayar DP
                </th>
                <th scope="col" className={`${s.th} text-right`}>
                  Sisa Tagihan
                </th>
                <th scope="col" className={s.th}>
                  Jatuh Tempo
                </th>
                <th scope="col" className={s.th}>
                  Status
                </th>
                <th scope="col" className={`${s.th} text-right`}>
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody>
              {daftar.map((item) => {
                const isExpanded = Boolean(expandedIds[item.invoice.id]);
                return (
                  <>
                    <tr key={item.invoice.id} className={`${s.tr} cursor-pointer hover:bg-surface-variant/30`} onClick={() => toggleExpand(item.invoice.id)}>
                      <td className={s.tdStrong}>
                        <div className="flex items-center gap-2">
                          <span className="material-symbols-outlined text-[16px] text-on-surface-variant transition-transform">
                            {isExpanded ? "expand_less" : "expand_more"}
                          </span>
                          <div>
                            <p>{item.invoice.nomor}</p>
                            <p className={`${s.metaText} mt-0.5`}>
                              {formatTanggal(item.invoice.tanggal)}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className={s.tdStrong}>{item.invoice.nama}</td>
                      <td className={s.tdMuted}>
                        <p>{item.invoice.proyek}</p>
                        <p className={`${s.metaText} mt-0.5`}>{item.invoice.posProyek}</p>
                      </td>
                      <td className={`${s.td} ${s.amountStrong} text-on-surface`}>{formatRp(item.totalTagihan)}</td>
                      <td className={`${s.td} text-right text-success`}>{formatRp(item.terbayarDp)}</td>
                      <td className={`${s.td} ${s.amountStrong} text-error`}>{formatRp(item.sisaTagihan)}</td>
                      <td className={s.tdMuted}>{formatTanggal(item.jatuhTempo)}</td>
                      <td className={s.td}>
                        <StatusBadge tone={TONE_STATUS[item.status]} label={LABEL_STATUS[item.status]} icon={IKON_STATUS[item.status]} />
                      </td>
                      <td className={`${s.td} text-right`} onClick={(e) => e.stopPropagation()}>
                        <div className={s.actionGroup}>
                          <button
                            type="button"
                            onClick={() => setPreview(item)}
                            aria-label={`Preview invoice ${item.invoice.nomor}`}
                            className={s.ghostButton}
                          >
                            <span aria-hidden="true" className={s.iconSm}>
                              visibility
                            </span>
                            Preview
                          </button>
                          {!readOnly && (
                            <>
                              {item.terminBerikutnya && (
                                <button
                                  type="button"
                                  onClick={() => lunasTermin(item.invoice.id, item.terminBerikutnya.id)}
                                  aria-label={`Tandai lunas ${item.terminBerikutnya.label} invoice ${item.invoice.nomor}`}
                                  title={`Catat ${item.terminBerikutnya.label} sebagai Kas Masuk`}
                                  className={s.actionButton}
                                >
                                  <span aria-hidden="true" className={s.iconSm}>
                                    paid
                                  </span>
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => setForm({ invoice: item.invoice })}
                                aria-label={`Ubah invoice ${item.invoice.nomor}`}
                                title="Ubah invoice"
                                className={s.actionButton}
                              >
                                <span aria-hidden="true" className={s.iconSm}>
                                  edit
                                </span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setHapus(item.invoice)}
                                aria-label={`Hapus invoice ${item.invoice.nomor}`}
                                title="Hapus invoice"
                                className={s.actionButtonDanger}
                              >
                                <span aria-hidden="true" className={s.iconSm}>
                                  delete
                                </span>
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                    {isExpanded && (
                      <tr key={`${item.invoice.id}-detail`} className="bg-surface-variant/40">
                        <td colSpan={9} className="p-4">
                          <div className="rounded-xl border border-outline/20 bg-surface p-3 space-y-2">
                            <p className="text-xs font-bold text-on-surface uppercase tracking-wider">Rincian Termin &amp; Tahapan Pembayaran:</p>
                            <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3">
                              {item.invoice.termin.map((t, idx) => (
                                <div key={t.id || idx} className="rounded-lg border border-outline/20 bg-surface-variant/50 p-2.5 flex items-center justify-between gap-2">
                                  <div>
                                    <p className="text-xs font-semibold text-on-surface">{t.label}</p>
                                    <p className={`${s.metaText} mt-0.5`}>Jatuh Tempo: {formatTanggal(t.jatuhTempo)}</p>
                                    <p className="text-xs font-bold text-secondary mt-1">{formatRp(t.nominal)}</p>
                                  </div>
                                  <div className="flex items-center gap-1.5">
                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${t.lunas ? 'bg-success/15 text-success' : 'bg-warning/15 text-warning'}`}>
                                      {t.lunas ? 'Lunas' : 'Belum'}
                                    </span>
                                    {!readOnly && !t.lunas && (
                                      <button
                                        type="button"
                                        onClick={() => lunasTermin(item.invoice.id, t.id)}
                                        className="rounded-lg bg-success text-on-success p-1 text-xs font-medium hover:opacity-90 transition-opacity"
                                        title={`Tandai ${t.label} Lunas`}
                                      >
                                         <span className="material-symbols-outlined text-[16px]">paid</span>
                                      </button>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </>
                );
              })}
              {daftar.length === 0 && (
                <tr>
                  <td colSpan={9} className={s.emptyRow}>
                    Tidak ada invoice yang cocok dengan filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className={`mt-4 ${s.cardListWrap}`}>
          {daftar.length === 0 && <p className={s.emptyRow}>Tidak ada invoice yang cocok dengan filter.</p>}
          {daftar.map((item) => (
            <article key={item.invoice.id} className={s.cardListItem}>
              <div className={s.cardListHead}>
                <div className="min-w-0">
                  <p className={`${s.cardListTitle} break-words`}>{item.invoice.nama}</p>
                  <p className={`${s.metaText} mt-0.5`}>
                    {item.invoice.nomor} · {formatTanggal(item.invoice.tanggal)}
                  </p>
                </div>
                <StatusBadge
                  tone={TONE_STATUS[item.status]}
                  label={LABEL_STATUS[item.status]}
                  icon={IKON_STATUS[item.status]}
                />
              </div>

              <div className={s.cardListGrid}>
                <div>
                  <p className={s.cardListLabel}>Proyek</p>
                  <p className={`${s.cardListValue} break-words`}>{item.invoice.proyek}</p>
                </div>
                <div>
                  <p className={s.cardListLabel}>Pos/Proyek</p>
                  <p className={`${s.cardListValue} break-words`}>{item.invoice.posProyek}</p>
                </div>
                <div>
                  <p className={s.cardListLabel}>Jatuh Tempo</p>
                  <p className={s.cardListValue}>{formatTanggal(item.jatuhTempo)}</p>
                </div>
                <div>
                  <p className={s.cardListLabel}>Total Tagihan</p>
                  <p className={`${s.cardListValue} font-bold`}>{formatRp(item.totalTagihan)}</p>
                </div>
                <div>
                  <p className={s.cardListLabel}>Terbayar DP</p>
                  <p className={`${s.cardListValue} text-success`}>{formatRp(item.terbayarDp)}</p>
                </div>
                <div>
                  <p className={s.cardListLabel}>Sisa Tagihan</p>
                  <p className={`${s.cardListValue} font-bold text-error`}>{formatRp(item.sisaTagihan)}</p>
                </div>
              </div>

              <div className={s.cardListActions}>
                {!readOnly && item.terminBerikutnya && (
                  <button
                    type="button"
                    onClick={() => lunasTermin(item.invoice.id, item.terminBerikutnya.id)}
                    aria-label={`Tandai lunas ${item.terminBerikutnya.label} invoice ${item.invoice.nomor}`}
                    title={`Catat ${item.terminBerikutnya.label} sebagai Kas Masuk`}
                    className={s.ghostButton}
                  >
                    <span aria-hidden="true" className={s.iconSm}>
                      paid
                    </span>
                    {item.terminBerikutnya.label} Lunas
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setPreview(item)}
                  aria-label={`Preview invoice ${item.invoice.nomor}`}
                  className={s.ghostButton}
                >
                  <span aria-hidden="true" className={s.iconSm}>
                    visibility
                  </span>
                  Preview
                </button>
                {!readOnly && (
                  <>
                    <button
                      type="button"
                      onClick={() => setForm({ invoice: item.invoice })}
                      aria-label={`Ubah invoice ${item.invoice.nomor}`}
                      title="Ubah invoice"
                      className={s.actionButton}
                    >
                      <span aria-hidden="true" className={s.iconSm}>
                        edit
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setHapus(item.invoice)}
                      aria-label={`Hapus invoice ${item.invoice.nomor}`}
                      title="Hapus invoice"
                      className={s.actionButtonDanger}
                    >
                      <span aria-hidden="true" className={s.iconSm}>
                        delete
                      </span>
                    </button>
                  </>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      {preview && <InvoicePreviewModal data={preview} onTutup={() => setPreview(null)} />}
      {form && <InvoiceFormModal awal={form.invoice} onTutup={() => setForm(null)} />}
      {hapus && <ModalHapusInvoice invoice={hapus} onTutup={() => setHapus(null)} />}
      <FeedbackToast message={state.toast} onDismiss={clearToast} />
    </div>
  );
}