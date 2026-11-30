export type RunMode = "together" | "groups";
export type LoadGroup = "a" | "b";
export type SolarMode = "include" | "skip" | "recommend";
export type RechargeGoal = "full" | "partial";
export type SpecSource = "estimate" | "user" | "verified";
export type TierId = "minimum" | "recommended" | "futureProof";
export type SystemVoltage = 12 | 24 | 48;

/** One selected appliance, already resolved to the watts used in the maths. */
export interface LoadItem {
  watts: number;
  qty: number;
  /** Starting watts for one unit. Motors use about 3× running watts. */
  surgeW: number;
  /** Compressor or motor load whose surge is included in the peak. */
  motor: boolean;
  /** Fan. Starting surge is recorded but not used to size the inverter. */
  fan: boolean;
  /** Air conditioner, iron, or another load too large to call a small addition. */
  heavy: boolean;
  hoursPerDay: number;
  includeInBackup: boolean;
  group: LoadGroup;
}

export interface Assumptions {
  /** kVA to continuous watts. 0.8 turns 1.5 kVA into 1,200 W. */
  powerFactor: number;
  /** Fraction of battery power delivered as AC. */
  inverterEfficiency: number;
  /** Inverter draw with no appliance load, watts. */
  standbyW: number;
  /** Share of nameplate storage treated as usable. */
  depthOfDischarge: number;
  /** LiFePO4 module voltage, volts. */
  moduleVoltage: number;
  /** LiFePO4 module capacity, amp-hours. */
  moduleAh: number;
  panelW: number;
  /** Fallback peak sun hours when a state has no entry. */
  peakSunHours: number;
  /** Fraction of PV energy lost before it is stored or used. */
  systemLosses: number;
  /** Inverter surge rating as a multiple of its continuous watts, for a few seconds. */
  inverterSurgeMultiple: number;
  standardKva: readonly number[];
  standardControllerAmps: readonly number[];
  /** Share of usable storage a "partial" recharge goal must refill in one day. */
  partialRechargeFraction: number;
  /**
   * System voltage for the charge-controller sum, chosen from the tier's inverter size.
   * Bands are ascending: the first band whose maxKva is greater than or equal to the
   * inverter wins.
   */
  voltageBands: readonly { maxKva: number; voltage: SystemVoltage }[];
}

export interface PlanInput {
  items: LoadItem[];
  runMode: RunMode;
  backupHours: number;
  solarMode: SolarMode;
  rechargeGoal: RechargeGoal;
  /** Watt-hours the array should cover while the sun is up, in addition to recharging. */
  daytimeWh: number;
  peakSunHours: number;
}

export interface Tier {
  id: TierId;
  name: string;
  summary: string;
  kva: number;
  continuousW: number;
  /** How many identical batteries. 1 unless the need exceeds the largest single unit. */
  modules: number;
  batteryUnitWh: number;
  batteryVoltage: 24 | 48;
  batteryName: string;
  storageWh: number;
  usableWh: number;
  runtimeHours: number;
  panels: number;
  arrayW: number;
  kwp: number;
  dailyYieldWh: number;
  systemVoltage: SystemVoltage;
  controllerA: number;
  controllerExceeds: boolean;
}

export interface Plan {
  loadW: number;
  peakSurgeW: number;
  dailyEnergyWh: number;
  /** Running watts × backup hours, before conversion losses. */
  backupEnergyWh: number;
  /** Battery draw while the backup load is on: load ÷ efficiency + standby. */
  drawW: number;
  hasHeavyLoad: boolean;
  hasFan: boolean;
  hasMotor: boolean;
  solarIncluded: boolean;
  /** True when no standard inverter can carry the running load and the surge. */
  exceedsCatalogue: boolean;
  /** True when nothing is included in the backup sum. */
  empty: boolean;
  minimum: Tier | null;
  recommended: Tier | null;
  futureProof: Tier | null;
}
