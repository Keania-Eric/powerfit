import {
  MAX_BACKUP_HOURS,
  MAX_DAYTIME_HOURS,
  MAX_QUANTITY,
  MIN_BACKUP_HOURS,
} from "@/engine/assumptions";
import type { LoadGroup, RechargeGoal, SolarMode } from "@/engine/types";
import { catalogueById } from "@/data/appliances";
import { isCategoryId } from "@/data/categories";
import { findState } from "@/data/states";
import {
  defaultSnapshot,
  type CalculatorSnapshot,
  type CustomAppliance,
  type RunChoice,
  type Selection,
} from "./state";

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/g, "");
}

function base64UrlToBytes(value: string): Uint8Array {
  const normalized = value.replaceAll("-", "+").replaceAll("_", "/");
  const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return bytes;
}

export function encodeSnapshot(snapshot: CalculatorSnapshot): string {
  const json = JSON.stringify(snapshot);
  return bytesToBase64Url(new TextEncoder().encode(json));
}

export function decodeSnapshot(code: string): CalculatorSnapshot | null {
  try {
    const json = new TextDecoder().decode(base64UrlToBytes(code));
    return sanitizeSnapshot(JSON.parse(json) as unknown);
  } catch {
    return null;
  }
}

export function shareUrl(snapshot: CalculatorSnapshot, origin: string): string {
  const base = origin.replace(/\/$/, "");
  return `${base}/results?p=${encodeSnapshot(snapshot)}`;
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

function asGroup(value: unknown): LoadGroup {
  return value === "b" ? "b" : "a";
}

function asRunChoice(value: unknown): RunChoice {
  if (value === "groups" || value === "unsure" || value === "together") return value;
  return "together";
}

function asSolar(value: unknown): SolarMode {
  if (value === "skip" || value === "recommend" || value === "include") return value;
  return "include";
}

function asGoal(value: unknown): RechargeGoal {
  return value === "partial" ? "partial" : "full";
}

function sanitizeSelection(value: unknown): Selection | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Partial<Selection>;
  const qty = clamp(Number(row.qty), 1, MAX_QUANTITY);
  if (!Number.isFinite(Number(row.qty)) || Number(row.qty) <= 0) return null;
  const selection: Selection = {
    qty,
    hoursPerDay: clamp(Number(row.hoursPerDay), 0, 24),
    continuous: Boolean(row.continuous),
    includeInBackup: row.includeInBackup !== false,
    group: asGroup(row.group),
  };
  if (row.wattsOverride != null && Number(row.wattsOverride) > 0) {
    selection.wattsOverride = clamp(Number(row.wattsOverride), 1, 20000);
  }
  if (row.surgeOverride != null && Number(row.surgeOverride) > 0) {
    selection.surgeOverride = clamp(Number(row.surgeOverride), 1, 60000);
  }
  return selection;
}

function sanitizeCustom(value: unknown): CustomAppliance | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Partial<CustomAppliance>;
  if (typeof row.id !== "string" || typeof row.name !== "string" || !row.name.trim()) return null;
  if (!row.category || !isCategoryId(row.category)) return null;
  const watts = clamp(Number(row.watts), 1, 20000);
  return {
    id: row.id.slice(0, 80),
    name: row.name.trim().slice(0, 60),
    category: row.category,
    watts,
    surgeW: clamp(Number(row.surgeW) || watts, watts, 60000),
    motor: Boolean(row.motor),
    qty: clamp(Number(row.qty) || 1, 1, MAX_QUANTITY),
    hoursPerDay: clamp(Number(row.hoursPerDay), 0, 24),
    continuous: Boolean(row.continuous),
    includeInBackup: row.includeInBackup !== false,
    group: asGroup(row.group),
  };
}

export function sanitizeSnapshot(value: unknown): CalculatorSnapshot | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Partial<CalculatorSnapshot>;
  if (row.version !== 1) return null;
  const selections: Record<string, Selection> = {};
  if (row.selections && typeof row.selections === "object") {
    for (const [id, selection] of Object.entries(row.selections)) {
      if (!catalogueById.has(id)) continue;
      const clean = sanitizeSelection(selection);
      if (clean) selections[id] = clean;
    }
  }
  const customs = Array.isArray(row.customs)
    ? row.customs.map(sanitizeCustom).filter((item): item is CustomAppliance => item !== null)
    : [];
  const state = findState(typeof row.stateCode === "string" ? row.stateCode : "RI");
  return {
    ...defaultSnapshot(),
    selections,
    customs,
    runChoice: asRunChoice(row.runChoice),
    backupHours: clamp(Number(row.backupHours) || 6, MIN_BACKUP_HOURS, MAX_BACKUP_HOURS),
    solarMode: asSolar(row.solarMode),
    stateCode: state.code,
    rechargeGoal: asGoal(row.rechargeGoal),
    daytimeEnabled: Boolean(row.daytimeEnabled),
    daytimeHours: clamp(Number(row.daytimeHours) || 0, 0, MAX_DAYTIME_HOURS),
    petrolNairaPerLitre: clamp(Number(row.petrolNairaPerLitre) || 1240, 1, 5000),
    generatorLitresPerKwh: clamp(Number(row.generatorLitresPerKwh) || 0.4, 0.05, 2),
  };
}
