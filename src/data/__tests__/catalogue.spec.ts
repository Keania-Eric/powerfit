import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { buildPlan } from "@/engine/plan";
import catalogueJson from "../appliances.json";
import { CATALOGUE } from "../appliances";
import { validateCatalogue } from "../catalogueSchema";

describe("appliance catalogue JSON", () => {
  const rows = validateCatalogue(catalogueJson);

  it("parses every row and exposes those watts to the calculator", () => {
    expect(rows.length).toBeGreaterThanOrEqual(30);
    expect(CATALOGUE).toHaveLength(rows.length);
    for (const row of rows) {
      const loaded = CATALOGUE.find((item) => item.id === row.id);
      expect(loaded?.watts).toBe(row.runningWatts);
      expect(loaded?.surgeW).toBe(row.surgeWatts);
      expect(loaded?.hoursPerDay).toBe(row.defaultHoursPerDay);
      expect(existsSync(join(process.cwd(), row.image))).toBe(true);
    }
  });

  it("keeps required fields and sane bounds on every entry", () => {
    for (const row of rows) {
      expect(row.name.trim().length).toBeGreaterThan(0);
      expect(row.notes.trim().length).toBeGreaterThan(20);
      expect(row.sourceUrls.length).toBeGreaterThan(0);
      expect(row.runningWatts).toBeGreaterThan(0);
      expect(row.runningWatts).toBeLessThanOrEqual(5000);
      expect(row.surgeWatts).toBeGreaterThanOrEqual(row.runningWatts);
      expect(row.defaultHoursPerDay).toBeGreaterThanOrEqual(0);
      expect(row.defaultHoursPerDay).toBeLessThanOrEqual(24);
      expect(row.defaultQuantity).toBe(1);
      expect(row.specStatus === "estimated" || row.specStatus === "verified").toBe(true);
      for (const url of row.sourceUrls) expect(url.startsWith("https://")).toBe(true);
    }
  });

  it("sizes the design-shaped sample from the JSON watts, not from a hard-coded table", () => {
    const tv = CATALOGUE.find((item) => item.id === "hisense-50-tv");
    const fan = CATALOGUE.find((item) => item.id === "standing-fan");
    const bulb = CATALOGUE.find((item) => item.id === "led-bulb");
    expect(tv?.watts).toBe(120);
    expect(fan?.watts).toBe(60);
    expect(bulb?.watts).toBe(9);

    const loadW = 120 + 60 * 2 + 9 * 4;
    const plan = buildPlan({
      items: [tv!, fan!, bulb!].map((item, index) => ({
        watts: item.watts,
        qty: [1, 2, 4][index]!,
        surgeW: item.surgeW,
        motor: item.motor,
        fan: item.fan,
        heavy: item.heavy,
        hoursPerDay: item.hoursPerDay,
        includeInBackup: true,
        group: "a" as const,
      })),
      runMode: "together",
      backupHours: 6,
      solarMode: "include",
      rechargeGoal: "full",
      daytimeWh: 0,
      peakSunHours: 4,
    });

    expect(plan.loadW).toBe(loadW);
    expect(plan.recommended).toMatchObject({
      kva: 1.5,
      continuousW: 1200,
      modules: 1,
      panels: 2,
      systemVoltage: 24,
      controllerA: 40,
    });
  });
});
