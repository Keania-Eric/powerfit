import { DEFAULT_ASSUMPTIONS } from "./assumptions";
import type { Assumptions } from "./types";

/** Daily watt-hours from `panels` modules after system losses. */
export function dailyYieldWh(
  panels: number,
  assumptions: Assumptions = DEFAULT_ASSUMPTIONS,
  peakSunHours = assumptions.peakSunHours,
): number {
  if (panels <= 0 || peakSunHours <= 0) return 0;
  return panels * assumptions.panelW * peakSunHours * (1 - assumptions.systemLosses);
}

export function panelsRequired(
  requiredWh: number,
  assumptions: Assumptions = DEFAULT_ASSUMPTIONS,
  peakSunHours = assumptions.peakSunHours,
): number {
  const perPanel = assumptions.panelW * peakSunHours * (1 - assumptions.systemLosses);
  if (requiredWh <= 0 || perPanel <= 0) return 0;
  const raw = requiredWh / perPanel;
  const nearest = Math.round(raw);
  if (Math.abs(raw - nearest) < 1e-6) return nearest;
  return Math.ceil(raw);
}

export function roundUpControllerA(
  rawAmps: number,
  sizes: readonly number[] = DEFAULT_ASSUMPTIONS.standardControllerAmps,
): { amps: number; exceeds: boolean } {
  if (rawAmps <= 0) return { amps: 0, exceeds: false };
  const match = sizes.find((size) => size + 1e-6 >= rawAmps);
  if (match !== undefined) return { amps: match, exceeds: false };
  return { amps: Math.ceil(rawAmps / 10) * 10, exceeds: true };
}

export function mpptCurrentA(
  arrayW: number,
  systemVoltage: number,
  assumptions: Assumptions = DEFAULT_ASSUMPTIONS,
): { amps: number; exceeds: boolean } {
  if (arrayW <= 0 || systemVoltage <= 0) return { amps: 0, exceeds: false };
  return roundUpControllerA(arrayW / systemVoltage, assumptions.standardControllerAmps);
}
