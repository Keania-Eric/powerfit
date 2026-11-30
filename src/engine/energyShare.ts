export interface ShareRow {
  name: string;
  kwhPerDay: number;
  share: number;
}

export function energyShares(
  items: { name: string; watts: number; qty: number; hoursPerDay: number }[],
): { totalKwh: number; rows: ShareRow[] } {
  const rows = items
    .filter((item) => item.qty > 0 && item.watts > 0)
    .map((item) => ({
      name: item.name,
      kwhPerDay: (item.watts * item.qty * Math.max(0, item.hoursPerDay)) / 1000,
      share: 0,
    }));
  const totalKwh = rows.reduce((sum, row) => sum + row.kwhPerDay, 0);
  for (const row of rows) {
    row.share = totalKwh > 0 ? row.kwhPerDay / totalKwh : 0;
  }
  return { totalKwh, rows };
}
