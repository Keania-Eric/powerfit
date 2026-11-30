import { DEFAULT_ASSUMPTIONS, moduleUsableWh } from "./assumptions";
import type { Assumptions } from "./types";

/** Watts drawn from the battery while the backup load is running. */
export function batteryDrawW(loadW: number, assumptions: Assumptions = DEFAULT_ASSUMPTIONS): number {
  if (loadW <= 0) return assumptions.standbyW;
  return loadW / assumptions.inverterEfficiency + assumptions.standbyW;
}

export function runtimeHours(
  modules: number,
  loadW: number,
  assumptions: Assumptions = DEFAULT_ASSUMPTIONS,
): number {
  if (modules <= 0) return 0;
  const draw = batteryDrawW(loadW, assumptions);
  if (draw <= 0) return Number.POSITIVE_INFINITY;
  return (modules * moduleUsableWh(assumptions)) / draw;
}

export function runtimeFromUsableWh(
  usableWh: number,
  loadW: number,
  assumptions: Assumptions = DEFAULT_ASSUMPTIONS,
): number {
  if (usableWh <= 0) return 0;
  const draw = batteryDrawW(loadW, assumptions);
  if (draw <= 0) return Number.POSITIVE_INFINITY;
  return usableWh / draw;
}

/** Smallest count of the legacy 2.56 kWh module. Kept for the formula tests. */
export function modulesForRuntime(
  loadW: number,
  hours: number,
  assumptions: Assumptions = DEFAULT_ASSUMPTIONS,
): number {
  if (hours <= 0 || loadW <= 0) return 0;
  const draw = batteryDrawW(loadW, assumptions);
  const usable = moduleUsableWh(assumptions);
  if (usable <= 0) return 0;
  return Math.max(1, Math.ceil((hours * draw) / usable));
}
