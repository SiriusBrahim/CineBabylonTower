import { describe, expect, it } from "vitest";
import { resolveTierByCount, SHELF_TIERS } from "./shelfTiers";

describe("resolveTierByCount", () => {
  it("keeps all seven capacities aligned with their layouts", () => {
    expect(SHELF_TIERS.map(tier => tier.layout.units * tier.layout.tiers * tier.layout.dvdsPerRow))
      .toEqual([50, 150, 400, 800, 1500, 2500, 5000]);
  });

  it.each([
    [0, "seyirci"], [49, "seyirci"], [50, "tutkun"], [149, "tutkun"],
    [150, "arsivci"], [399, "arsivci"], [400, "sinefil"], [799, "sinefil"],
    [800, "gurme"], [1499, "gurme"], [1500, "kurator"], [2499, "kurator"],
    [2500, "ustat"], [5000, "ustat"]
  ] as const)("selects %s films as %s", (count, id) => {
    expect(resolveTierByCount(count).id).toBe(id);
  });

  it("uses the first tier for negative counts", () => {
    expect(resolveTierByCount(-10).id).toBe("seyirci");
  });
});
