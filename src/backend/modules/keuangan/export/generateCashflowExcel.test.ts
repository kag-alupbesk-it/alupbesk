import ExcelJS from "exceljs";
import { describe, expect, it } from "vitest";
import { generateCashflowExcel } from "./generateCashflowExcel";

describe("generateCashflowExcel — K-15", () => {
  it("K15-UT-01 creates a readable workbook with ordered rows and running balances", async () => {
    const result = await generateCashflowExcel([
      {
        id: "out-1",
        tanggal: "2026-11-05",
        jenis: "kas_keluar",
        tipe: "keluar",
        sumber: "manual",
        deskripsi: "Pembelian bahan",
        jumlah: 30,
        kategori: "operasional",
        createdAt: "2026-11-05T00:00:00.000Z",
        noNota: "NOTA-2",
      },
      {
        id: "in-1",
        tanggal: "2026-11-01",
        jenis: "kas_masuk",
        tipe: "masuk",
        sumber: "manual",
        deskripsi: "Pembayaran",
        jumlah: 100,
        kategori: "proyek",
        createdAt: "2026-11-01T00:00:00.000Z",
        noNota: "NOTA-1",
      },
    ]);
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(result.buffer);
    const worksheet = workbook.getWorksheet("CF");

    expect(result.filename).toMatch(/^CASHFLOW_.*\.xlsx$/);
    expect(worksheet).toBeDefined();
    expect(worksheet?.getCell("F7").value).toBe("Pembayaran");
    expect(worksheet?.getCell("F8").value).toBe("Pembelian bahan");
    expect(worksheet?.getCell("K7").value).toMatchObject({
      formula: "K6+I7-J7",
    });
    expect(worksheet?.getCell("K8").value).toMatchObject({
      formula: "K7+I8-J8",
    });
  });
});
