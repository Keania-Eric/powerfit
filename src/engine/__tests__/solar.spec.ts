import { describe, expect, it } from "vitest";
import { dailyYieldWh, mpptCurrentA, panelsRequired } from "../solar";

describe("solar array", () => {
  it("yields 2.7 kWh/day from 0.9 kWp at 4 peak sun hours and 25% losses", () => {
    expect(dailyYieldWh(2)).toBeCloseTo(2700, 5);
    expect(dailyYieldWh(2) / 1000).toBeCloseTo(0.9 * 4 * 0.75, 5);
  });

  it("sizes two panels to refill 2.048 kWh, and four to refill twice that", () => {
    expect(panelsRequired(2048)).toBe(2);
    expect(panelsRequired(4096)).toBe(4);
  });

  it("sizes one panel for a partial refill of one module", () => {
    expect(panelsRequired(1024)).toBe(1);
  });

  it("rounds 900 W at 24 V up to a 40 A controller", () => {
    expect(900 / 24).toBeCloseTo(37.5, 5);
    expect(mpptCurrentA(900, 24)).toEqual({ amps: 40, exceeds: false });
  });

  it("marks controller current above the standard list", () => {
    expect(mpptCurrentA(4000, 24).exceeds).toBe(true);
    expect(mpptCurrentA(4000, 24).amps).toBeGreaterThanOrEqual(160);
  });

  it("returns nothing when solar is not required", () => {
    expect(panelsRequired(0)).toBe(0);
    expect(dailyYieldWh(0)).toBe(0);
    expect(mpptCurrentA(0, 24)).toEqual({ amps: 0, exceeds: false });
  });
});
