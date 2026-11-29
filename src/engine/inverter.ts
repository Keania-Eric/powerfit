import { DEFAULT_ASSUMPTIONS } from "./assumptions";
import type { Assumptions, SystemVoltage } from "./types";

export function continuousWatts(kva: number, assumptions: Assumptions = DEFAULT_ASSUMPTIONS): number {
  return kva * 1000 * assumptions.powerFactor;
}

export function surgeRatingW(kva: number, assumptions: Assumptions = DEFAULT_ASSUMPTIONS): number {
  return continuousWatts(kva, assumptions) * assumptions.inverterSurgeMultiple;
}

export function systemVoltageForKva(
  kva: number,
  assumptions: Assumptions = DEFAULT_ASSUMPTIONS,
): SystemVoltage {
  for (const band of assumptions.voltageBands) {
    if (kva <= band.maxKva) return band.voltage;
  }
  return 48;
}

export interface InverterChoice {
  minimum: number;
  recommended: number;
  futureProof: number;
}

/**
 * Smallest standard inverter that carries the running load and the peak surge,
 * plus the next two sizes for headroom. Returns null when nothing in the list fits.
 */
export function sizeInverter(
  loadW: number,
  peakW: number,
  assumptions: Assumptions = DEFAULT_ASSUMPTIONS,
): InverterChoice | null {
  const sizes = assumptions.standardKva;
  const index = sizes.findIndex(
    (kva) => continuousWatts(kva, assumptions) >= loadW && surgeRatingW(kva, assumptions) >= peakW,
  );
  if (index < 0) return null;
  const last = sizes.length - 1;
  return {
    minimum: sizes[index]!,
    recommended: sizes[Math.min(index + 1, last)]!,
    futureProof: sizes[Math.min(index + 2, last)]!,
  };
}
