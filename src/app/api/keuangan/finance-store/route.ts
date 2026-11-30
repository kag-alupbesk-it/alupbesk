import { getFinanceDashboard, saveFinanceDashboard } from "@/backend/modules/keuangan/dashboard/index";
import { recordAuditForCurrentUser } from "@/backend/modules/audit/recordAudit";
import type { FinanceDashboardState } from "@/backend/modules/keuangan/dashboard/types";
import { getFinanceAuditEvents } from "@/backend/modules/keuangan/dashboard/financeAudit";
import {
  financeStateSchema,
  validateFinanceStateTransition,
} from "@/backend/modules/keuangan/dashboard/financeStateSchema";

export const dynamic = "force-dynamic";

async function auditStateChanges(
  previous: FinanceDashboardState,
  next: FinanceDashboardState,
): Promise<void> {
  for (const event of getFinanceAuditEvents(previous, next)) {
    await recordAuditForCurrentUser(event.action, event.target, event.details);
  }
}

export async function GET() {
  try {
    return Response.json({ success: true, data: await getFinanceDashboard() }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const unavailable = error instanceof Error && error.message === "DATABASE_UNAVAILABLE";
    return Response.json({ success: false, error: { code: unavailable ? "DATABASE_UNAVAILABLE" : "DATABASE_ERROR", message: "Data keuangan gagal dimuat." } }, { status: unavailable ? 503 : 500 });
  }
}

export async function PUT(request: Request) {
  let payload: unknown;
  try { payload = await request.json(); } catch { return Response.json({ success: false, error: { code: "INVALID_JSON", message: "Data tidak valid." } }, { status: 400 }); }
  const parsed = financeStateSchema.safeParse(payload);
  if (!parsed.success || JSON.stringify(parsed.data).length > 2_000_000) {
    return Response.json({ success: false, error: { code: "INVALID_STATE", message: "Data keuangan tidak valid atau terlalu besar." } }, { status: 400 });
  }
  try {
    const previousState = await getFinanceDashboard();
    const previousParsed = financeStateSchema.safeParse(previousState);
    if (!previousParsed.success) {
      console.error("[api/keuangan/finance-store] state tersimpan tidak valid.");
      return Response.json({ success: false, error: { code: "INVALID_STORED_STATE", message: "Data keuangan tersimpan perlu diperiksa sebelum diubah." } }, { status: 500 });
    }
    const transition = validateFinanceStateTransition(previousParsed.data, parsed.data);
    if (!transition.ok) {
      const messages = {
        PAID_INVOICE_REMOVED: "Invoice dengan pembayaran tercatat tidak dapat dihapus.",
        PAID_TERMIN_CHANGED: "Termin yang sudah lunas tidak dapat diubah atau dihapus.",
        PAID_PAYMENT_CHANGED: "Transaksi pembayaran termin yang sudah tercatat tidak dapat diubah atau dihapus.",
        INVALID_TERMIN_PAYMENT: "Pembayaran termin harus cocok dengan invoice, termin, dan nominal yang lunas.",
      } as const;
      return Response.json({
        success: false,
        error: { code: transition.code, message: messages[transition.code] },
      }, { status: 409 });
    }
    const data = await saveFinanceDashboard(parsed.data);
    await auditStateChanges(previousState, parsed.data);
    return Response.json({ success: true, data }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const unavailable = error instanceof Error && error.message === "DATABASE_UNAVAILABLE";
    console.error("[api/keuangan/finance-store] gagal menyimpan state:", error);
    return Response.json({ success: false, error: { code: unavailable ? "DATABASE_UNAVAILABLE" : "DATABASE_ERROR", message: "Perubahan keuangan gagal disimpan." } }, { status: unavailable ? 503 : 500 });
  }
}
