import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getLocalOrders: vi.fn(),
  getCatalogProduct: vi.fn(),
  getGudangItems: vi.fn(),
}));

vi.mock("@/services/orders/index", () => ({ getLocalOrders: mocks.getLocalOrders }));
vi.mock("@/services/catalog/index", () => ({ getCatalogProduct: mocks.getCatalogProduct }));
vi.mock("@/backend/modules/gudang/index", () => ({ getGudangItems: mocks.getGudangItems }));

import { getFinancialsData } from "./getFinancialsData";

const reference = new Date("2026-11-30T12:00:00.000Z");

function order(id: string, createdAt: string) {
  return {
    id,
    status: "confirmed",
    customer: { name: "Klien", phone: "0", address: "" },
    items: [],
    total: 100,
    createdAt,
    updatedAt: createdAt,
  };
}

function orderCount(period: string) {
  return Number(
    getFinancialsData(period).metrics.find((metric) => metric.label === "Total Pesanan")?.value,
  );
}

describe("getFinancialsData — M-06", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(reference);
    mocks.getGudangItems.mockReturnValue([]);
    mocks.getCatalogProduct.mockReturnValue(undefined);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  it.each([
    ["daily", 1],
    ["weekly", 2],
    ["monthly", 3],
    ["yearly", 4],
  ])("M06-UT-01-%s filters using the selected rolling window", (period, expectedCount) => {
    const now = reference.getTime();
    mocks.getLocalOrders.mockReturnValue([
      order("today", new Date(now).toISOString()),
      order("week", new Date(now - 6 * 86400000).toISOString()),
      order("month", new Date(now - 29 * 86400000).toISOString()),
      order("year", new Date(now - 364 * 86400000).toISOString()),
      order("old", new Date(now - 366 * 86400000).toISOString()),
    ]);

    expect(orderCount(period)).toBe(expectedCount);
  });

  it("M06-UT-02 reports zero for a period with no orders", () => {
    mocks.getLocalOrders.mockReturnValue([]);
    expect(orderCount("monthly")).toBe(0);
  });

  it("M06-UT-03 includes both date-range boundaries through the final millisecond", () => {
    const start = new Date("2026-11-10T00:00:00").getTime();
    const endExclusive = new Date("2026-11-21T00:00:00").getTime();
    mocks.getLocalOrders.mockReturnValue([
      order("before", new Date(start - 1).toISOString()),
      order("start", new Date(start).toISOString()),
      order("end", new Date(endExclusive - 1).toISOString()),
      order("after", new Date(endExclusive).toISOString()),
    ]);

    const data = getFinancialsData("monthly", {
      startDate: "2026-11-10",
      endDate: "2026-11-20",
    });

    expect(data.metrics.find((metric) => metric.label === "Total Pesanan")?.value).toBe("2");
    expect(data.metrics.find((metric) => metric.label === "Net Revenue")?.value).toContain("200");
  });
});
