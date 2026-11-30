import { describe, expect, it } from "vitest";
import { getFinanceAuditEvents } from "./financeAudit";
import type { FinanceDashboardState } from "./types";

function financeState(transaksi: unknown[]): FinanceDashboardState {
  return {
    transaksi,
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
  };
}

describe("finance audit action mapping — K-16", () => {
  it("K16-UT-01 maps entity additions, edits, and deletions to distinct actions", () => {
    const previous = financeState([
      { id: "edit-1", noNota: "EDIT-1", nominal: 100 },
      { id: "delete-1", noNota: "DELETE-1" },
    ]);
    const next = financeState([
      { id: "edit-1", noNota: "EDIT-1", nominal: 200 },
      { id: "create-1", noNota: "CREATE-1" },
    ]);

    expect(getFinanceAuditEvents(previous, next)).toEqual([
      {
        action: "EDIT",
        target: "Transaksi Kas",
        details: "Transaksi Kas EDIT-1 diperbarui.",
      },
      {
        action: "DELETE",
        target: "Transaksi Kas",
        details: "Transaksi Kas DELETE-1 dihapus.",
      },
      {
        action: "CREATE",
        target: "Transaksi Kas",
        details: "Transaksi Kas CREATE-1 ditambahkan.",
      },
    ]);
  });
});
