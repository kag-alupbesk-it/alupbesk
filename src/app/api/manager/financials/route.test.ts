import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  ensureHydrated: vi.fn(),
  getFinancialsData: vi.fn(),
}));

vi.mock("@/services/supabaseHydrate", () => ({ ensureHydrated: mocks.ensureHydrated }));
vi.mock("@/backend/modules/manager/index", () => ({ getFinancialsData: mocks.getFinancialsData }));

import { GET } from "./route";

describe("GET /api/manager/financials — M-06", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.ensureHydrated.mockResolvedValue(undefined);
    mocks.getFinancialsData.mockReturnValue({ metrics: [], statements: [], expenses: [], barChart: [], donut: [] });
  });

  it.each(["daily", "weekly", "monthly", "yearly"])(
    "M06-API-01-%s forwards the selected period",
    async (period) => {
      const response = await GET(
        new Request(`http://localhost/api/manager/financials?period=${period}`),
      );

      expect(response.status).toBe(200);
      expect(mocks.getFinancialsData).toHaveBeenCalledWith(period, {
        startDate: undefined,
        endDate: undefined,
      });
    },
  );

  it("M06-API-02 rejects incomplete or invalid date ranges", async () => {
    const response = await GET(
      new Request("http://localhost/api/manager/financials?startDate=2026-02-31"),
    );

    expect(response.status).toBe(400);
    expect(mocks.getFinancialsData).not.toHaveBeenCalled();
  });

  it("M06-API-03 returns an explicit error when report data cannot be loaded", async () => {
    mocks.getFinancialsData.mockImplementation(() => {
      throw new Error("query unavailable");
    });
    const response = await GET(new Request("http://localhost/api/manager/financials"));

    expect(response.status).toBe(500);
    expect(await response.json()).toMatchObject({
      success: false,
      error: { code: "REPORTS_UNAVAILABLE" },
    });
  });
});
