import type { SpecSource } from "./types";

export function trimNumber(value: number, digits = 2): string {
  const factor = 10 ** digits;
  const rounded = Math.round(value * factor) / factor;
  return rounded.toFixed(digits).replace(/0+$/, "").replace(/\.$/, "");
}

export function formatWatts(watts: number): string {
  return `${Math.round(watts).toLocaleString("en-US")} W`;
}

export function formatKwh(wh: number): string {
  return `${trimNumber(wh / 1000, 2)} kWh`;
}

export function formatKwp(kwp: number): string {
  return `${trimNumber(kwp, 2)} kWp`;
}

export function formatKva(kva: number): string {
  return `${trimNumber(kva, 1)} kVA`;
}

export function formatPsh(hours: number): string {
  return trimNumber(hours, 1);
}

/** Whole hours the battery can be counted on. 6.3 hours of runtime → "Around 6 hours". */
export function formatAroundHours(hours: number): string {
  if (!Number.isFinite(hours)) return "—";
  const whole = Math.floor(hours + 1e-9);
  if (whole < 1) return "Under 1 hour";
  if (whole === 1) return "Around 1 hour";
  return `Around ${whole} hours`;
}

/** One decimal place for the installer card. 6.280… → "6.3 hours". */
export function formatHoursDetail(hours: number): string {
  if (!Number.isFinite(hours)) return "—";
  const rounded = Math.round(hours * 10) / 10;
  const text = trimNumber(rounded, 1);
  return `${text} ${rounded === 1 ? "hour" : "hours"}`;
}

export function formatHourCount(hours: number): string {
  const text = trimNumber(hours, 1);
  return `${text} ${Number(text) === 1 ? "hour" : "hours"}`;
}

export function backupWindowLabel(hours: number): string {
  return `${trimNumber(hours, 1)}-hour`;
}

export function pluralize(count: number, singular: string): string {
  if (count === 1) return singular;
  if (/(s|x|z|ch|sh)$/i.test(singular)) return `${singular}es`;
  return `${singular}s`;
}

export function joinList(parts: string[]): string {
  if (parts.length === 0) return "";
  if (parts.length === 1) return parts[0]!;
  if (parts.length === 2) return `${parts[0]} and ${parts[1]}`;
  return `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;
}

export function specLine(source: SpecSource, watts: number, variant: "short" | "long" = "short"): string {
  const wattsLabel = formatWatts(watts);
  if (source === "user") return `Your value · ${wattsLabel}`;
  if (source === "verified") return `Verified ${wattsLabel}`;
  return variant === "short" ? `Est. ${wattsLabel}` : `Estimated ${wattsLabel}`;
}

export function sourceWord(source: SpecSource): string {
  if (source === "user") return "your value";
  if (source === "verified") return "verified";
  return "estimated";
}

export function batteryCountLabel(units: number, unitWh: number): string {
  return `${units} × ${trimNumber(unitWh / 1000, 2)} kWh`;
}

export function lithiumPhrase(modules: number): string {
  return modules === 1 ? "1 lithium battery" : `${modules} lithium batteries`;
}

export function panelHeadline(count: number): string {
  if (count <= 0) return "No solar panels";
  return count === 1 ? "1 solar panel" : `${count} solar panels`;
}
