import { describe, expect, it } from "vitest";
import { selectBattery } from "../batteryBank";

describe("single-unit battery selection", () => {
  it("keeps the 6-hour 280 W sample on one 2.56 kWh battery", () => {
    const usable = 6 * (280 / 0.9 + 15);
    const choice = selectBattery(usable, 24);
    expect(choice).toMatchObject({
      count: 1,
      nominalWh: 2560,
      usableWh: 2048,
      unit: { voltage: 24, name: "Felicity FLA24100" },
    });
  });

  it("steps up to one 5.12 kWh battery instead of two 2.56 kWh units", () => {
    const usable = 12 * (280 / 0.9 + 15);
    expect(usable).toBeGreaterThan(2048);
    expect(usable).toBeLessThan(5120 * 0.8);
    const choice = selectBattery(usable, 24);
    expect(choice?.count).toBe(1);
    expect(choice?.unit.nominalWh).toBe(5120);
    expect(choice?.unit.voltage).toBe(48);
  });

  it("prefers one 10.5 kWh pack over a second 10.24 kWh pack", () => {
    const choice = selectBattery(10240 * 0.8 + 1, 48);
    expect(choice?.count).toBe(1);
    expect(choice?.unit.nominalWh).toBe(10500);
    expect(choice?.unit.name).toBe("Aurora 10.5 kWh");
  });

  it("uses several of the largest unit only after every single unit is too small", () => {
    const choice = selectBattery(15000 * 0.8 + 1, 48);
    expect(choice?.count).toBe(2);
    expect(choice?.unit.nominalWh).toBe(15000);
    expect(choice?.nominalWh).toBe(30000);
  });
});
