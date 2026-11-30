import { describe, expect, it } from "vitest";
import { energyShares } from "../energyShare";
import {
  DEFAULT_LITRES_PER_KWH,
  DEFAULT_PETROL_NAIRA_PER_LITRE,
  fuelComparison,
  PAYBACK_NOTIONAL_NAIRA,
} from "../fuel";

describe("daily energy share", () => {
  it("splits daily kWh by each appliance's hours", () => {
    const { totalKwh, rows } = energyShares([
      { name: "TV", watts: 100, qty: 1, hoursPerDay: 2 },
      { name: "Fan", watts: 100, qty: 1, hoursPerDay: 6 },
    ]);
    expect(totalKwh).toBeCloseTo(0.8, 5);
    expect(rows[0]).toMatchObject({ kwhPerDay: 0.2, share: 0.25 });
    expect(rows[1]?.kwhPerDay).toBeCloseTo(0.6, 5);
    expect(rows[1]?.share).toBeCloseTo(0.75, 5);
  });

  it("returns a zero share when nothing runs", () => {
    const { totalKwh, rows } = energyShares([{ name: "Lamp", watts: 10, qty: 1, hoursPerDay: 0 }]);
    expect(totalKwh).toBe(0);
    expect(rows[0]?.share).toBe(0);
  });
});

describe("generator fuel and payback range", () => {
  const base = fuelComparison({
    loadW: 280,
    backupHours: 6,
    solarDailyWh: 1680,
    pricePerLitre: DEFAULT_PETROL_NAIRA_PER_LITRE,
    litresPerKwh: DEFAULT_LITRES_PER_KWH,
  });

  it("costs a year of fuel from kWh, litres per kWh and the pump price", () => {
    const kwh = (280 * 6 * 365) / 1000;
    expect(base.generatorKwhPerYear).toBeCloseTo(kwh, 5);
    expect(base.annualCost).toBeCloseTo(kwh * 0.4 * 1240, 5);
    expect(base.annualCostLow).toBeCloseTo(kwh * 0.3 * 1240, 5);
    expect(base.annualCostHigh).toBeCloseTo(kwh * 0.5 * 1240, 5);
    expect(base.annualCostLow).toBeLessThan(base.annualCost);
    expect(base.annualCostHigh).toBeGreaterThan(base.annualCost);
  });

  it("gives a payback range per million naira, not a single saving claim", () => {
    expect(base.avoidedKwhPerYear).toBeCloseTo(base.generatorKwhPerYear, 5);
    expect(base.yearsPerMillionLow).toBeCloseTo(PAYBACK_NOTIONAL_NAIRA / base.avoidedCostHigh, 5);
    expect(base.yearsPerMillionHigh).toBeCloseTo(PAYBACK_NOTIONAL_NAIRA / base.avoidedCostLow, 5);
    expect(base.yearsPerMillionLow).toBeLessThan(base.yearsPerMillionHigh);
  });

  it("does not invent a payback when solar yield is zero", () => {
    const none = fuelComparison({ ...{
      loadW: 280,
      backupHours: 6,
      solarDailyWh: 0,
      pricePerLitre: 1240,
      litresPerKwh: 0.4,
    } });
    expect(none.avoidedCostLow).toBe(0);
    expect(none.yearsPerMillionLow).toBe(Number.POSITIVE_INFINITY);
  });
});
