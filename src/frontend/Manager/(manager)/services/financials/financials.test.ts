import { describe, expect, it } from "vitest";
import { isValidFinancialDateRange } from "./financials";

describe("isValidFinancialDateRange", () => {
  it("accepts inclusive, valid date ranges", () => {
    expect(isValidFinancialDateRange("2024-02-29", "2024-03-01")).toBe(true);
    expect(isValidFinancialDateRange("2026-12-03", "2026-12-03")).toBe(true);
  });

  it.each([
    ["", "2026-12-03"],
    ["2026-12-04", "2026-12-03"],
    ["2026-02-29", "2026-03-01"],
    ["2026/12/01", "2026-12-03"],
  ])("rejects invalid date ranges: %s to %s", (startDate, endDate) => {
    expect(isValidFinancialDateRange(startDate, endDate)).toBe(false);
  });
});
