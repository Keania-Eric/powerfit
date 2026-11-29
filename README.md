# PowerFit

A phone-first planner for inverter, battery and solar sizing in Nigerian homes and small businesses. There is no account and no backend. The plan stays in this browser and can be shared as a link.

## Setup

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually http://localhost:5173).

| Script | What it does |
| --- | --- |
| `npm run dev` | Local dev server |
| `npm run build` | Type-check and production build |
| `npm run test` | Vitest |
| `npm run type-check` | `vue-tsc --noEmit` |
| `npm run lint` | ESLint |

## Folder structure

```
src/
  engine/          Pure TypeScript sizing. No Vue imports.
  data/
    appliances.json   Catalogue: image path, watts, surge, sources
    catalogueSchema.ts  Runtime validation of that JSON
    states.ts        Nigerian states and peak-sun-hour defaults
  domain/          Versioned snapshot and share-link codec
  stores/          Pinia calculator. Persists to localStorage key powerfit:v1
  components/      Buttons, cards, results blocks
  views/           Landing, four steps, results, help
docs/catalogue-sources.md   Where every wattage came from, and the usage-hour assumptions
```

## Calculation assumptions

Constants live in `src/engine/assumptions.ts`.

- Power factor 0.8. Continuous watts = kVA × 1,000 × 0.8, so 1 / 1.5 / 2 kVA is 800 / 1,200 / 1,600 W.
- Inverter efficiency 90%. Standby 15 W. Battery draw = load ÷ 0.9 + 15.
- Lithium iron phosphate only. One module is 25.6 V × 100 Ah = 2.56 kWh, 80% usable (2.048 kWh).
- Battery count is the smallest number of modules whose runtime meets the backup goal. Runtime = usable Wh ÷ draw W. The headline “Around N hours” is the whole hours you can count on (floor). The installer card shows one decimal.
- Future-proof storage targets twice the chosen backup duration.
- Battery size follows backup hours × simultaneous load, not daily energy. Daily energy (watts × quantity × hours) is shown separately.
- Inverter surge rating is 2× continuous watts for a few seconds. Standard sizes: 1, 1.5, 2, 3, 3.5, 5, 7.5, 10 kVA.
- Minimum is the smallest size whose continuous watts cover the running load and whose surge rating covers the peak. Recommended is the next size. Future-proof is one size above that.
- Peak surge replaces only the largest motor’s running watts with its `surgeWatts`. Fans do not raise the peak: published fan start figures were not found, so the catalogue sets surge equal to the nameplate and the engine ignores fan surge.
- Fridge, freezer, automatic washer and well-pump starting watts stay at the **low end** of the published class chart. Those nameplates do not list a locked-rotor watt. The QB60 peripheral pump stays at its 370 W nameplate. See `docs/catalogue-sources.md`.
- System voltage for the charge controller follows that tier’s inverter: up to 1 kVA → 12 V, up to 3.5 kVA → 24 V, otherwise 48 V. The storage module stays 25.6 V / 100 Ah. A 12 V tier’s installer note says a real 12 V install needs a 12.8 V module.
- Solar: 450 W panels, 25% losses. Daily yield = array kWp × peak sun hours × 0.75. Full recharge sizes panels to refill that tier’s usable storage in one day; partial recharge uses half. Daytime hours, if turned on, are added on top. Skipped solar means zero panels.
- Charge-controller amps = array watts ÷ system voltage, rounded up to 20, 30, 40, 60, 80, 100 or 120 A.
- The design’s worked example is a Vitest case with a 280 W load: 2,048 ÷ (280 / 0.9 + 15) = 6.3 h, 0.9 kWp × 4 × 0.75 = 2.7 kWh/day, and 900 W at 24 V rounds up to 40 A. The live catalogue uses sourced wattages, so the same three appliances (120 W TV, two 60 W fans, four 9 W bulbs) total 276 W and still land on 1.5 kVA, one battery, two panels and a 40 A controller.

Peak sun hours for a chosen state come from `src/data/sun-hours.json`. Each capital was geocoded with OpenStreetMap Nominatim, then queried on the NASA POWER climatology API (`ALLSKY_SFC_SW_DWN`, January 2001–December 2025, retrieved 2026-11-29). The planner sizes with the **worst month** so a rainy-season month is not undersized. The annual average is shown beside it and is not used for panel count. The constant of 4 peak sun hours remains only for a calculation that has no location, including the design formula test (0.9 kWp × 4 × 0.75 = 2.7 kWh/day).

Rivers (Port Harcourt, 4.7677° N, 7.0189° E) uses **3.20 kWh/m²/day** (July). The annual average there is **4.12 kWh/m²/day**.

## Catalogue

`src/data/appliances.json` holds each appliance’s image path, running watts, surge watts, default hours, and one or more `https` source URLs. `verified` is used only when that named model’s sheet states the number. Edited watts in the app are labelled Your value. See `docs/catalogue-sources.md`.

## Persistence

The calculator writes `powerfit:v1` to localStorage. Going back and forward does not clear the list. “Start a new calculation” asks first. A share link is `/results?p=…` with the snapshot in base64url. Opening it replaces the saved plan, then the query is removed so later edits are what get saved.
