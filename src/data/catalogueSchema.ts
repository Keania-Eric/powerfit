import { isCategoryId, type CategoryId } from "./categories";

export type SpecStatus = "estimated" | "verified" | "user";

export interface CatalogueRecord {
  id: string;
  name: string;
  listName: string;
  summaryName: string;
  brand?: string;
  category: CategoryId;
  modelLabel: string;
  image: string;
  runningWatts: number;
  surgeWatts: number;
  defaultHoursPerDay: number;
  defaultQuantity: number;
  specStatus: SpecStatus;
  motor: boolean;
  fan: boolean;
  heavy: boolean;
  continuous: boolean;
  sourceUrls: string[];
  notes: string;
}

const REQUIRED = [
  "id",
  "name",
  "listName",
  "summaryName",
  "category",
  "modelLabel",
  "image",
  "runningWatts",
  "surgeWatts",
  "defaultHoursPerDay",
  "defaultQuantity",
  "specStatus",
  "motor",
  "fan",
  "heavy",
  "continuous",
  "sourceUrls",
  "notes",
] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function fail(id: string, message: string): never {
  throw new Error(`Appliance ${id || "(missing id)"}: ${message}`);
}

export function validateCatalogue(value: unknown): CatalogueRecord[] {
  if (!Array.isArray(value)) throw new Error("Appliance catalogue must be a JSON array.");
  if (value.length < 30) throw new Error(`Catalogue has ${value.length} rows; expected at least 30.`);

  const ids = new Set<string>();
  return value.map((entry) => {
    if (!isRecord(entry)) throw new Error("Catalogue row is not an object.");
    const id = typeof entry.id === "string" ? entry.id : "";
    for (const key of REQUIRED) {
      if (!(key in entry)) fail(id, `missing ${key}`);
    }
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) fail(id, "id must be kebab-case");
    if (ids.has(id)) fail(id, "duplicate id");
    ids.add(id);

    const text = (key: string, max: number) => {
      const field = entry[key];
      if (typeof field !== "string" || field.trim().length === 0) fail(id, `${key} must be a non-empty string`);
      if (field.length > max) fail(id, `${key} is longer than ${max} characters`);
      return field;
    };

    text("name", 80);
    text("listName", 80);
    text("summaryName", 40);
    text("modelLabel", 40);
    text("notes", 500);
    if (entry.brand != null && (typeof entry.brand !== "string" || entry.brand.length > 40)) {
      fail(id, "brand must be a short string when present");
    }
    if (typeof entry.category !== "string" || !isCategoryId(entry.category)) {
      fail(id, "category is not one of the nine catalogue categories");
    }

    const image = text("image", 120);
    if (!image.startsWith("src/assets/photos/")) fail(id, "image must point at src/assets/photos");

    const watts = (key: "runningWatts" | "surgeWatts", max: number) => {
      const field = entry[key];
      if (typeof field !== "number" || !Number.isFinite(field) || field < 1 || field > max) {
        fail(id, `${key} must be a number from 1 to ${max}`);
      }
      return field;
    };
    const runningWatts = watts("runningWatts", 5000);
    const surgeWatts = watts("surgeWatts", 20000);
    if (surgeWatts < runningWatts) fail(id, "surgeWatts cannot be below runningWatts");

    const hours = entry.defaultHoursPerDay;
    if (typeof hours !== "number" || hours < 0 || hours > 24) fail(id, "defaultHoursPerDay must be 0–24");
    const quantity = entry.defaultQuantity;
    if (typeof quantity !== "number" || !Number.isInteger(quantity) || quantity < 1 || quantity > 30) {
      fail(id, "defaultQuantity must be an integer from 1 to 30");
    }

    if (entry.specStatus !== "estimated" && entry.specStatus !== "verified" && entry.specStatus !== "user") {
      fail(id, "specStatus must be estimated, verified or user");
    }
    if (entry.specStatus === "user") fail(id, "catalogue rows cannot be labelled user");

    for (const flag of ["motor", "fan", "heavy", "continuous"] as const) {
      if (typeof entry[flag] !== "boolean") fail(id, `${flag} must be boolean`);
    }
    if (entry.fan === true && entry.motor === true) fail(id, "a row cannot be both a fan and a sized motor");

    if (!Array.isArray(entry.sourceUrls) || entry.sourceUrls.length === 0) {
      fail(id, "sourceUrls needs at least one URL");
    }
    for (const url of entry.sourceUrls) {
      if (typeof url !== "string" || !url.startsWith("https://")) fail(id, "every source URL must start with https://");
    }

    return entry as unknown as CatalogueRecord;
  });
}
