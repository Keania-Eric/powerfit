import type { LoadItem, RunMode } from "./types";

function included(items: LoadItem[]): LoadItem[] {
  return items.filter((item) => item.includeInBackup && item.qty > 0 && item.watts > 0);
}

function runningW(item: LoadItem): number {
  return item.watts * item.qty;
}

/**
 * Appliances that define the simultaneous backup load.
 * Together: everything included in backup.
 * Groups: the heavier of group A and group B. A tie stays with group A.
 */
export function backupPool(items: LoadItem[], mode: RunMode): LoadItem[] {
  const rows = included(items);
  if (mode === "together" || rows.length === 0) return rows;
  const groupA = rows.filter((item) => item.group !== "b");
  const groupB = rows.filter((item) => item.group === "b");
  const sum = (group: LoadItem[]) => group.reduce((total, item) => total + runningW(item), 0);
  return sum(groupB) > sum(groupA) ? groupB : groupA;
}

export function simultaneousLoadW(items: LoadItem[], mode: RunMode): number {
  return backupPool(items, mode).reduce((total, item) => total + runningW(item), 0);
}

/** Σ watts × quantity × hours per day, for every selected appliance. */
export function dailyEnergyWh(items: LoadItem[]): number {
  return items.reduce((total, item) => {
    if (item.qty <= 0 || item.watts <= 0 || item.hoursPerDay <= 0) return total;
    return total + item.watts * item.qty * item.hoursPerDay;
  }, 0);
}

/**
 * Starting surge the inverter must cover.
 * Fans do not raise the peak (their surge is not verified for sizing).
 * The largest motor appliance is swapped from running watts to surge watts.
 */
export function peakSurgeW(items: LoadItem[], mode: RunMode): number {
  const pool = backupPool(items, mode);
  const running = pool.reduce((total, item) => total + runningW(item), 0);
  const motors = pool.filter((item) => item.motor);
  if (motors.length === 0) return running;
  const largest = motors.reduce((best, item) =>
    item.surgeW * item.qty > best.surgeW * best.qty ? item : best,
  );
  const surged = running - runningW(largest) + Math.max(largest.surgeW, largest.watts) * largest.qty;
  return Math.max(running, surged);
}
