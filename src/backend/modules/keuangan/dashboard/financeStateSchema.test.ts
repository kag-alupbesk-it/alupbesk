import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  financeStateSchema,
  MAX_FINANCE_AMOUNT,
  validateFinanceStateTransition,
} from "./financeStateSchema";

const mocks = vi.hoisted(() => ({
  getFinanceDashboard: vi.fn(),
  saveFinanceDashboard: vi.fn(),
  recordAuditForCurrentUser: vi.fn(),
}));

vi.mock("@/backend/modules/keuangan/dashboard/index", () => ({
  getFinanceDashboard: mocks.getFinanceDashboard,
  saveFinanceDashboard: mocks.saveFinanceDashboard,
}));

vi.mock("@/backend/modules/audit/recordAudit", () => ({
  recordAuditForCurrentUser: mocks.recordAuditForCurrentUser,
}));

import { PUT } from "@/app/api/keuangan/finance-store/route";

function stateWithNominal(nominal: unknown) {
  return {
    transaksi: [
      {
        id: "TRX-0001",
        tanggal: "2026-11-30",
        jenis: "kas_masuk",
        uraian: "Penerimaan",
        kategori: "Lainnya",
        posProyek: "Proyek A",
        person: "Klien",
        nominal,
        noNota: "INV-001",
        bukti: "",
        sumber: "manual",
        refId: "",
      },
    ],
    invoice: [],
    karyawan: [],
    penggajian: [],
    opsiJabatan: [],
    opsiPerson: [],
    opsiKategori: [],
    opsiPos: [],
    seq: 2,
    seqKaryawan: 1,
    seqInvoice: 1,
    seqPenggajian: 1,
  };
}

function paidState() {
  const invoice = {
    id: "INV-0001",
    nomor: "INV/2026/001",
    tanggal: "2026-11-01",
    nama: "Klien",
    proyek: "Proyek A",
    posProyek: "Proyek A",
    uraian: "",
    termin: [
      {
        id: "TERM-1",
        label: "DP",
        tanggal: "2026-11-01",
        jatuhTempo: "2026-11-01",
        nominal: 100,
        lunas: true,
      },
    ],
  };
  const transaction = {
    id: "TRX-0001",
    tanggal: "2026-11-01",
    jenis: "kas_masuk",
    uraian: "Klien · DP · Proyek A",
    kategori: "Dll",
    posProyek: "Proyek A",
    person: "Klien",
    nominal: 100,
    noNota: "INV/2026/001",
    bukti: "",
    sumber: "termin",
    refId: invoice.id,
    terminId: "TERM-1",
  };
  return { ...stateWithNominal(0), invoice: [invoice], transaksi: [transaction] };
}

describe("financeStateSchema — K-04 nominal kas", () => {
  it("K04-UT-01 menolak nominal negatif", () => {
    expect(financeStateSchema.safeParse(stateWithNominal(-0.01)).success).toBe(false);
  });

  it("K04-UT-02 menerima nominal nol sesuai constraint database", () => {
    expect(financeStateSchema.safeParse(stateWithNominal(0)).success).toBe(true);
  });

  it("K04-UT-03 menerima nominal positif", () => {
    expect(financeStateSchema.safeParse(stateWithNominal(1250.5)).success).toBe(true);
  });

  it("K04-UT-04 menolak nominal kosong", () => {
    expect(financeStateSchema.safeParse(stateWithNominal("")).success).toBe(false);
  });

  it("K04-UT-05 menolak format angka non-numerik", () => {
    expect(financeStateSchema.safeParse(stateWithNominal("1.250,00")).success).toBe(false);
  });

  it("K04-UT-06 menerima batas maksimum numeric(15,2)", () => {
    expect(financeStateSchema.safeParse(stateWithNominal(MAX_FINANCE_AMOUNT)).success).toBe(true);
  });

  it("K04-UT-07 menolak nominal di atas batas numeric(15,2)", () => {
    expect(financeStateSchema.safeParse(stateWithNominal(MAX_FINANCE_AMOUNT + 1)).success).toBe(false);
  });
});

describe("finance-store PUT — validasi request langsung", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getFinanceDashboard.mockResolvedValue(stateWithNominal(0));
    mocks.saveFinanceDashboard.mockImplementation(async (state) => state);
  });

  it("K04-API-01 menolak nominal negatif sebelum memanggil penyimpanan", async () => {
    const response = await PUT(
      new Request("http://localhost/api/keuangan/finance-store", {
        method: "PUT",
        body: JSON.stringify(stateWithNominal(-1)),
      }),
    );

    expect(response.status).toBe(400);
    expect(mocks.saveFinanceDashboard).not.toHaveBeenCalled();
  });

  it("K04-API-02 menerima nol dan menjalankan penyimpanan", async () => {
    const response = await PUT(
      new Request("http://localhost/api/keuangan/finance-store", {
        method: "PUT",
        body: JSON.stringify(stateWithNominal(0)),
      }),
    );

    expect(response.status).toBe(200);
    expect(mocks.saveFinanceDashboard).toHaveBeenCalledOnce();
  });

  it("K11-API-01 menolak PUT yang mengubah termin lunas", async () => {
    const previous = paidState();
    mocks.getFinanceDashboard.mockResolvedValue(previous);
    const next = structuredClone(previous);
    next.invoice[0].termin[0].nominal = 120;

    const response = await PUT(
      new Request("http://localhost/api/keuangan/finance-store", {
        method: "PUT",
        body: JSON.stringify(next),
      }),
    );

    expect(response.status).toBe(409);
    expect((await response.json()).error.code).toBe("PAID_TERMIN_CHANGED");
    expect(mocks.saveFinanceDashboard).not.toHaveBeenCalled();
  });

  it("K12-API-01 menolak PUT yang menghapus invoice dengan pembayaran", async () => {
    const previous = paidState();
    mocks.getFinanceDashboard.mockResolvedValue(previous);
    const next = { ...previous, invoice: [] };

    const response = await PUT(
      new Request("http://localhost/api/keuangan/finance-store", {
        method: "PUT",
        body: JSON.stringify(next),
      }),
    );

    expect(response.status).toBe(409);
    expect((await response.json()).error.code).toBe("PAID_INVOICE_REMOVED");
    expect(mocks.saveFinanceDashboard).not.toHaveBeenCalled();
  });
});

describe("validateFinanceStateTransition — K-11/K-12", () => {
  it("K11-UT-01 menolak perubahan termin lunas", () => {
    const previous = paidState();
    const next = structuredClone(previous);
    next.invoice[0].termin[0].nominal = 120;

    expect(validateFinanceStateTransition(
      financeStateSchema.parse(previous),
      financeStateSchema.parse(next),
    )).toEqual({ ok: false, code: "PAID_TERMIN_CHANGED" });
  });

  it("K12-UT-01 menolak penghapusan invoice yang telah dibayar", () => {
    const previous = paidState();
    const next = { ...previous, invoice: [] };

    expect(validateFinanceStateTransition(
      financeStateSchema.parse(previous),
      financeStateSchema.parse(next),
    )).toEqual({ ok: false, code: "PAID_INVOICE_REMOVED" });
  });

  it("K11-UT-02 menolak penghapusan transaksi pembayaran terkait", () => {
    const previous = paidState();
    const next = { ...previous, transaksi: [] };

    expect(validateFinanceStateTransition(
      financeStateSchema.parse(previous),
      financeStateSchema.parse(next),
    )).toEqual({ ok: false, code: "PAID_PAYMENT_CHANGED" });
  });

  it("K11-UT-03 menolak relasi terminId/refId atau nominal yang tidak cocok", () => {
    const previous = paidState();
    previous.transaksi = [];
    const next = paidState();
    next.transaksi[0].terminId = "TERM-OTHER";

    expect(validateFinanceStateTransition(
      financeStateSchema.parse(previous),
      financeStateSchema.parse(next),
    )).toEqual({ ok: false, code: "INVALID_TERMIN_PAYMENT" });
  });
});
