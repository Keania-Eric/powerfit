import catalogueJson from "./appliances.json";
import { validateCatalogue, type CatalogueRecord, type SpecStatus } from "./catalogueSchema";
import { categoryName, isCategoryId, type CategoryId } from "./categories";
import placeholder from "@/assets/photos/placeholder.svg";
import { photos, type PhotoKey } from "./photos";
import type { SpecSource } from "@/engine/types";

const imageUrls: Record<string, string> = {
  "src/assets/photos/tv.png": photos.tv,
  "src/assets/photos/fan.png": photos.fan,
  "src/assets/photos/fridge.png": photos.fridge,
  "src/assets/photos/ac.png": photos.ac,
  "src/assets/photos/laptop.png": photos.laptop,
  "src/assets/photos/bulb.png": photos.bulb,
  "src/assets/photos/placeholder.svg": placeholder,
};

export interface CatalogueAppliance {
  id: string;
  name: string;
  listName: string;
  summaryName: string;
  brand?: string;
  category: CategoryId;
  modelLabel: string;
  /** Running watts read from appliances.json. */
  watts: number;
  /** Starting watts read from appliances.json. Equals running watts when no start figure was published. */
  surgeW: number;
  motor: boolean;
  fan: boolean;
  heavy: boolean;
  hoursPerDay: number;
  defaultQuantity: number;
  continuous: boolean;
  includeInBackup: boolean;
  image: PhotoKey | "placeholder";
  imagePath: string;
  imageUrl: string;
  source: Extract<SpecSource, "estimate" | "verified">;
  specStatus: Exclude<SpecStatus, "user">;
  sourceUrls: string[];
  notes: string;
}

function imageKey(path: string): PhotoKey | "placeholder" {
  if (path.endsWith("/tv.png")) return "tv";
  if (path.endsWith("/fan.png")) return "fan";
  if (path.endsWith("/fridge.png")) return "fridge";
  if (path.endsWith("/ac.png")) return "ac";
  if (path.endsWith("/laptop.png")) return "laptop";
  if (path.endsWith("/bulb.png")) return "bulb";
  return "placeholder";
}

function toAppliance(record: CatalogueRecord): CatalogueAppliance {
  const imageUrl = imageUrls[record.image];
  if (!imageUrl) throw new Error(`No imported asset for ${record.id} (${record.image})`);
  return {
    id: record.id,
    name: record.name,
    listName: record.listName,
    summaryName: record.summaryName,
    brand: record.brand,
    category: record.category,
    modelLabel: record.modelLabel,
    watts: record.runningWatts,
    surgeW: record.surgeWatts,
    motor: record.motor,
    fan: record.fan,
    heavy: record.heavy,
    hoursPerDay: record.defaultHoursPerDay,
    defaultQuantity: record.defaultQuantity,
    continuous: record.continuous,
    includeInBackup: true,
    image: imageKey(record.image),
    imagePath: record.image,
    imageUrl,
    source: record.specStatus === "verified" ? "verified" : "estimate",
    specStatus: record.specStatus === "verified" ? "verified" : "estimated",
    sourceUrls: record.sourceUrls,
    notes: record.notes,
  };
}

/** Validated catalogue. Sizing reads `watts` and `surgeW` from here, which come only from the JSON file. */
export const CATALOGUE: CatalogueAppliance[] = validateCatalogue(catalogueJson).map(toAppliance);

export const catalogueById = new Map(CATALOGUE.map((appliance) => [appliance.id, appliance]));

export function parseCategory(value: unknown): CategoryId | "all" {
  if (value === "all" || value == null) return "all";
  if (typeof value === "string" && isCategoryId(value)) return value;
  return "all";
}

export function categoryLine(category: CategoryId, modelLabel: string): string {
  return `${categoryName(category)} · ${modelLabel}`;
}

export function filterCatalogue(query: string, category: CategoryId | "all"): CatalogueAppliance[] {
  const needle = query.trim().toLowerCase();
  return CATALOGUE.filter((appliance) => {
    if (category !== "all" && appliance.category !== category) return false;
    if (!needle) return true;
    const haystack = [
      appliance.name,
      appliance.listName,
      appliance.brand,
      appliance.modelLabel,
      appliance.summaryName,
      categoryName(appliance.category),
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return haystack.includes(needle);
  });
}
