import { DEFAULT_ASSUMPTIONS } from "./assumptions";
import { selectBattery, type BatteryChoice } from "./batteryBank";
import { batteryDrawW, runtimeFromUsableWh } from "./battery";
import { continuousWatts, sizeInverter, systemVoltageForKva } from "./inverter";
import { backupPool, dailyEnergyWh, peakSurgeW, simultaneousLoadW } from "./load";
import { dailyYieldWh, mpptCurrentA, panelsRequired } from "./solar";
import type { Assumptions, Plan, PlanInput, Tier, TierId } from "./types";

function blank(input: PlanInput, extra: Partial<Plan> = {}): Plan {
  return {
    loadW: 0,
    peakSurgeW: 0,
    dailyEnergyWh: dailyEnergyWh(input.items),
    backupEnergyWh: 0,
    drawW: 0,
    hasHeavyLoad: false,
    hasFan: false,
    hasMotor: false,
    solarIncluded: input.solarMode !== "skip",
    exceedsCatalogue: false,
    empty: true,
    minimum: null,
    recommended: null,
    futureProof: null,
    ...extra,
  };
}

export function buildPlan(input: PlanInput, assumptions: Assumptions = DEFAULT_ASSUMPTIONS): Plan {
  const pool = backupPool(input.items, input.runMode);
  const loadW = simultaneousLoadW(input.items, input.runMode);
  const surge = peakSurgeW(input.items, input.runMode);
  const solarIncluded = input.solarMode !== "skip";
  const base = {
    loadW,
    peakSurgeW: surge,
    dailyEnergyWh: dailyEnergyWh(input.items),
    backupEnergyWh: loadW * input.backupHours,
    drawW: loadW > 0 ? batteryDrawW(loadW, assumptions) : 0,
    hasHeavyLoad: pool.some((item) => item.heavy),
    hasFan: pool.some((item) => item.fan),
    hasMotor: pool.some((item) => item.motor),
    solarIncluded,
  };

  if (loadW <= 0) return blank(input, base);

  const sized = sizeInverter(loadW, surge, assumptions);
  if (!sized) {
    return blank(input, { ...base, empty: false, exceedsCatalogue: true });
  }

  const draw = base.drawW;
  const goalBank = selectBattery(input.backupHours * draw, systemVoltageForKva(sized.recommended), assumptions);
  const futureBank = selectBattery(input.backupHours * 2 * draw, systemVoltageForKva(sized.futureProof), assumptions);

  const make = (id: TierId, name: string, summary: string, kva: number, bank: BatteryChoice | null): Tier => {
    const usable = bank?.usableWh ?? 0;
    const fraction =
      input.rechargeGoal === "partial" ? assumptions.partialRechargeFraction : 1;
    const requiredWh = solarIncluded ? usable * fraction + Math.max(0, input.daytimeWh) : 0;
    const panels = solarIncluded
      ? panelsRequired(requiredWh, assumptions, input.peakSunHours)
      : 0;
    const arrayW = panels * assumptions.panelW;
    const voltage = bank?.unit.voltage ?? systemVoltageForKva(kva);
    const controller = solarIncluded ? mpptCurrentA(arrayW, voltage, assumptions) : { amps: 0, exceeds: false };
    return {
      id,
      name,
      summary,
      kva,
      continuousW: continuousWatts(kva, assumptions),
      modules: bank?.count ?? 0,
      batteryUnitWh: bank?.unit.nominalWh ?? 0,
      batteryVoltage: bank?.unit.voltage ?? 24,
      batteryName: bank?.unit.name ?? "",
      storageWh: bank?.nominalWh ?? 0,
      usableWh: usable,
      runtimeHours: runtimeFromUsableWh(usable, loadW, assumptions),
      panels,
      arrayW,
      kwp: arrayW / 1000,
      dailyYieldWh: solarIncluded ? dailyYieldWh(panels, assumptions, input.peakSunHours) : 0,
      systemVoltage: voltage,
      controllerA: controller.amps,
      controllerExceeds: controller.exceeds,
    };
  };

  const recommendedSummary =
    sized.recommended > sized.minimum
      ? "More inverter headroom for small additions."
      : "The largest inverter size in this guide.";
  const futureSummary =
    (futureBank?.usableWh ?? 0) > (goalBank?.usableWh ?? 0)
      ? "One larger battery for a longer outage."
      : sized.futureProof > sized.recommended
        ? "More inverter headroom, with the same stored energy."
        : "The largest setup in this guide.";

  return {
    ...base,
    empty: false,
    exceedsCatalogue: false,
    minimum: make(
      "minimum",
      "Minimum suitable",
      "For the essentials you selected.",
      sized.minimum,
      goalBank,
    ),
    recommended: make("recommended", "Recommended", recommendedSummary, sized.recommended, goalBank),
    futureProof: make("futureProof", "Future-proof", futureSummary, sized.futureProof, futureBank),
  };
}
