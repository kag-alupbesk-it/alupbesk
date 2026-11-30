import { getFinancialsData } from "@/backend/modules/manager/index";
import { ensureHydrated } from "@/services/supabaseHydrate";
import { z } from "zod";

const periodSchema = z.enum(["daily", "weekly", "monthly", "yearly"]);
const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((value) => {
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
});

export async function GET(request: Request) {
  const url = new URL(request.url);
  const rawPeriod = url.searchParams.get("period") ?? "monthly";
  const parsedPeriod = periodSchema.safeParse(rawPeriod);
  const startDate = url.searchParams.get("startDate");
  const endDate = url.searchParams.get("endDate");
  const hasDateRange = startDate !== null || endDate !== null;

  if (
    !parsedPeriod.success ||
    (hasDateRange &&
      (!startDate ||
        !endDate ||
        !dateSchema.safeParse(startDate).success ||
        !dateSchema.safeParse(endDate).success ||
        startDate > endDate))
  ) {
    return Response.json(
      { success: false, error: { code: "INVALID_REPORT_PERIOD", message: "Periode laporan tidak valid." } },
      { status: 400 },
    );
  }

  try {
    await ensureHydrated();
    const data = getFinancialsData(parsedPeriod.data, {
      startDate: startDate ?? undefined,
      endDate: endDate ?? undefined,
    });
    return Response.json({ success: true, data });
  } catch {
    console.error("[api/manager/financials] gagal memuat laporan.");
    return Response.json(
      { success: false, error: { code: "REPORTS_UNAVAILABLE", message: "Laporan gagal dimuat. Coba lagi." } },
      { status: 500 },
    );
  }
}
