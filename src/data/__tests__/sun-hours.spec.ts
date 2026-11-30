import { createPinia, setActivePinia } from "pinia";
import { beforeEach, describe, expect, it } from "vitest";
import { buildPlan } from "@/engine/plan";
import { dailyYieldWh } from "@/engine/solar";
import { DEFAULT_ASSUMPTIONS } from "@/engine/assumptions";
import sunHoursJson from "../sun-hours.json";
import { designPeakSunHours, findState, NIGERIAN_STATES, validateSunHours } from "../states";
import { useCalculatorStore } from "@/stores/calculator";

const CODES = [
  "AB", "AD", "AK", "AN", "BA", "BY", "BE", "BO", "CR", "DE", "EB", "ED", "EK", "EN",
  "FC", "GO", "IM", "JI", "KD", "KN", "KT", "KE", "KO", "KW", "LA", "NA", "NI", "OG",
  "ON", "OS", "OY", "PL", "RI", "SO", "TA", "YO", "ZA",
];

describe("NASA peak sun hours", () => {
  const rows = validateSunHours(sunHoursJson);

  it("includes every state and the FCT, with sane irradiance", () => {
    expect(rows).toHaveLength(37);
    expect(NIGERIAN_STATES.map((state) => state.code).sort()).toEqual([...CODES].sort());
    for (const state of rows) {
      expect(state.annualAveragePsh).toBeGreaterThanOrEqual(3);
      expect(state.annualAveragePsh).toBeLessThanOrEqual(7);
      expect(state.worstMonthPsh).toBeGreaterThanOrEqual(3);
      expect(state.worstMonthPsh).toBeLessThanOrEqual(7);
      expect(state.worstMonthPsh).toBeLessThanOrEqual(state.annualAveragePsh);
      expect(state.sourceUrl).toContain("ALLSKY_SFC_SW_DWN");
    }
  });

  it("sizes with the worst month, and keeps the Rivers July value from NASA POWER", () => {
    const rivers = findState("RI");
    expect(rivers.capital).toBe("Port Harcourt");
    expect(rivers.worstMonth).toBe("July");
    expect(rivers.worstMonthPsh).toBe(3.1963);
    expect(rivers.annualAveragePsh).toBe(4.1234);
    expect(designPeakSunHours(rivers)).toBe(rivers.worstMonthPsh);

    const input = {
      items: [
        {
          watts: 280,
          qty: 1,
          surgeW: 280,
          motor: false,
          fan: false,
          heavy: false,
          hoursPerDay: 6,
          includeInBackup: true,
          group: "a" as const,
        },
      ],
      runMode: "together" as const,
      backupHours: 6,
      solarMode: "include" as const,
      rechargeGoal: "full" as const,
      daytimeWh: 0,
    };
    const sized = buildPlan({ ...input, peakSunHours: designPeakSunHours(rivers) });
    const annual = buildPlan({ ...input, peakSunHours: rivers.annualAveragePsh });
    expect(sized.recommended!.dailyYieldWh).toBeLessThan(annual.recommended!.dailyYieldWh);
    expect(sized.recommended!.dailyYieldWh).toBeCloseTo(
      dailyYieldWh(sized.recommended!.panels, DEFAULT_ASSUMPTIONS, rivers.worstMonthPsh),
      5,
    );
    expect(sized.recommended!.panels).toBeGreaterThanOrEqual(annual.recommended!.panels);
  });
});

describe("calculator uses the worst month for the selected state", () => {
  beforeEach(() => {
    localStorage.clear();
    setActivePinia(createPinia());
  });

  it("passes Rivers' July value into the plan, not the annual average", () => {
    const store = useCalculatorStore();
    store.loadSample();
    expect(store.story.peakSunHours).toBe(3.1963);
    expect(store.story.annualPeakSunHours).toBe(4.1234);
    expect(store.story.worstMonth).toBe("July");
    expect(store.plan.recommended?.dailyYieldWh).toBeCloseTo(
      dailyYieldWh(store.plan.recommended!.panels, DEFAULT_ASSUMPTIONS, 3.1963),
      5,
    );
  });
});
