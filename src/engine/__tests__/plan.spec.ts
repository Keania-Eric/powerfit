import { describe, expect, it } from "vitest";
import { buildSummary, selectionSentence, usageCaption, whyStorage } from "../copy";
import { buildPlan } from "../plan";
import type { LoadItem, PlanInput } from "../types";

function sampleItems(): LoadItem[] {
  return [
    {
      watts: 120,
      qty: 1,
      surgeW: 120,
      motor: false,
      fan: false,
      heavy: false,
      hoursPerDay: 5,
      includeInBackup: true,
      group: "a",
    },
    {
      watts: 60,
      qty: 2,
      surgeW: 90,
      motor: false,
      fan: true,
      heavy: false,
      hoursPerDay: 8,
      includeInBackup: true,
      group: "a",
    },
    {
      watts: 10,
      qty: 4,
      surgeW: 10,
      motor: false,
      fan: false,
      heavy: false,
      hoursPerDay: 6,
      includeInBackup: true,
      group: "a",
    },
  ];
}

function sampleInput(overrides: Partial<PlanInput> = {}): PlanInput {
  return {
    items: sampleItems(),
    runMode: "together",
    backupHours: 6,
    solarMode: "include",
    rechargeGoal: "full",
    daytimeWh: 0,
    peakSunHours: 4,
    ...overrides,
  };
}

describe("Figma sample plan", () => {
  const plan = buildPlan(sampleInput());

  it("matches the drawn recommendation", () => {
    expect(plan.loadW).toBe(280);
    expect(plan.peakSurgeW).toBe(280);
    expect(plan.backupEnergyWh).toBe(1680);
    expect(plan.empty).toBe(false);

    expect(plan.minimum).toMatchObject({
      kva: 1,
      continuousW: 800,
      modules: 1,
      batteryUnitWh: 2560,
      batteryVoltage: 24,
      storageWh: 2560,
      usableWh: 2048,
      panels: 2,
      arrayW: 900,
      systemVoltage: 24,
    });
    expect(plan.recommended).toMatchObject({
      kva: 1.5,
      continuousW: 1200,
      modules: 1,
      storageWh: 2560,
      usableWh: 2048,
      panels: 2,
      arrayW: 900,
      kwp: 0.9,
      dailyYieldWh: 2700,
      systemVoltage: 24,
      controllerA: 40,
      controllerExceeds: false,
    });
    // 12 hours of this load needs more than 2.048 kWh usable, so the plan
    // is one 5.12 kWh / 48 V battery, not two 2.56 kWh batteries at 24 V.
    expect(plan.futureProof).toMatchObject({
      kva: 2,
      continuousW: 1600,
      modules: 1,
      batteryUnitWh: 5120,
      batteryVoltage: 48,
      storageWh: 5120,
      panels: 4,
      arrayW: 1800,
      systemVoltage: 48,
    });
    expect(plan.recommended!.runtimeHours).toBeCloseTo(2048 / (280 / 0.9 + 15), 6);
    expect(plan.futureProof!.runtimeHours).toBeCloseTo(2 * plan.recommended!.runtimeHours, 6);
  });

  it("talks about the chosen backup window, not a fixed 6-hour example", () => {
    const story = {
      backupHours: 8,
      runMode: "together" as const,
      solarMode: "include" as const,
      rechargeGoal: "full" as const,
      locationLabel: "Rivers (Port Harcourt)",
      peakSunHours: 4,
      items: [
        { name: "TV", summaryName: "TV", qty: 1, watts: 120, source: "estimate" as const, includeInBackup: true },
        { name: "Fan", summaryName: "fan", qty: 2, watts: 60, source: "estimate" as const, includeInBackup: true },
        { name: "LED bulb", summaryName: "LED bulb", qty: 4, watts: 10, source: "estimate" as const, includeInBackup: true },
      ],
    };
    const eight = buildPlan(sampleInput({ backupHours: 8 }));
    expect(usageCaption(story)).toBe("All on together · 8-hour backup");
    expect(usageCaption(story)).not.toContain("example");
    expect(whyStorage(eight, story)).toContain("8-hour");
    expect(selectionSentence({ ...story, backupHours: 6 })).toBe(
      "For 1 TV, 2 fans and 4 LED bulbs, all running together.",
    );
  });

  it("drops panels when solar is skipped and grows them for a longer recharge", () => {
    expect(buildPlan(sampleInput({ solarMode: "skip" })).recommended!.panels).toBe(0);
    expect(buildPlan(sampleInput({ rechargeGoal: "partial" })).recommended!.panels).toBe(1);
  });

  it("flags a load no standard inverter can carry", () => {
    const huge = sampleInput({
      items: [
        {
          watts: 9000,
          qty: 1,
          surgeW: 9000,
          motor: false,
          fan: false,
          heavy: true,
          hoursPerDay: 1,
          includeInBackup: true,
          group: "a",
        },
      ],
    });
    const planTooBig = buildPlan(huge);
    expect(planTooBig.exceedsCatalogue).toBe(true);
    expect(planTooBig.recommended).toBeNull();
    expect(buildSummary(planTooBig, {
      backupHours: 6,
      runMode: "together",
      solarMode: "include",
      rechargeGoal: "full",
      locationLabel: "Rivers (Port Harcourt)",
      peakSunHours: 4,
      items: [],
    })).toContain("10 kVA");
  });
});
