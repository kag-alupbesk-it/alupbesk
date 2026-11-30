import { beforeEach, describe, expect, it, vi } from "vitest";
import type { GudangInventoryItem } from "@/backend/modules/gudangInventory/types";

const mocks = vi.hoisted(() => ({
  getInventoryItems: vi.fn(),
  getCategories: vi.fn(),
  getInTransactions: vi.fn(),
  getOutTransactions: vi.fn(),
  getProductionRequests: vi.fn(),
  getMaterialLotViews: vi.fn(),
  getLocalOrders: vi.fn(),
  getCustomRequests: vi.fn(),
  getRoleRequests: vi.fn(),
  getFinanceDashboard: vi.fn(),
  listPMOrders: vi.fn(),
  getFieldDeliveries: vi.fn(),
  getDashboardData: vi.fn(),
  ensureHydrated: vi.fn(),
}));

vi.mock("@/backend/modules/gudangInventory/items", () => ({
  getInventoryItems: mocks.getInventoryItems,
}));
vi.mock("@/backend/modules/gudangInventory/categories", () => ({
  getCategories: mocks.getCategories,
}));
vi.mock("@/backend/modules/gudangInventory/transactions", () => ({
  getInTransactions: mocks.getInTransactions,
  getOutTransactions: mocks.getOutTransactions,
}));
vi.mock("@/backend/modules/gudangInventory/productionRequests", () => ({
  getProductionRequests: mocks.getProductionRequests,
}));
vi.mock("@/backend/modules/gudangInventory/lots", () => ({
  getMaterialLotViews: mocks.getMaterialLotViews,
}));
vi.mock("@/services/orders/index", () => ({ getLocalOrders: mocks.getLocalOrders }));
vi.mock("@/backend/modules/custom/index", () => ({ getCustomRequests: mocks.getCustomRequests }));
vi.mock("@/backend/modules/roleRequests/index", () => ({ getRoleRequests: mocks.getRoleRequests }));
vi.mock("@/backend/modules/keuangan/dashboard", () => ({
  getFinanceDashboard: mocks.getFinanceDashboard,
}));
vi.mock("@/backend/modules/pm/index", () => ({ listPMOrders: mocks.listPMOrders }));
vi.mock("@/backend/modules/field/index", () => ({ getFieldDeliveries: mocks.getFieldDeliveries }));
vi.mock("@/backend/modules/manager/dashboard/getDashboardData", () => ({
  getDashboardData: mocks.getDashboardData,
}));
vi.mock("@/backend/modules/manager/helpers/index", () => ({
  fmtTime: () => "--",
  formatRp: (value: number) => `Rp ${value}`,
  isRevenueStatus: () => false,
}));
vi.mock("@/services/supabaseHydrate", () => ({ ensureHydrated: mocks.ensureHydrated }));

import { GET as getInventoryDetail } from "@/app/api/gudang/inventory/route";
import { getOwnerOverview } from "./getOwnerOverview";

const inventoryFixture: GudangInventoryItem[] = [
  {
    id: "item-empty",
    categoryId: "cat-1",
    itemName: "Profil A",
    brand: "Brand",
    modelNo: "A1",
    color: "Silver",
    rackGroup: "A",
    subRow: "1",
    currentStock: 0,
    unit: "batang",
    materialKind: "unit",
    lengthPerUnit: null,
    widthPerUnit: null,
    weightPerUnit: null,
    thickness: null,
    glassType: null,
    createdAt: "2026-01-01",
    updatedAt: "2026-01-01",
  },
  {
    id: "item-stock",
    categoryId: "cat-1",
    itemName: "Profil B",
    brand: "Brand",
    modelNo: "B1",
    color: "Black",
    rackGroup: "B",
    subRow: "2",
    currentStock: 12,
    unit: "batang",
    materialKind: "unit",
    lengthPerUnit: null,
    widthPerUnit: null,
    weightPerUnit: null,
    thickness: null,
    glassType: null,
    createdAt: "2026-01-01",
    updatedAt: "2026-01-01",
  },
];

describe("Owner inventory aggregation consistency — O-04", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getInventoryItems.mockReturnValue(inventoryFixture);
    mocks.getCategories.mockReturnValue([]);
    mocks.getInTransactions.mockReturnValue([]);
    mocks.getOutTransactions.mockReturnValue([]);
    mocks.getProductionRequests.mockReturnValue([]);
    mocks.getMaterialLotViews.mockReturnValue([]);
    mocks.getLocalOrders.mockReturnValue([]);
    mocks.getCustomRequests.mockReturnValue([]);
    mocks.getRoleRequests.mockReturnValue([]);
    mocks.getFinanceDashboard.mockResolvedValue({ transaksi: [] });
    mocks.listPMOrders.mockResolvedValue([]);
    mocks.getFieldDeliveries.mockResolvedValue([]);
    mocks.getDashboardData.mockResolvedValue({
      registrations: [],
      activities: [],
      systemStatus: { serverGudang: "OK", dbLatency: "0ms" },
    });
    mocks.ensureHydrated.mockResolvedValue(undefined);
  });

  it("O04-UT-01 derives overview inventory metrics from the same detail response fixture", async () => {
    const [overview, response] = await Promise.all([
      getOwnerOverview("monthly"),
      getInventoryDetail(),
    ]);
    const payload = await response.json();
    const inventoryCard = overview.cards.find((card) => card.division === "gudang");
    const detailItems = payload.data.items as GudangInventoryItem[];

    expect(detailItems.map((item) => item.id)).toEqual(["item-empty", "item-stock"]);
    expect(inventoryCard?.headline.value).toBe(String(detailItems.length));
    expect(inventoryCard?.metrics.find((item) => item.label === "Stok Kritis")?.value).toBe(
      String(detailItems.filter((item) => item.currentStock <= 0).length),
    );
    expect(inventoryCard?.metrics.find((item) => item.label === "Grup Rak")?.value).toBe(
      String(new Set(detailItems.map((item) => item.rackGroup)).size),
    );
  });
});
