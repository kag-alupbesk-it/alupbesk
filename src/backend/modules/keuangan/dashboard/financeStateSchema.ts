import { z } from "zod";

export const MAX_FINANCE_AMOUNT = 9_999_999_999_999.99;

const transactionSchema = z
  .object({
    id: z.string().min(1).max(160),
    tanggal: z.string().min(1).max(80),
    jenis: z.enum(["kas_masuk", "kas_keluar", "kas_beredar"]),
    uraian: z.string().max(2000),
    kategori: z.string().max(160),
    posProyek: z.string().max(300),
    person: z.string().max(300),
    nominal: z.number().finite().min(0).max(MAX_FINANCE_AMOUNT),
    noNota: z.string().max(300),
    bukti: z.string().max(2000),
    sumber: z.enum(["manual", "termin", "payroll", "kembali"]).optional(),
    refId: z.string().max(200).optional(),
    terminId: z.string().max(200).optional(),
  })
  .passthrough();

const terminSchema = z
  .object({
    id: z.string().min(1).max(160),
    label: z.string().max(300),
    tanggal: z.string().max(80),
    jatuhTempo: z.string().max(80),
    nominal: z.number().finite().min(0).max(MAX_FINANCE_AMOUNT),
    lunas: z.boolean(),
  })
  .passthrough();

const invoiceSchema = z
  .object({
    id: z.string().min(1).max(160),
    nomor: z.string().max(300),
    tanggal: z.string().max(80),
    pihak: z.string().max(300).optional(),
    nama: z.string().max(500),
    proyek: z.string().max(500),
    posProyek: z.string().max(300),
    uraian: z.string().max(4000),
    termin: z.array(terminSchema).max(500),
  })
  .passthrough();

export const financeStateSchema = z
  .object({
    transaksi: z.array(transactionSchema).max(10000),
    invoice: z.array(invoiceSchema).max(5000),
    karyawan: z.array(z.unknown()).max(5000),
    penggajian: z.array(z.unknown()).max(20000),
    opsiJabatan: z.array(z.string().max(120)).max(500),
    opsiPerson: z.array(z.string().max(160)).max(500),
    opsiKategori: z.array(z.string().max(120)).max(500),
    opsiPos: z.array(z.string().max(160)).max(500),
    seq: z.number().int().positive(),
    seqKaryawan: z.number().int().positive(),
    seqInvoice: z.number().int().positive(),
    seqPenggajian: z.number().int().positive(),
  })
  .passthrough();

export type ValidatedFinanceState = z.infer<typeof financeStateSchema>;

type TransitionError =
  | "PAID_INVOICE_REMOVED"
  | "PAID_TERMIN_CHANGED"
  | "PAID_PAYMENT_CHANGED"
  | "INVALID_TERMIN_PAYMENT";

function sameTerm(left: ValidatedFinanceState["invoice"][number]["termin"][number], right: typeof left): boolean {
  return (
    left.id === right.id &&
    left.label === right.label &&
    left.tanggal === right.tanggal &&
    left.jatuhTempo === right.jatuhTempo &&
    left.nominal === right.nominal &&
    left.lunas === right.lunas
  );
}

function samePayment(left: Record<string, unknown>, right: Record<string, unknown>): boolean {
  const withoutProof = (payment: Record<string, unknown>) =>
    Object.fromEntries(
      Object.entries(payment)
        .filter(([key]) => key !== "bukti")
        .sort(([leftKey], [rightKey]) => leftKey.localeCompare(rightKey)),
    );
  return JSON.stringify(withoutProof(left)) === JSON.stringify(withoutProof(right));
}

function findLinkedTerm(
  invoice: ValidatedFinanceState["invoice"][number],
  payment: ValidatedFinanceState["transaksi"][number],
) {
  if (payment.terminId) {
    return invoice.termin.find((term) => term.id === payment.terminId);
  }
  return invoice.termin.find(
    (term) =>
      term.lunas &&
      term.nominal === payment.nominal &&
      payment.noNota === invoice.nomor &&
      payment.uraian === `${invoice.nama} · ${term.label} · ${invoice.proyek}`,
  );
}

export function validateFinanceStateTransition(
  previous: ValidatedFinanceState,
  next: ValidatedFinanceState,
): { ok: true } | { ok: false; code: TransitionError } {
  const previousInvoices = new Map(previous.invoice.map((invoice) => [invoice.id, invoice]));
  const nextInvoices = new Map(next.invoice.map((invoice) => [invoice.id, invoice]));
  const nextPayments = new Map(next.transaksi.map((payment) => [payment.id, payment]));
  const paidInvoiceIds = new Set(
    previous.transaksi
      .filter((payment) => payment.sumber === "termin" && payment.refId)
      .map((payment) => payment.refId as string),
  );

  for (const invoice of previous.invoice) {
    const paidTerms = invoice.termin.filter((term) => term.lunas);
    if (paidTerms.length > 0) paidInvoiceIds.add(invoice.id);
    if (!paidInvoiceIds.has(invoice.id)) continue;

    const nextInvoice = nextInvoices.get(invoice.id);
    if (!nextInvoice) return { ok: false, code: "PAID_INVOICE_REMOVED" };

    for (const term of paidTerms) {
      const nextTerm = nextInvoice.termin.find((candidate) => candidate.id === term.id);
      if (!nextTerm || !sameTerm(term, nextTerm)) {
        return { ok: false, code: "PAID_TERMIN_CHANGED" };
      }
    }
  }

  for (const payment of previous.transaksi) {
    if (payment.sumber !== "termin") continue;
    const nextPayment = nextPayments.get(payment.id);
    if (!nextPayment || !samePayment(payment, nextPayment)) {
      return { ok: false, code: "PAID_PAYMENT_CHANGED" };
    }
  }

  const termPayments = next.transaksi.filter((payment) => payment.sumber === "termin");
  for (const payment of termPayments) {
    const invoice = payment.refId ? nextInvoices.get(payment.refId) : undefined;
    const term = invoice ? findLinkedTerm(invoice, payment) : undefined;
    if (
      payment.jenis !== "kas_masuk" ||
      !invoice ||
      !term?.lunas ||
      term.nominal !== payment.nominal
    ) {
      return { ok: false, code: "INVALID_TERMIN_PAYMENT" };
    }
  }

  for (const invoice of next.invoice) {
    const previousInvoice = previousInvoices.get(invoice.id);
    for (const term of invoice.termin) {
      const wasPaid = previousInvoice?.termin.some(
        (candidate) => candidate.id === term.id && candidate.lunas,
      );
      if (!term.lunas || wasPaid) continue;
      const hasNewPayment = termPayments.some(
        (payment) =>
          payment.refId === invoice.id &&
          findLinkedTerm(invoice, payment)?.id === term.id &&
          payment.nominal === term.nominal,
      );
      if (!hasNewPayment) return { ok: false, code: "INVALID_TERMIN_PAYMENT" };
    }
  }

  return { ok: true };
}
