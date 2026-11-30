import { describe, expect, it } from "vitest";
import { roleCanAccess } from "./roles";

describe("roleCanAccess — M-11 current policy", () => {
  it("M11-UT-01 records Manager and Owner access to /api/owner without changing authorization", () => {
    expect(roleCanAccess("manager", "/api/owner/overview", "GET")).toBe(true);
    expect(roleCanAccess("owner", "/api/owner/overview", "GET")).toBe(true);
    expect(roleCanAccess("keuangan", "/api/owner/overview", "GET")).toBe(false);
  });
});
