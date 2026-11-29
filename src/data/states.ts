import sunHoursJson from "./sun-hours.json";

export interface NigerianState {
  code: string;
  name: string;
  capital: string;
  latitude: number;
  longitude: number;
  /** NASA POWER annual mean of ALLSKY_SFC_SW_DWN, kWh/m²/day. Shown for context. */
  annualAveragePsh: number;
  worstMonth: string;
  /** Lowest month in that climatology. This is the value the planner sizes with. */
  worstMonthPsh: number;
  sourceUrl: string;
  coordinateSourceUrl: string;
  retrievedOn: string;
}

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

const CODES = [
  "AB", "AD", "AK", "AN", "BA", "BY", "BE", "BO", "CR", "DE", "EB", "ED", "EK", "EN",
  "FC", "GO", "IM", "JI", "KD", "KN", "KT", "KE", "KO", "KW", "LA", "NA", "NI", "OG",
  "ON", "OS", "OY", "PL", "RI", "SO", "TA", "YO", "ZA",
] as const;

function fail(code: string, message: string): never {
  throw new Error(`Sun hours ${code || "(missing code)"}: ${message}`);
}

export function validateSunHours(value: unknown): NigerianState[] {
  if (!value || typeof value !== "object") throw new Error("Sun-hours file must be an object.");
  const root = value as { states?: unknown; designValue?: unknown };
  if (root.designValue !== "worstMonthPsh") {
    throw new Error("Sun-hours designValue must be worstMonthPsh.");
  }
  if (!Array.isArray(root.states)) throw new Error("Sun-hours states must be an array.");
  if (root.states.length !== 37) throw new Error(`Expected 37 states, found ${root.states.length}.`);

  const seen = new Set<string>();
  const states = root.states.map((entry) => {
    if (!entry || typeof entry !== "object") throw new Error("Sun-hours row is not an object.");
    const row = entry as Record<string, unknown>;
    const code = typeof row.code === "string" ? row.code : "";
    for (const key of [
      "code",
      "name",
      "capital",
      "latitude",
      "longitude",
      "annualAveragePsh",
      "worstMonth",
      "worstMonthPsh",
      "sourceUrl",
      "coordinateSourceUrl",
      "retrievedOn",
    ]) {
      if (!(key in row)) fail(code, `missing ${key}`);
    }
    if (!CODES.includes(code as (typeof CODES)[number])) fail(code, "unknown state code");
    if (seen.has(code)) fail(code, "duplicate code");
    seen.add(code);
    const text = (key: string) => {
      const field = row[key];
      if (typeof field !== "string" || field.trim() === "") fail(code, `${key} must be text`);
      return field;
    };
    text("name");
    text("capital");
    if (!MONTHS.includes(text("worstMonth") as (typeof MONTHS)[number])) fail(code, "worstMonth is not a month name");
    const latitude = row.latitude;
    const longitude = row.longitude;
    if (typeof latitude !== "number" || latitude < 4 || latitude > 14) fail(code, "latitude is outside Nigeria");
    if (typeof longitude !== "number" || longitude < 2 || longitude > 15) fail(code, "longitude is outside Nigeria");
    const annual = row.annualAveragePsh;
    const worst = row.worstMonthPsh;
    if (typeof annual !== "number" || annual < 3 || annual > 7) fail(code, "annualAveragePsh is outside 3–7");
    if (typeof worst !== "number" || worst < 3 || worst > 7) fail(code, "worstMonthPsh is outside 3–7");
    if (worst > annual) fail(code, "worst month is higher than the annual average");
    const sourceUrl = text("sourceUrl");
    const coordinateSourceUrl = text("coordinateSourceUrl");
    if (!sourceUrl.startsWith("https://power.larc.nasa.gov/")) fail(code, "irradiance source must be NASA POWER");
    if (!coordinateSourceUrl.startsWith("https://nominatim.openstreetmap.org/")) {
      fail(code, "coordinate source must be Nominatim");
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(text("retrievedOn"))) fail(code, "retrievedOn must be YYYY-MM-DD");
    return row as unknown as NigerianState;
  });

  for (const code of CODES) {
    if (!seen.has(code)) fail(code, "missing from the file");
  }
  return states;
}

export const SUN_HOURS = validateSunHours(sunHoursJson);
export const NIGERIAN_STATES: NigerianState[] = SUN_HOURS;
export const DEFAULT_STATE_CODE = "RI";

const byCode = new Map(NIGERIAN_STATES.map((state) => [state.code, state]));

export function findState(code: string): NigerianState {
  return byCode.get(code) ?? byCode.get(DEFAULT_STATE_CODE)!;
}

/** Peak sun hours the array is sized with: the worst month, not the annual mean. */
export function designPeakSunHours(state: NigerianState): number {
  return state.worstMonthPsh;
}

export function locationLabel(state: NigerianState): string {
  return `${state.name} (${state.capital})`;
}
