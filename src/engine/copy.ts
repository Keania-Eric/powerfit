import { DEFAULT_ASSUMPTIONS } from "./assumptions";
import {
  backupWindowLabel,
  formatAroundHours,
  formatHoursDetail,
  formatKva,
  formatKwh,
  formatKwp,
  formatPsh,
  formatWatts,
  joinList,
  lithiumPhrase,
  panelHeadline,
  pluralize,
  sourceWord,
} from "./format";
import type { Plan, RechargeGoal, RunMode, SolarMode, SpecSource, Tier } from "./types";

export interface SummaryItem {
  name: string;
  summaryName: string;
  qty: number;
  watts: number;
  source: SpecSource;
  includeInBackup: boolean;
}

export interface PlanStory {
  backupHours: number;
  runMode: RunMode;
  solarMode: SolarMode;
  rechargeGoal: RechargeGoal;
  locationLabel: string;
  /** Hours the array was sized with. For a state, this is the worst month. */
  peakSunHours: number;
  annualPeakSunHours?: number;
  worstMonth?: string;
  items: SummaryItem[];
}

function listPhrase(items: SummaryItem[], possessive: boolean): string {
  const active = items.filter((item) => item.qty > 0);
  const parts = active.map((item) => {
    if (possessive && item.qty === 1) return item.summaryName;
    return `${item.qty} ${pluralize(item.qty, item.summaryName)}`;
  });
  const shown = parts.length > 4 ? [...parts.slice(0, 3), `${parts.length - 3} more`] : parts;
  const list = joinList(shown);
  if (!possessive) return list;
  if (active.length === 1 && active[0]!.qty === 1) return `Your ${list}`;
  return list.charAt(0).toUpperCase() + list.slice(1);
}

export function selectionSentence(story: PlanStory): string {
  const how =
    story.runMode === "groups"
      ? "with the heavier group running at once"
      : "all running together";
  const items = story.items.filter((item) => item.qty > 0);
  if (items.length === 0) return "Add appliances to size a plan.";
  return `For ${listPhrase(items, false)}, ${how}.`;
}

export function runningSentence(story: PlanStory): string {
  const how = story.runMode === "groups" ? "heavier group at once" : "running together";
  const items = story.items.filter((item) => item.qty > 0);
  if (items.length === 0) return "";
  return `${listPhrase(items, true)}, ${how}.`;
}

export function usageCaption(story: PlanStory): string {
  const window = `${backupWindowLabel(story.backupHours)} backup`;
  if (story.runMode === "groups") return `Heavier group at once · ${window}`;
  return `All on together · ${window}`;
}

export function whyPower(plan: Plan): string {
  const load = formatWatts(plan.loadW);
  if (plan.hasHeavyLoad) {
    return `Your appliances need about ${load} together, including a high-draw load such as an air conditioner or iron. The inverter is sized for that running load and its starting surge.`;
  }
  if (plan.hasMotor) {
    return `Your appliances need about ${load} together, including a motor load. The inverter allows for its starting surge. An installer still needs to confirm it.`;
  }
  return `Your appliances need about ${load} together. There’s room for small additions—not an AC or iron. Starting surge still needs checking.`;
}

export function whyStorage(plan: Plan, story: PlanStory): string {
  const tier = plan.recommended;
  if (!tier) return "";
  const battery =
    tier.modules === 1
      ? `One ${formatKwh(tier.storageWh)} battery is`
      : `${tier.modules} batteries (${formatKwh(tier.storageWh)} together) are`;
  return `${battery} estimated to cover your ${backupWindowLabel(story.backupHours)} goal, allowing for a battery reserve and power conversion losses.`;
}

export function whySolar(plan: Plan, story: PlanStory): string {
  if (!plan.solarIncluded) {
    return "Solar is not included. This is a battery-only estimate, with no daytime recharge.";
  }
  const tier = plan.recommended;
  if (!tier) return "";
  const panels = panelHeadline(tier.panels);
  const refill =
    story.rechargeGoal === "partial"
      ? `${panels} are sized for a partial refill in a day of sun.`
      : `${panels} can help refill the battery.`;
  const suggest =
    story.solarMode === "recommend" ? " Solar is included because a day of sun can refill the battery between outages." : "";
  return `${refill} Cloud, shade and your location affect how much energy you get.${suggest}`;
}

export function energyExplainer(plan: Plan, story: PlanStory): string {
  const moment =
    story.runMode === "groups"
      ? `${formatWatts(plan.loadW)} is the heavier group at once.`
      : `${formatWatts(plan.loadW)} is what everything needs at once.`;
  return `${moment} Over ${formatHourCountWindow(story.backupHours)}, that adds up to about ${formatKwh(plan.backupEnergyWh)} of energy—before system losses.`;
}

function formatHourCountWindow(hours: number): string {
  const text = backupWindowLabel(hours).replace("-hour", "");
  return `${text} ${Number(text) === 1 ? "hour" : "hours"}`;
}

export function mobileWhy(plan: Plan, story: PlanStory): string[] {
  const lines = [
    story.runMode === "groups"
      ? `Your heavier group needs about ${formatWatts(plan.loadW)} at once.`
      : `Your essentials need about ${formatWatts(plan.loadW)} together.`,
    "Battery reserve and power losses are included.",
  ];
  if (plan.solarIncluded) {
    lines.push("Solar helps recharge; cloud and shade affect it.");
  } else {
    lines.push("Solar is not included in this battery-only estimate.");
  }
  return lines;
}

export function mobileCaution(plan: Plan): string {
  if (plan.hasHeavyLoad) {
    return "This plan includes a high-draw appliance. Starting surge is allowed for, and an installer still needs to confirm compatibility.";
  }
  if (plan.hasMotor) {
    return "A motor load is included. An installer still needs to confirm the starting surge.";
  }
  return "This plan is for your selected essentials—not an AC or iron. Starting surge still needs checking.";
}

export function contributionLine(item: SummaryItem): string {
  return `${item.qty} × ${sourceWord(item.source)} ${formatWatts(item.watts)}`;
}

export function batteryDetail(plan: Plan): string {
  const tier = plan.recommended;
  if (!tier) return "";
  const assumptions = DEFAULT_ASSUMPTIONS;
  return [
    `Storage: ${tier.modules} × ${assumptions.moduleVoltage} V, ${assumptions.moduleAh} Ah = ${formatKwh(tier.storageWh)}.`,
    `We use ${Math.round(assumptions.depthOfDischarge * 100)}% of that storage (${formatKwh(tier.usableWh)}) to keep a reserve. At ${formatWatts(plan.loadW)}, ${Math.round(assumptions.inverterEfficiency * 100)}% inverter efficiency and ${assumptions.standbyW} W standby use, estimated runtime is ${formatHoursDetail(tier.runtimeHours)}.`,
  ].join("\n\n");
}

export function solarDetail(plan: Plan, story: PlanStory): string {
  const tier = plan.recommended;
  if (!tier || !plan.solarIncluded) {
    return "Solar is not included. The backup time above is a battery-only estimate.";
  }
  const assumptions = DEFAULT_ASSUMPTIONS;
  const panelWord = tier.panels === 1 ? "panel makes" : "panels make";
  return [
    `${tier.panels === 1 ? "One" : wordCount(tier.panels)} ${assumptions.panelW} W ${panelWord} a ${formatKwp(tier.kwp)} array.`,
    solarClimateSentence(story, tier.dailyYieldWh),
  ].join("\n\n");
}

function formatMeasuredPsh(hours: number): string {
  return hours.toFixed(2);
}

function solarClimateSentence(story: PlanStory, dailyYieldWh: number): string {
  const losses = Math.round(DEFAULT_ASSUMPTIONS.systemLosses * 100);
  const yieldText = `about ${formatKwh(dailyYieldWh)}/day`;
  if (story.worstMonth && story.annualPeakSunHours != null) {
    return `For ${story.locationLabel}, sizing uses ${formatMeasuredPsh(story.peakSunHours)} peak sun hours — ${story.worstMonth}, the lowest month in the NASA POWER climatology — and ${losses}% system losses. That is ${yieldText}. The annual average is ${formatMeasuredPsh(story.annualPeakSunHours)}. Cloud, shade and weather can still change this.`;
  }
  return `For ${story.locationLabel}, ${formatPsh(story.peakSunHours)} peak sun hours and ${losses}% system losses gives ${yieldText}. Cloud, shade and weather can change this substantially.`;
}

function wordCount(count: number): string {
  const words = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
  return words[count] ?? String(count);
}

export function controllerDetail(plan: Plan): string {
  const tier = plan.recommended;
  if (!tier || !plan.solarIncluded) {
    return "No charge controller is included, because this plan has no solar array.";
  }
  const beyond = tier.controllerExceeds ? " This is above the usual packaged sizes in this guide." : "";
  const voltageNote =
    tier.systemVoltage === 12
      ? " The illustrated battery module is a 24 V-class 25.6 V pack. A 12 V inverter needs a matching 12.8 V module, or a 24 V inverter."
      : "";
  const surgeNote = plan.hasFan && !plan.hasMotor ? " Fan starting surge is not yet verified." : "";
  return [
    `For this illustrative ${tier.systemVoltage} V bank, target MPPT charge output ≥${tier.controllerA} A—built-in or separate.${beyond}${voltageNote}`,
    `An installer must check panel voltage and current, battery BMS and charge limits, wiring and protection.${surgeNote}`,
  ].join("\n\n");
}

export function tierBackupLine(tier: Tier): string {
  return `${formatAroundHours(tier.runtimeHours)} backup`;
}

export function tierInverterLine(tier: Tier): string {
  return `${formatKva(tier.kva)} inverter · ≥${formatWatts(tier.continuousW)} output`;
}

export function tierBatteryLine(tier: Tier): string {
  const noun = tier.modules === 1 ? "battery" : "batteries";
  return `${tier.modules} ${noun} · ${formatKwh(tier.storageWh)}`;
}

export function tierPanelLine(tier: Tier, panelW = DEFAULT_ASSUMPTIONS.panelW): string {
  if (tier.panels <= 0) return "No solar panels";
  return `${tier.panels} × ${panelW} W panels`;
}

export function buildSummary(plan: Plan, story: PlanStory): string {
  const tier = plan.recommended;
  const lines: string[] = [
    "Power planner — illustrative estimate",
    selectionSentence(story),
    "",
  ];
  if (!tier) {
    lines.push(
      plan.exceedsCatalogue
        ? `The backup load is about ${formatWatts(plan.loadW)}. That is larger than a 10 kVA plan in this guide.`
        : "Nothing is included in backup yet.",
    );
    lines.push("", "This is a sizing guide, not an installation approval.");
    return lines.join("\n");
  }
  lines.push("Recommended setup");
  lines.push(`${formatKva(tier.kva)} inverter (at least ${formatWatts(tier.continuousW)} continuous)`);
  lines.push(`${lithiumPhrase(tier.modules)} · ${formatKwh(tier.storageWh)} storage`);
  if (plan.solarIncluded) {
    lines.push(
      `${panelHeadline(tier.panels)} · ${DEFAULT_ASSUMPTIONS.panelW} W each · ${formatWatts(tier.arrayW)} total`,
    );
  } else {
    lines.push("No solar panels");
  }
  lines.push("");
  lines.push(
    `Estimated backup: ${formatAroundHours(tier.runtimeHours).toLowerCase()} (about ${formatHoursDetail(tier.runtimeHours)} calculated, battery only).`,
  );
  lines.push(
    story.worstMonth && story.annualPeakSunHours != null
      ? `Location: ${story.locationLabel}. Peak sun hours used: ${story.peakSunHours.toFixed(2)} (${story.worstMonth}, worst month). Annual average: ${story.annualPeakSunHours.toFixed(2)}.`
      : `Location: ${story.locationLabel}. Peak sun hours used: ${formatPsh(story.peakSunHours)}.`,
  );
  lines.push("");
  lines.push("What you’re powering");
  for (const item of story.items.filter((entry) => entry.qty > 0 && entry.includeInBackup)) {
    lines.push(`- ${item.name}: ${contributionLine(item)} = ${formatWatts(item.watts * item.qty)}`);
  }
  lines.push(`Together: ${formatWatts(plan.loadW)}`);
  lines.push("");
  lines.push("This is a sizing guide, not an installation approval.");
  return lines.join("\n");
}
