import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  ensureHydrated: vi.fn(),
  getOwnerOverview: vi.fn(),
}));

vi.mock("@/services/supabaseHydrate", () => ({ ensureHydrated: mocks.ensureHydrated }));
vi.mock("@/backend/modules/owner/index", () => ({ getOwnerOverview: mocks.getOwnerOverview }));

import { GET } from "./route";

describe("GET /api/owner/overview — O-05", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.ensureHydrated.mockResolvedValue(undefined);
  });

  it("O05-API-01 preserves a successful empty result as data, not an error", async () => {
    mocks.getOwnerOverview.mockResolvedValue({ cards: [], cashflow: [], totals: {} });
    const response = await GET(new Request("http://localhost/api/owner/overview?period=monthly"));

    expect(response.status).toBe(200);
    expect((await response.json()).success).toBe(true);
  });

  it("O05-API-02 reports query failure instead of presenting zero projects", async () => {
    mocks.getOwnerOverview.mockRejectedValue(new Error("DATABASE_UNAVAILABLE"));
    const response = await GET(new Request("http://localhost/api/owner/overview?period=monthly"));

    expect(response.status).toBe(503);
    expect(await response.json()).toMatchObject({
      success: false,
      error: { code: "DATABASE_UNAVAILABLE" },
    });
  });
});
