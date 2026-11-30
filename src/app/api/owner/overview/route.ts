import { getOwnerOverview } from "@/backend/modules/owner/index";
import { ensureHydrated } from "@/services/supabaseHydrate";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    await ensureHydrated();
    const period = new URL(request.url).searchParams.get("period") ?? "monthly";
    const data = await getOwnerOverview(period);
    return Response.json({ success: true, data });
  } catch (error) {
    const unavailable = error instanceof Error && error.message === "DATABASE_UNAVAILABLE";
    console.error(`[api/owner/overview] gagal memuat overview (${unavailable ? "database unavailable" : "query error"}).`);
    return Response.json(
      {
        success: false,
        error: {
          code: unavailable ? "DATABASE_UNAVAILABLE" : "OVERVIEW_DATA_ERROR",
          message: "Overview gagal dimuat. Coba lagi.",
        },
      },
      { status: unavailable ? 503 : 500 },
    );
  }
}
