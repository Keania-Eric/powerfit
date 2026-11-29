/**
 * Regional peak-sun-hour planning defaults for Nigeria.
 * These are rounded assumptions for a first estimate, not a PVGIS or site survey.
 * The product default is 4 hours. Rivers (Port Harcourt) uses that default exactly,
 * which is what the Figma sample assumes when location is unset.
 */
export interface NigerianState {
  code: string;
  name: string;
  peakSunHours: number;
  city?: string;
}

export const NIGERIAN_STATES: NigerianState[] = [
  { code: "AB", name: "Abia", peakSunHours: 4 },
  { code: "AD", name: "Adamawa", peakSunHours: 5.5 },
  { code: "AK", name: "Akwa Ibom", peakSunHours: 4 },
  { code: "AN", name: "Anambra", peakSunHours: 4 },
  { code: "BA", name: "Bauchi", peakSunHours: 5.5 },
  { code: "BY", name: "Bayelsa", peakSunHours: 4 },
  { code: "BE", name: "Benue", peakSunHours: 5 },
  { code: "BO", name: "Borno", peakSunHours: 5.5 },
  { code: "CR", name: "Cross River", peakSunHours: 4 },
  { code: "DE", name: "Delta", peakSunHours: 4 },
  { code: "EB", name: "Ebonyi", peakSunHours: 4 },
  { code: "ED", name: "Edo", peakSunHours: 4 },
  { code: "EK", name: "Ekiti", peakSunHours: 4.2 },
  { code: "EN", name: "Enugu", peakSunHours: 4 },
  { code: "FC", name: "FCT Abuja", peakSunHours: 5 },
  { code: "GO", name: "Gombe", peakSunHours: 5.5 },
  { code: "IM", name: "Imo", peakSunHours: 4 },
  { code: "JI", name: "Jigawa", peakSunHours: 5.5 },
  { code: "KD", name: "Kaduna", peakSunHours: 5.5 },
  { code: "KN", name: "Kano", peakSunHours: 5.5 },
  { code: "KT", name: "Katsina", peakSunHours: 5.5 },
  { code: "KE", name: "Kebbi", peakSunHours: 5.5 },
  { code: "KO", name: "Kogi", peakSunHours: 5 },
  { code: "KW", name: "Kwara", peakSunHours: 5 },
  { code: "LA", name: "Lagos", peakSunHours: 4.2 },
  { code: "NA", name: "Nasarawa", peakSunHours: 5 },
  { code: "NI", name: "Niger", peakSunHours: 5 },
  { code: "OG", name: "Ogun", peakSunHours: 4.2 },
  { code: "ON", name: "Ondo", peakSunHours: 4.2 },
  { code: "OS", name: "Osun", peakSunHours: 4.2 },
  { code: "OY", name: "Oyo", peakSunHours: 4.2 },
  { code: "PL", name: "Plateau", peakSunHours: 5 },
  { code: "RI", name: "Rivers", peakSunHours: 4, city: "Port Harcourt" },
  { code: "SO", name: "Sokoto", peakSunHours: 5.5 },
  { code: "TA", name: "Taraba", peakSunHours: 5.5 },
  { code: "YO", name: "Yobe", peakSunHours: 5.5 },
  { code: "ZA", name: "Zamfara", peakSunHours: 5.5 },
];

export const DEFAULT_STATE_CODE = "RI";

export function findState(code: string): NigerianState {
  return NIGERIAN_STATES.find((state) => state.code === code) ?? NIGERIAN_STATES.find((state) => state.code === DEFAULT_STATE_CODE)!;
}

export function locationLabel(state: NigerianState): string {
  return state.city ? `${state.name} (${state.city})` : state.name;
}
