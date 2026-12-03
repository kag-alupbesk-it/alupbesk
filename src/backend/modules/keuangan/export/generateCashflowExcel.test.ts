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
        sumber: "manual",
        deskripsi: "Pembelian bahan",
        jumlah: 30,
        kategori: "operasional",
        noNota: "NOTA-2",
      },
      {
        id: "in-1",
        tanggal: "2026-11-01",
        jenis: "kas_masuk",
        sumber: "manual",
        deskripsi: "Pembayaran",
        jumlah: 100,
        kategori: "proyek",
        noNota: "NOTA-1",
      },
    ], "2026-11");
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

  it("exports only the requested month and carries forward the opening balance", async () => {
    const result = await generateCashflowExcel(
      [
        {
          id: "prior",
          tanggal: "2026-10-31",
          jenis: "kas_masuk",
          sumber: "manual",
          deskripsi: "Saldo sebelumnya",
          jumlah: 100,
          kategori: "proyek",
        },
        {
          id: "current",
          tanggal: "2026-11-05",
          jenis: "kas_keluar",
          sumber: "manual",
          deskripsi: "Pengeluaran bulan ini",
          jumlah: 30,
          kategori: "operasional",
        },
        {
          id: "future",
          tanggal: "2026-12-01",
          jenis: "kas_masuk",
          sumber: "manual",
          deskripsi: "Pemasukan bulan depan",
          jumlah: 50,
          kategori: "proyek",
        },
      ],
      "2026-11",
    );
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(result.buffer);
    const worksheet = workbook.getWorksheet("CF");

    expect(result.filename).toBe("CASHFLOW_NOVEMBER_2026.xlsx");
    expect(worksheet?.getCell("F6").value).toBe("Saldo Bulan lalu");
    expect(worksheet?.getCell("K6").value).toBe(100);
    expect(worksheet?.getCell("F7").value).toBe("Pengeluaran bulan ini");
    expect(worksheet?.getCell("F8").value).not.toBe("Pemasukan bulan depan");
  });
});
