import { NextResponse } from "next/server";
import { getFinanceDashboard } from "@/backend/modules/keuangan/dashboard";
import { financeStateSchema } from "@/backend/modules/keuangan/dashboard/financeStateSchema";
import { generateCashflowExcel } from "@/backend/modules/keuangan/export/generateCashflowExcel";
import { ensureHydrated } from "@/services/supabaseHydrate";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const requestedMonth = new URL(request.url).searchParams.get("month");
  const month = requestedMonth ?? new Date().toISOString().slice(0, 7);
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
    return NextResponse.json(
      { success: false, error: { code: "INVALID_CASHFLOW_MONTH", message: "Periode ekspor tidak valid." } },
      { status: 400 },
    );
  }

  try {
    await ensureHydrated();
    const storedState = await getFinanceDashboard();
    const parsedState = financeStateSchema.safeParse(storedState);
    if (!parsedState.success) {
      console.error("[api/keuangan/cashflow/export] state keuangan tersimpan tidak valid.");
      return NextResponse.json(
        { success: false, error: { code: "INVALID_FINANCE_STATE", message: "Data keuangan gagal dimuat." } },
        { status: 500 },
      );
    }
    const transactions = parsedState.data.transaksi.map((transaction) => ({
      id: transaction.id,
      tanggal: transaction.tanggal,
      jenis: transaction.jenis,
      jumlah: transaction.nominal,
      deskripsi: transaction.uraian,
      kategori: transaction.kategori,
      sumber: transaction.sumber,
      noNota: transaction.noNota,
      person: transaction.person,
      posProyek: transaction.posProyek,
    }));

    const { buffer, filename } = await generateCashflowExcel(transactions, month);

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("[api/keuangan/cashflow/export] error:", error);
    return NextResponse.json(
      { success: false, error: { message: "Gagal mengekspor cash flow" } },
      { status: 500 }
    );
  }
}
