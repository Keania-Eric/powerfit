import type { LoadGroup, RechargeGoal, SolarMode } from "@/engine/types";
import type { CategoryId } from "@/data/categories";

export type RunChoice = "together" | "groups" | "unsure";

export interface Selection {
  qty: number;
  hoursPerDay: number;
  continuous: boolean;
  includeInBackup: boolean;
  group: LoadGroup;
  wattsOverride?: number;
  surgeOverride?: number;
}

export interface CustomAppliance {
  id: string;
  name: string;
  category: CategoryId;
  watts: number;
  surgeW: number;
  motor: boolean;
  qty: number;
  hoursPerDay: number;
  continuous: boolean;
  includeInBackup: boolean;
  group: LoadGroup;
}

/** Versioned calculator snapshot. Stored in localStorage and in shared links. */
export interface CalculatorSnapshot {
  version: 1;
  selections: Record<string, Selection>;
  customs: CustomAppliance[];
  runChoice: RunChoice;
  backupHours: number;
  solarMode: SolarMode;
  stateCode: string;
  rechargeGoal: RechargeGoal;
  daytimeEnabled: boolean;
  daytimeHours: number;
  petrolNairaPerLitre: number;
  generatorLitresPerKwh: number;
}

export function defaultSnapshot(): CalculatorSnapshot {
  return {
    version: 1,
    selections: {},
    customs: [],
    runChoice: "together",
    backupHours: 6,
    solarMode: "include",
    stateCode: "RI",
    rechargeGoal: "full",
    daytimeEnabled: false,
    daytimeHours: 0,
    petrolNairaPerLitre: 1240,
    generatorLitresPerKwh: 0.4,
  };
}
