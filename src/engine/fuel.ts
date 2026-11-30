/**
 * Illustrative petrol-generator comparison.
 *
 * Pump price default: ₦1,240 per litre at NNPC stations in Abuja on 26 November 2026,
 * from a Daily Post market survey. The same surveys put other stations at about ₦1,326.
 * https://dailypost.ng/2026/11/26/nnpcl-filling-stations-reduce-petrol-price-by-n60-per-litre/
 *
 * Generator use: 0.30–0.50 litres per kWh is the planning band for small petrol sets.
 * The editable assumption starts at 0.40 L/kWh, the middle of that band. The range
 * stays 0.30–0.50 unless the edited value falls outside it, in which case the range
 * widens to include the edited value. This is not a measured fuel log.
 */

export const DEFAULT_PETROL_NAIRA_PER_LITRE = 1240;
export const PETROL_PRICE_SURVEY_HIGH_NAIRA = 1326;
export const DEFAULT_LITRES_PER_KWH = 0.4;
export const LITRES_PER_KWH_LOW = 0.3;
export const LITRES_PER_KWH_HIGH = 0.5;
export const PAYBACK_NOTIONAL_NAIRA = 1_000_000;

export interface FuelComparison {
  /** AC energy the generator would supply if the backup window happened every day. */
  generatorKwhPerYear: number;
  litresPerYear: number;
  annualCost: number;
  annualCostLow: number;
  annualCostHigh: number;
  /** Solar energy that could stand in for generator kWh, capped by the backup energy. */
  avoidedKwhPerYear: number;
  avoidedCostLow: number;
  avoidedCostHigh: number;
  /** Years to recover ₦1,000,000 from the avoided fuel. Infinite when nothing is avoided. */
  yearsPerMillionLow: number;
  yearsPerMillionHigh: number;
}

export function fuelComparison(input: {
  loadW: number;
  backupHours: number;
  solarDailyWh: number;
  pricePerLitre: number;
  litresPerKwh: number;
}): FuelComparison {
  const price = Math.max(0, input.pricePerLitre);
  const litres = Math.max(0, input.litresPerKwh);
  const generatorKwhPerYear = Math.max(0, input.loadW) * Math.max(0, input.backupHours) * 365 / 1000;
  const solarKwhPerYear = Math.max(0, input.solarDailyWh) * 365 / 1000;
  const avoidedKwhPerYear = Math.min(generatorKwhPerYear, solarKwhPerYear);
  const lowRate = Math.min(LITRES_PER_KWH_LOW, litres);
  const highRate = Math.max(LITRES_PER_KWH_HIGH, litres);
  const costAt = (rate: number) => generatorKwhPerYear * rate * price;
  const avoidedAt = (rate: number) => avoidedKwhPerYear * rate * price;
  const yearsAt = (rate: number) => {
    const avoided = avoidedAt(rate);
    if (avoided <= 0) return Number.POSITIVE_INFINITY;
    return PAYBACK_NOTIONAL_NAIRA / avoided;
  };
  return {
    generatorKwhPerYear,
    litresPerYear: generatorKwhPerYear * litres,
    annualCost: costAt(litres),
    annualCostLow: costAt(lowRate),
    annualCostHigh: costAt(highRate),
    avoidedKwhPerYear,
    avoidedCostLow: avoidedAt(lowRate),
    avoidedCostHigh: avoidedAt(highRate),
    yearsPerMillionLow: yearsAt(highRate),
    yearsPerMillionHigh: yearsAt(lowRate),
  };
}
