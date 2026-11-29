import { describe, expect, it } from "vitest";
import { dailyEnergyWh, peakSurgeW, simultaneousLoadW } from "../load";
import type { LoadItem } from "../types";

function item(overrides: Partial<LoadItem> = {}): LoadItem {
  return {
    watts: 100,
    qty: 1,
    surgeW: 100,
    motor: false,
    fan: false,
    heavy: false,
    hoursPerDay: 1,
    includeInBackup: true,
    group: "a",
    ...overrides,
  };
}

describe("load", () => {
  it("sums simultaneous running watts and ignores appliances left out of backup", () => {
    const items = [
      item({ watts: 120, qty: 1 }),
      item({ watts: 60, qty: 2 }),
      item({ watts: 10, qty: 4 }),
      item({ watts: 1200, includeInBackup: false }),
    ];
    expect(simultaneousLoadW(items, "together")).toBe(280);
  });

  it("uses the heavier group when appliances do not run together", () => {
    const items = [
      item({ watts: 120, group: "a" }),
      item({ watts: 60, qty: 2, group: "a" }),
      item({ watts: 1800, group: "b" }),
    ];
    expect(simultaneousLoadW(items, "groups")).toBe(1800);
    expect(simultaneousLoadW(items, "together")).toBe(2040);
  });

  it("keeps daily energy separate from the backup sum", () => {
    const items = [
      item({ watts: 120, qty: 1, hoursPerDay: 5 }),
      item({ watts: 60, qty: 2, hoursPerDay: 8 }),
      item({ watts: 10, qty: 4, hoursPerDay: 6, includeInBackup: false }),
    ];
    expect(dailyEnergyWh(items)).toBe(120 * 5 + 120 * 8 + 40 * 6);
  });

  it("does not treat fan surge as a sizing peak", () => {
    const items = [
      item({ watts: 120, qty: 1 }),
      item({ watts: 60, qty: 2, surgeW: 90, fan: true }),
      item({ watts: 10, qty: 4 }),
    ];
    expect(peakSurgeW(items, "together")).toBe(280);
  });

  it("replaces only the largest motor with its starting surge", () => {
    const fridge = item({ watts: 150, surgeW: 450, motor: true });
    const pump = item({ watts: 375, surgeW: 1125, motor: true });
    expect(peakSurgeW([fridge], "together")).toBe(450);
    expect(peakSurgeW([fridge, pump, item({ watts: 120 })], "together")).toBe(120 + 150 + 1125);
  });

  it("returns zero when nothing is selected", () => {
    expect(simultaneousLoadW([], "together")).toBe(0);
    expect(dailyEnergyWh([])).toBe(0);
    expect(peakSurgeW([], "together")).toBe(0);
  });
});
