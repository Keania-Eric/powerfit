export type CategoryId =
  | "entertainment"
  | "cooling"
  | "kitchen"
  | "laundry"
  | "lighting"
  | "home-office"
  | "security"
  | "water"
  | "other";

export interface Category {
  id: CategoryId | "all";
  name: string;
}

export const CATEGORIES: Category[] = [
  { id: "all", name: "All appliances" },
  { id: "entertainment", name: "Entertainment" },
  { id: "cooling", name: "Cooling" },
  { id: "kitchen", name: "Kitchen" },
  { id: "laundry", name: "Laundry" },
  { id: "lighting", name: "Lighting" },
  { id: "home-office", name: "Home office" },
  { id: "security", name: "Security" },
  { id: "water", name: "Water systems" },
  { id: "other", name: "Other appliances" },
];

/** Chips shown before “More categories” on the tablet layout. */
export const FEATURED_CATEGORY_IDS: CategoryId[] = ["entertainment", "cooling"];

export function categoryName(id: CategoryId | "all"): string {
  return CATEGORIES.find((category) => category.id === id)?.name ?? "Other appliances";
}

export function isCategoryId(value: string): value is CategoryId {
  return CATEGORIES.some((category) => category.id === value && category.id !== "all");
}
