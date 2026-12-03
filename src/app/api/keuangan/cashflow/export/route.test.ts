import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  ensureHydrated: vi.fn(),
  getFinanceDashboard: vi.fn(),
  generateCashflowExcel: vi.fn(),
}));

vi.mock("@/services/supabaseHydrate", () => ({ ensureHydrated: mocks.ensureHydrated }));
vi.mock("@/backend/modules/keuangan/dashboard", () => ({
  getFinanceDashboard: mocks.getFinanceDashboard,
}));
vi.mock("@/backend/modules/keuangan/export/generateCashflowExcel", () => ({
  generateCashflowExcel: mocks.generateCashflowExcel,
}));

import { GET } from "./route";

describe("GET /api/keuangan/cashflow/export — K-15", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.ensureHydrated.mockResolvedValue(undefined);
    mocks.getFinanceDashboard.mockResolvedValue({
      transaksi: [
        {
          id: "transaction-1",
          tanggal: "2026-11-05",
          jenis: "kas_masuk",
          uraian: "Pembayaran",
          kategori: "proyek",
          posProyek: "Proyek A",
          person: "Pelanggan",
          nominal: 150,
          noNota: "NOTA-1",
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
      seq: 1,
      seqKaryawan: 1,
      seqInvoice: 1,
      seqPenggajian: 1,
    });
    mocks.generateCashflowExcel.mockResolvedValue({
      buffer: Buffer.from("xlsx"),
      filename: "CASHFLOW_NOVEMBER_2026.xlsx",
    });
  });

  it("returns an attachment for the selected month", async () => {
    const response = await GET(
      new Request("http://localhost/api/keuangan/cashflow/export?month=2026-11"),
    );

    expect(response.status).toBe(200);
    expect(response.headers.get("content-disposition")).toContain(
      'filename="CASHFLOW_NOVEMBER_2026.xlsx"',
    );
    expect(mocks.generateCashflowExcel).toHaveBeenCalledWith(
      [
        {
          id: "transaction-1",
          tanggal: "2026-11-05",
          jenis: "kas_masuk",
          jumlah: 150,
          deskripsi: "Pembayaran",
          kategori: "proyek",
          sumber: "manual",
          noNota: "NOTA-1",
          person: "Pelanggan",
          posProyek: "Proyek A",
        },
      ],
      "2026-11",
    );
  });

  it("rejects an invalid month", async () => {
    const response = await GET(
      new Request("http://localhost/api/keuangan/cashflow/export?month=2026-13"),
    );

    expect(response.status).toBe(400);
    expect(mocks.generateCashflowExcel).not.toHaveBeenCalled();
  });
});
