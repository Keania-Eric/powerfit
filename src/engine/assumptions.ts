import type { Assumptions } from "./types";

/**
 * Planning constants for the PowerFit MVP.
 *
 * These are editable assumptions, not measurements. The results screens repeat
 * the ones that affect a plan. The Figma sample (280 W of TV, fans and bulbs,
 * 6-hour backup, full recharge, 4 peak sun hours) is the regression case in
 * `plan.spec.ts`.
 *
 * Power
 * - Continuous inverter watts = kVA × 1,000 × power factor (0.8).
 *   1 / 1.5 / 2 kVA → 800 / 1,200 / 1,600 W.
 * - Inverter efficiency is 90%. Standby draw is 15 W.
 * - Battery draw (W) = simultaneous backup load ÷ 0.9 + 15.
 *
 * Surge
 * - Catalogue motors (fridge, freezer, air conditioner, pump, washing machine,
 *   sewing machine) store a starting surge of about 3× running watts.
 * - Fans store about 1.5×, but fan surge is NOT added to the peak. The design
 *   treats fan starting surge as not yet verified, so a fan-only sample still
 *   sizes from running watts.
 * - Peak surge = running watts of the backup set, with the single largest motor
 *   appliance (all of its units) replaced by its surge. Other motors stay at
 *   running watts — they are not all assumed to start together.
 * - An inverter is large enough when its continuous watts cover the running
 *   load AND its surge rating (2× continuous, a few seconds) covers the peak.
 * - Standard sizes: 1, 1.5, 2, 3, 3.5, 5, 7.5, 10 kVA.
 * - Minimum = smallest size that passes. Recommended = the next size up
 *   (headroom for a small addition). Future-proof = one size above that.
 *   At the top of the list the tiers share the largest size.
 *
 * Battery
 * - Lithium iron phosphate only. Usable energy is 80% of nameplate capacity.
 * - Pick the smallest single unit in data/batteries.json that covers the backup.
 *   Stack identical units only when the need exceeds the largest unit.
 *   The 6-hour 280 W case still fits one 2.56 kWh Felicity battery (6.3 h).
 *   A 12-hour goal uses one 5.12 kWh battery, not two 2.56 kWh units.
 * - Runtime hours = usable Wh ÷ draw W.
 * - The headline "Around N hours" is the whole hours you can count on
 *   (floor). The installer card shows one decimal (6.280… → 6.3 hours).
 * - Future-proof storage targets twice the chosen backup duration.
 * - Battery size follows backup hours × simultaneous load, not daily energy.
 *   Daily energy (Σ watts × quantity × hours per day) is reported separately.
 *
 * System voltage for the charge controller follows the chosen battery (24 V or 48 V).
 * The inverter size still suggests 12/24/48 V, and a matching battery is preferred
 * when two units store the same energy.
 *
 * Legacy inverter bands, used only as a preference when choosing a battery:
 * - Up to 1 kVA → 12 V
 * - Up to 3.5 kVA → 24 V
 * - Above that → 48 V
 * - The illustrated module stays 25.6 V / 100 Ah on every tier, matching the
 *   design. A 12 V inverter in a real install needs a matching 12.8 V module;
 *   the installer card says so when a tier is 12 V.
 *
 * Solar
 * - 450 W panels. Callers that pass a state use that state's worst-month
 *   peak sun hours from `data/sun-hours.json` (NASA POWER). The constant
 *   below (4) is only the fallback for a calculation with no location,
 *   including the design's 4-hour formula check.
 * - 25% system losses, so daily yield = array kWp × peak sun hours × 0.75.
 * - Full recharge sizes the array to refill that tier's usable storage in one
 *   day of sun. Partial recharge uses half of that usable storage.
 * - Daytime running, when the user turns it on, is added on top:
 *   required Wh = recharge Wh + (running watts × daytime hours) across the
 *   whole selected list.
 * - Panel count is that requirement divided by one panel's daily yield,
 *   rounded up. Skipped solar means zero panels.
 * - Charge-controller amps = array watts ÷ system voltage, rounded up to
 *   20, 30, 40, 60, 80, 100 or 120 A. Above 120 A, round up to the next 10 A
 *   and mark it as beyond the standard list.
 * - 900 W at 24 V is 37.5 A, which rounds up to 40 A.
 */
export const DEFAULT_ASSUMPTIONS: Assumptions = {
  powerFactor: 0.8,
  inverterEfficiency: 0.9,
  standbyW: 15,
  depthOfDischarge: 0.8,
  moduleVoltage: 25.6,
  moduleAh: 100,
  panelW: 450,
  peakSunHours: 4,
  systemLosses: 0.25,
  inverterSurgeMultiple: 2,
  standardKva: [1, 1.5, 2, 3, 3.5, 5, 7.5, 10],
  standardControllerAmps: [20, 30, 40, 60, 80, 100, 120],
  partialRechargeFraction: 0.5,
  voltageBands: [
    { maxKva: 1, voltage: 12 },
    { maxKva: 3.5, voltage: 24 },
    { maxKva: Number.POSITIVE_INFINITY, voltage: 48 },
  ],
};

export const STORAGE_KEY = "powerfit:v1";
export const MAX_QUANTITY = 30;
export const MIN_BACKUP_HOURS = 1;
export const MAX_BACKUP_HOURS = 24;
export const MAX_DAYTIME_HOURS = 12;
export const MAX_APPLIANCE_WATTS = 20000;

export function moduleNominalWh(assumptions: Assumptions = DEFAULT_ASSUMPTIONS): number {
  return Math.round(assumptions.moduleVoltage * assumptions.moduleAh);
}

export function moduleUsableWh(assumptions: Assumptions = DEFAULT_ASSUMPTIONS): number {
  return moduleNominalWh(assumptions) * assumptions.depthOfDischarge;
}
