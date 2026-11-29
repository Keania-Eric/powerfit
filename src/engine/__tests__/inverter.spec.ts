import { describe, expect, it } from "vitest";
import { continuousWatts, sizeInverter, surgeRatingW, systemVoltageForKva } from "../inverter";

describe("inverter sizing", () => {
  it("converts kVA to continuous watts at power factor 0.8", () => {
    expect(continuousWatts(1)).toBe(800);
    expect(continuousWatts(1.5)).toBe(1200);
    expect(continuousWatts(2)).toBe(1600);
  });

  it("gives the 280 W sample 1 / 1.5 / 2 kVA tiers", () => {
    expect(sizeInverter(280, 280)).toEqual({
      minimum: 1,
      recommended: 1.5,
      futureProof: 2,
    });
  });

  it("steps up when a motor surge exceeds the smaller inverter", () => {
    const running = 1800;
    const surge = 5400;
    expect(surgeRatingW(3)).toBe(4800);
    expect(surgeRatingW(3.5)).toBe(5600);
    expect(sizeInverter(running, surge)).toEqual({
      minimum: 3.5,
      recommended: 5,
      futureProof: 7.5,
    });
  });

  it("accepts a load that lands exactly on a continuous rating", () => {
    expect(sizeInverter(1200, 1200)?.minimum).toBe(1.5);
  });

  it("returns null when the load is past 10 kVA", () => {
    expect(sizeInverter(9000, 9000)).toBeNull();
  });

  it("picks system voltage from inverter size", () => {
    expect(systemVoltageForKva(1)).toBe(12);
    expect(systemVoltageForKva(1.5)).toBe(24);
    expect(systemVoltageForKva(2)).toBe(24);
    expect(systemVoltageForKva(3.5)).toBe(24);
    expect(systemVoltageForKva(5)).toBe(48);
  });
});
