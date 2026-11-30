import batteriesJson from "@/data/batteries.json";
import { DEFAULT_ASSUMPTIONS } from "./assumptions";
import type { Assumptions, SystemVoltage } from "./types";

export interface BatteryUnit {
  id: string;
  name: string;
  nominalWh: number;
  voltage: 24 | 48;
  sourceUrls: string[];
  notes: string;
}

export interface BatteryChoice {
  unit: BatteryUnit;
  /** 1 until the need is larger than every single unit in the list. */
  count: number;
  nominalWh: number;
  usableWh: number;
}

interface BatteryFile {
  units: BatteryUnit[];
}

function isUnit(value: unknown): value is BatteryUnit {
  if (!value || typeof value !== "object") return false;
  const row = value as Partial<BatteryUnit>;
  return (
    typeof row.id === "string" &&
    typeof row.name === "string" &&
    typeof row.nominalWh === "number" &&
    (row.voltage === 24 || row.voltage === 48) &&
    Array.isArray(row.sourceUrls) &&
    row.sourceUrls.length > 0 &&
    typeof row.notes === "string"
  );
}

export function validateBatteryCatalogue(value: unknown): BatteryUnit[] {
  if (!value || typeof value !== "object" || !Array.isArray((value as BatteryFile).units)) {
    throw new Error("Battery catalogue must list units.");
  }
  const units = (value as BatteryFile).units.filter(isUnit);
  if (units.length < 4) throw new Error("Battery catalogue is missing sourced units.");
  const ids = new Set<string>();
  for (const unit of units) {
    if (ids.has(unit.id)) throw new Error(`Duplicate battery id ${unit.id}`);
    ids.add(unit.id);
    if (unit.nominalWh < 1000 || unit.nominalWh > 20000) {
      throw new Error(`${unit.id} nominal energy is outside 1–20 kWh`);
    }
    for (const url of unit.sourceUrls) {
      if (!url.startsWith("https://")) throw new Error(`${unit.id} needs https sources`);
    }
  }
  return units;
}

/** Distinct sizes the picker considers. Same nominal energy keeps the first listing. */
export function pickerUnits(units: BatteryUnit[] = BATTERY_UNITS): BatteryUnit[] {
  const seen = new Set<number>();
  return [...units]
    .sort((a, b) => a.nominalWh - b.nominalWh || a.voltage - b.voltage)
    .filter((unit) => {
      if (seen.has(unit.nominalWh)) return false;
      seen.add(unit.nominalWh);
      return true;
    });
}

export const BATTERY_UNITS = validateBatteryCatalogue(batteriesJson);

function usableOf(unit: BatteryUnit, depthOfDischarge: number): number {
  return unit.nominalWh * depthOfDischarge;
}

function choice(unit: BatteryUnit, count: number, depthOfDischarge: number): BatteryChoice {
  const nominalWh = unit.nominalWh * count;
  return { unit, count, nominalWh, usableWh: nominalWh * depthOfDischarge };
}

/**
 * Smallest single battery whose usable energy (nominal × DoD) covers the need.
 * A matching voltage wins only when two units store the same energy.
 * Several identical units are used only when the need is larger than every single unit.
 */
export function selectBattery(
  usableWhNeeded: number,
  preferredVoltage: SystemVoltage,
  assumptions: Assumptions = DEFAULT_ASSUMPTIONS,
  units: BatteryUnit[] = pickerUnits(),
): BatteryChoice | null {
  if (usableWhNeeded <= 0 || units.length === 0) return null;
  const preferred = preferredVoltage === 12 ? 24 : preferredVoltage;
  const ranked = [...units].sort((a, b) => {
    if (a.nominalWh !== b.nominalWh) return a.nominalWh - b.nominalWh;
    const aMatch = a.voltage === preferred ? 0 : 1;
    const bMatch = b.voltage === preferred ? 0 : 1;
    return aMatch - bMatch;
  });
  const single = ranked.find((unit) => usableOf(unit, assumptions.depthOfDischarge) + 1e-6 >= usableWhNeeded);
  if (single) return choice(single, 1, assumptions.depthOfDischarge);
  const largest = ranked[ranked.length - 1]!;
  const one = usableOf(largest, assumptions.depthOfDischarge);
  const count = Math.max(1, Math.ceil(usableWhNeeded / one));
  return choice(largest, count, assumptions.depthOfDischarge);
}
