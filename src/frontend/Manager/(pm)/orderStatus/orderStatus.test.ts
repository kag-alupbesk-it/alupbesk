import { describe, expect, it } from "vitest";
import { countProjectsAwaitingProjectApproval } from "./orderStatus";

describe("countProjectsAwaitingProjectApproval", () => {
  it("counts project status independently of drawing approval state", () => {
    expect(
      countProjectsAwaitingProjectApproval([
        { projectStatus: "menunggu_acc" },
        { projectStatus: "menunggu_acc" },
        { projectStatus: "siap_produksi" },
        { projectStatus: "produksi" },
      ]),
    ).toBe(2);
  });
});
