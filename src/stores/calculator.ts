import { computed, ref, watch } from "vue";
import { defineStore } from "pinia";
import {
  MAX_BACKUP_HOURS,
  MAX_DAYTIME_HOURS,
  MAX_QUANTITY,
  MIN_BACKUP_HOURS,
  STORAGE_KEY,
} from "@/engine/assumptions";
import { buildPlan } from "@/engine/plan";
import type { PlanStory } from "@/engine/copy";
import type { LoadGroup, LoadItem, RechargeGoal, SolarMode, SpecSource } from "@/engine/types";
import { catalogueById, type CatalogueAppliance } from "@/data/appliances";
import type { CategoryId } from "@/data/categories";
import placeholder from "@/assets/photos/placeholder.svg";
import { categoryPhoto, photos, type PhotoKey } from "@/data/photos";
import { designPeakSunHours, findState, locationLabel } from "@/data/states";
import { decodeSnapshot, sanitizeSnapshot } from "@/domain/share";
import {
  defaultSnapshot,
  type CalculatorSnapshot,
  type CustomAppliance,
  type RunChoice,
  type Selection,
} from "@/domain/state";

export interface ResolvedAppliance extends LoadItem {
  id: string;
  name: string;
  listName: string;
  summaryName: string;
  category: CategoryId;
  modelLabel: string;
  source: SpecSource;
  image: PhotoKey | "placeholder";
  imageUrl: string;
  custom: boolean;
  continuous: boolean;
}

export type EditorState = { mode: "create" } | { mode: "edit"; id: string } | null;

function readStored(): CalculatorSnapshot | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return sanitizeSnapshot(JSON.parse(raw) as unknown);
  } catch {
    return null;
  }
}

function readShared(): CalculatorSnapshot | null {
  if (typeof window === "undefined") return null;
  const code = new URLSearchParams(window.location.search).get("p");
  if (!code) return null;
  return decodeSnapshot(code);
}

function stripShareQuery(): void {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  if (!url.searchParams.has("p")) return;
  url.searchParams.delete("p");
  const next = `${url.pathname}${url.search}${url.hash}`;
  window.history.replaceState({}, "", next);
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export const useCalculatorStore = defineStore("calculator", () => {
  const shared = readShared();
  const initial = shared ?? readStored() ?? defaultSnapshot();
  if (shared) stripShareQuery();

  const selections = ref<Record<string, Selection>>({ ...initial.selections });
  const customs = ref<CustomAppliance[]>(initial.customs.map((item) => ({ ...item })));
  const runChoice = ref<RunChoice>(initial.runChoice);
  const backupHours = ref(initial.backupHours);
  const solarMode = ref<SolarMode>(initial.solarMode);
  const stateCode = ref(initial.stateCode);
  const rechargeGoal = ref<RechargeGoal>(initial.rechargeGoal);
  const daytimeEnabled = ref(initial.daytimeEnabled);
  const daytimeHours = ref(initial.daytimeHours);
  const petrolNairaPerLitre = ref(initial.petrolNairaPerLitre);
  const generatorLitresPerKwh = ref(initial.generatorLitresPerKwh);
  const editor = ref<EditorState>(null);
  const confirmReset = ref(false);

  const runMode = computed(() => (runChoice.value === "groups" ? "groups" : "together"));

  const resolved = computed<ResolvedAppliance[]>(() => {
    const rows: ResolvedAppliance[] = [];
    for (const [id, selection] of Object.entries(selections.value)) {
      const appliance = catalogueById.get(id);
      if (!appliance || selection.qty <= 0) continue;
      rows.push(fromCatalogue(appliance, selection));
    }
    for (const custom of customs.value) {
      if (custom.qty <= 0) continue;
      rows.push(fromCustom(custom));
    }
    return rows;
  });

  const unitCount = computed(() => resolved.value.reduce((total, item) => total + item.qty, 0));
  const typeCount = computed(() => resolved.value.length);

  const state = computed(() => findState(stateCode.value));

  const daytimeWh = computed(() => {
    if (!daytimeEnabled.value || solarMode.value === "skip") return 0;
    const hours = clamp(daytimeHours.value, 0, MAX_DAYTIME_HOURS);
    return resolved.value.reduce((total, item) => total + item.watts * item.qty * hours, 0);
  });

  const story = computed<PlanStory>(() => ({
    backupHours: backupHours.value,
    runMode: runMode.value,
    solarMode: solarMode.value,
    rechargeGoal: rechargeGoal.value,
    locationLabel: locationLabel(state.value),
    peakSunHours: designPeakSunHours(state.value),
    annualPeakSunHours: state.value.annualAveragePsh,
    worstMonth: state.value.worstMonth,
    items: resolved.value.map((item) => ({
      name: item.listName,
      summaryName: item.summaryName,
      qty: item.qty,
      watts: item.watts,
      source: item.source,
      includeInBackup: item.includeInBackup,
    })),
  }));

  const plan = computed(() =>
    buildPlan({
      items: resolved.value,
      runMode: runMode.value,
      backupHours: backupHours.value,
      solarMode: solarMode.value,
      rechargeGoal: rechargeGoal.value,
      daytimeWh: daytimeWh.value,
      peakSunHours: designPeakSunHours(state.value),
    }),
  );

  function snapshot(): CalculatorSnapshot {
    return {
      version: 1,
      selections: selections.value,
      customs: customs.value,
      runChoice: runChoice.value,
      backupHours: backupHours.value,
      solarMode: solarMode.value,
      stateCode: stateCode.value,
      rechargeGoal: rechargeGoal.value,
      daytimeEnabled: daytimeEnabled.value,
      daytimeHours: daytimeHours.value,
      petrolNairaPerLitre: petrolNairaPerLitre.value,
      generatorLitresPerKwh: generatorLitresPerKwh.value,
    };
  }

  function persist(): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot()));
  }

  function apply(next: CalculatorSnapshot): void {
    selections.value = { ...next.selections };
    customs.value = next.customs.map((item) => ({ ...item }));
    runChoice.value = next.runChoice;
    backupHours.value = next.backupHours;
    solarMode.value = next.solarMode;
    stateCode.value = next.stateCode;
    rechargeGoal.value = next.rechargeGoal;
    daytimeEnabled.value = next.daytimeEnabled;
    daytimeHours.value = next.daytimeHours;
    petrolNairaPerLitre.value = next.petrolNairaPerLitre;
    generatorLitresPerKwh.value = next.generatorLitresPerKwh;
  }

  function add(id: string, qty = 0): void {
    const appliance = catalogueById.get(id);
    if (!appliance) return;
    const existing = selections.value[id];
    if (existing) {
      existing.qty = Math.min(MAX_QUANTITY, existing.qty + 1);
      return;
    }
    const initial = qty > 0 ? qty : appliance.defaultQuantity;
    selections.value[id] = {
      qty: Math.min(MAX_QUANTITY, initial),
      hoursPerDay: appliance.hoursPerDay,
      continuous: appliance.continuous,
      includeInBackup: true,
      group: "a",
    };
  }

  function setQty(id: string, qty: number): void {
    const next = Math.round(qty);
    if (next <= 0) {
      remove(id);
      return;
    }
    const clamped = Math.min(MAX_QUANTITY, next);
    if (selections.value[id]) {
      selections.value[id].qty = clamped;
      return;
    }
    const custom = customs.value.find((item) => item.id === id);
    if (custom) {
      custom.qty = clamped;
      return;
    }
    add(id, clamped);
  }

  function remove(id: string): void {
    if (selections.value[id]) {
      delete selections.value[id];
      return;
    }
    customs.value = customs.value.filter((item) => item.id !== id);
  }

  function updateSelection(id: string, patch: Partial<Selection>): void {
    const row = selections.value[id];
    if (!row) return;
    Object.assign(row, patch);
    if (row.qty < 1) remove(id);
  }

  function clearOverride(id: string): void {
    const row = selections.value[id];
    if (!row) return;
    delete row.wattsOverride;
    delete row.surgeOverride;
  }

  function addCustom(input: Omit<CustomAppliance, "id" | "group"> & { group?: LoadGroup }): string {
    const id = `custom-${crypto.randomUUID()}`;
    const watts = clamp(input.watts, 1, 20000);
    customs.value.push({
      ...input,
      id,
      watts,
      surgeW: Math.max(watts, input.surgeW || watts),
      qty: clamp(input.qty || 1, 1, MAX_QUANTITY),
      hoursPerDay: clamp(input.hoursPerDay, 0, 24),
      group: input.group ?? "a",
      name: input.name.trim().slice(0, 60),
    });
    return id;
  }

  function updateCustom(id: string, patch: Partial<Omit<CustomAppliance, "id">>): void {
    const row = customs.value.find((item) => item.id === id);
    if (!row) return;
    Object.assign(row, patch);
    if (row.watts) row.surgeW = Math.max(row.watts, row.surgeW || row.watts);
    row.qty = clamp(row.qty, 1, MAX_QUANTITY);
  }

  function setBackupHours(hours: number): void {
    backupHours.value = clamp(Math.round(hours), MIN_BACKUP_HOURS, MAX_BACKUP_HOURS);
  }

  function setDaytimeHours(hours: number): void {
    daytimeHours.value = clamp(Math.round(hours), 0, MAX_DAYTIME_HOURS);
  }

  function applyPreset(kind: "home" | "shop"): void {
    const rows: [string, number][] =
      kind === "home"
        ? [
            ["hisense-50-tv", 1],
            ["standing-fan", 2],
            ["led-bulb", 4],
            ["samsung-rl33-fridge", 1],
            ["router", 1],
          ]
        : [
            ["led-tube", 2],
            ["standing-fan", 2],
            ["decoder", 1],
            ["laptop", 1],
            ["thermocool-freezer", 1],
          ];
    selections.value = {};
    customs.value = [];
    for (const [id, qty] of rows) add(id, qty);
  }

  function loadSample(): void {
    apply(defaultSnapshot());
    add("hisense-50-tv");
    add("standing-fan");
    setQty("standing-fan", 2);
    add("led-bulb");
    setQty("led-bulb", 4);
  }

  function reset(): void {
    apply(defaultSnapshot());
    editor.value = null;
    confirmReset.value = false;
  }

  watch(
    [selections, customs, runChoice, backupHours, solarMode, stateCode, rechargeGoal, daytimeEnabled, daytimeHours, petrolNairaPerLitre, generatorLitresPerKwh],
    persist,
    { deep: true, flush: "sync" },
  );

  if (shared) persist();

  return {
    selections,
    customs,
    runChoice,
    runMode,
    backupHours,
    solarMode,
    stateCode,
    state,
    rechargeGoal,
    daytimeEnabled,
    daytimeHours,
    daytimeWh,
    petrolNairaPerLitre,
    generatorLitresPerKwh,
    applyPreset,
    editor,
    confirmReset,
    resolved,
    unitCount,
    typeCount,
    story,
    plan,
    snapshot,
    add,
    setQty,
    remove,
    updateSelection,
    clearOverride,
    addCustom,
    updateCustom,
    setBackupHours,
    setDaytimeHours,
    loadSample,
    reset,
    apply,
  };
});

function fromCatalogue(appliance: CatalogueAppliance, selection: Selection): ResolvedAppliance {
  const watts = selection.wattsOverride ?? appliance.watts;
  const surgeW = Math.max(selection.surgeOverride ?? appliance.surgeW, watts);
  const edited = selection.wattsOverride != null || selection.surgeOverride != null;
  return {
    id: appliance.id,
    name: appliance.name,
    listName: appliance.listName,
    summaryName: appliance.summaryName,
    category: appliance.category,
    modelLabel: appliance.modelLabel,
    watts,
    surgeW,
    qty: selection.qty,
    hoursPerDay: selection.hoursPerDay,
    continuous: selection.continuous,
    includeInBackup: selection.includeInBackup,
    group: selection.group,
    motor: appliance.motor,
    fan: appliance.fan,
    heavy: appliance.heavy,
    source: edited ? "user" : appliance.source,
    image: appliance.image,
    imageUrl: appliance.imageUrl,
    custom: false,
  };
}

function fromCustom(custom: CustomAppliance): ResolvedAppliance {
  const watts = custom.watts;
  return {
    id: custom.id,
    name: custom.name,
    listName: custom.name,
    summaryName: custom.name,
    category: custom.category,
    modelLabel: "Your appliance",
    watts,
    surgeW: Math.max(custom.surgeW, watts),
    qty: custom.qty,
    hoursPerDay: custom.hoursPerDay,
    continuous: custom.continuous,
    includeInBackup: custom.includeInBackup,
    group: custom.group,
    motor: custom.motor,
    fan: false,
    heavy: watts >= 800,
    source: "user",
    image: categoryPhoto[custom.category],
    imageUrl: photos[categoryPhoto[custom.category]] ?? placeholder,
    custom: true,
  };
}
