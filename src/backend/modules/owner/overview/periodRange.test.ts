import { describe, expect, it } from "vitest";
import { buildCashflow } from "./getOwnerOverview";
import {
  filterOrdersByCalendarPeriod,
  getCalendarDate,
  getCalendarPeriodRange,
} from "./periodRange";

const reference = new Date("2026-11-30T12:00:00.000Z");

describe("Owner calendar period boundaries — O-02/O-03", () => {
  it("O02-UT-01 uses Asia/Jakarta and calendar boundaries for each period", () => {
    expect(getCalendarDate("2026-11-30T17:30:00.000Z")).toBe("2026-12-01");
    expect(getCalendarPeriodRange("daily", reference)).toEqual({
      startDate: "2026-11-30",
      endDate: "2026-11-30",
    });
    expect(getCalendarPeriodRange("weekly", reference)).toEqual({
      startDate: "2026-11-30",
      endDate: "2026-12-06",
    });
    expect(getCalendarPeriodRange("monthly", reference)).toEqual({
      startDate: "2026-11-01",
      endDate: "2026-11-30",
    });
    expect(getCalendarPeriodRange("yearly", reference)).toEqual({
      startDate: "2026-01-01",
      endDate: "2026-12-31",
    });
  });

  it("O03-UT-01 includes all statuses within the calendar month and excludes boundary dates outside it", () => {
    const orders = [
      { id: "before", createdAt: "2026-10-31T16:59:59.999Z", status: "confirmed" },
      { id: "first-day", createdAt: "2026-10-31T17:00:00.000Z", status: "pending" },
      { id: "last-day", createdAt: "2026-11-30T16:59:59.999Z", status: "cancelled" },
      { id: "after", createdAt: "2026-11-30T17:00:00.000Z", status: "completed" },
    ];

    expect(filterOrdersByCalendarPeriod(orders, "monthly", reference).map((order) => order.id))
      .toEqual(["first-day", "last-day"]);
  });

  it("O02-UT-02 filters monthly flows but carries earlier balance through the period end", () => {
    const result = buildCashflow(
      "monthly",
      [
        { tanggal: "2026-10-31", jumlah: 50 },
        { tanggal: "2026-11-01", jumlah: 100 },
        { tanggal: "2026-11-30", jumlah: 250 },
        { tanggal: "2026-12-01", jumlah: 900 },
      ],
      [
        { tanggal: "2026-10-31", jumlah: 10 },
        { tanggal: "2026-11-15", jumlah: 20 },
      ],
      [{ tanggal: "2026-11-30", jumlah: 5 }],
      reference,
    );

    expect(result.totals).toEqual({
      saldo: 365,
      totalMasuk: 350,
      totalKeluar: 20,
      totalBeredar: 5,
    });
  });
});
