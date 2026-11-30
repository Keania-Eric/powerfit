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
- Lithium iron phosphate only. Usable energy is 80% of the nameplate. The catalogue of single packs sold in Nigeria is `src/data/batteries.json` (Felicity 2.56 kWh / 24 V, Deye 5.12 kWh / 48 V, Felicity 10.24 kWh / 48 V, Aurora 10.5 kWh / 48 V, Felicity 15 kWh / 48 V, plus a Dyness 10.24 kWh listing that is the same size as the Felicity 10.24 and is not offered as a second choice). 7.5 kWh and 16 kWh were not added. Each row has a seller URL.
- The plan picks the smallest single pack whose usable energy covers the backup. Several identical packs are used only when the need is larger than the 15 kWh pack. The label is like `1 × 2.56 kWh`.
- The 6-hour, 280 W design case still fits one 2.56 kWh battery (2,048 Wh usable, 6.3 h). A 12-hour goal on that same load used to be two 2.56 kWh batteries at 24 V. It is now one 5.12 kWh battery at 48 V. Storage is still 5,120 Wh, so the runtime stays about 12.6 h and the panel count at 4 peak sun hours stays 4. The charge controller follows the battery voltage, so that future-proof tier is 48 V and still rounds to 40 A.
- Runtime = usable Wh ÷ draw W. The headline “Around N hours” is the whole hours you can count on (floor). The installer card shows one decimal.
- Future-proof storage targets twice the chosen backup duration, still as one larger pack when one exists.
- Battery size follows backup hours × simultaneous load, not daily energy. Daily energy (watts × quantity × hours) is shown separately.
- Inverter surge rating is 2× continuous watts for a few seconds. Standard sizes: 1, 1.5, 2, 3, 3.5, 5, 7.5, 10 kVA.
- Minimum is the smallest size whose continuous watts cover the running load and whose surge rating covers the peak. Recommended is the next size. Future-proof is one size above that.
- Peak surge replaces only the largest motor’s running watts with its `surgeWatts`. Fans do not raise the peak: published fan start figures were not found, so the catalogue sets surge equal to the nameplate and the engine ignores fan surge.
- Fridge, freezer, automatic washer and well-pump starting watts stay at the **low end** of the published class chart. Those nameplates do not list a locked-rotor watt. The QB60 peripheral pump stays at its 370 W nameplate. See `docs/catalogue-sources.md`.
- System voltage for the charge controller is the chosen battery’s voltage, 24 V or 48 V. The inverter size still prefers 12 V up to 1 kVA, 24 V up to 3.5 kVA, and 48 V above that, but only as a tie-break between packs of the same energy. There is no 12 V pack in the catalogue, so a 1 kVA tier uses the 24 V 2.56 kWh pack when that pack is large enough.
- Solar: 450 W panels, 25% losses. Daily yield = array kWp × peak sun hours × 0.75. Full recharge sizes panels to refill that tier’s usable storage in one day; partial recharge uses half. Daytime hours, if turned on, are added on top. Skipped solar means zero panels.
- Charge-controller amps = array watts ÷ system voltage, rounded up to 20, 30, 40, 60, 80, 100 or 120 A.
- The design’s worked example is a Vitest case with a 280 W load: 2,048 ÷ (280 / 0.9 + 15) = 6.3 h, 0.9 kWp × 4 × 0.75 = 2.7 kWh/day, and 900 W at 24 V rounds up to 40 A. The live catalogue uses sourced wattages, so the same three appliances (120 W TV, two 60 W fans, four 9 W bulbs) total 276 W and still land on 1.5 kVA, one 2.56 kWh battery, two panels and a 40 A controller.
- Generator fuel on the results page is an illustration, not a tariff. The editable petrol price starts at ₦1,240 per litre (NNPC Abuja, 26 November 2026). Consumption starts at 0.40 L/kWh inside a 0.30–0.50 L/kWh band. The page shows a cost range and years per ₦1,000,000 of equipment. It does not state a system price or a percent saved.

## Type

Body and numbers use Plus Jakarta Sans (SIL Open Font License, via fontsource). Display headings use Sora (same licence). Both are the families the Juwon Electric calculator loads. The calculator itself sets Plus Jakarta Sans on its figures, with tabular numbers. Sora is that site’s display face. Manrope and JetBrains Mono are loaded on that page and are not applied to the calculator, so they are not used here.

Peak sun hours for a chosen state come from `src/data/sun-hours.json`. Each capital was geocoded with OpenStreetMap Nominatim, then queried on the NASA POWER climatology API (`ALLSKY_SFC_SW_DWN`, January 2001–December 2025, retrieved 2026-11-29). The planner sizes with the **worst month** so a rainy-season month is not undersized. The annual average is shown beside it and is not used for panel count. The constant of 4 peak sun hours remains only for a calculation that has no location, including the design formula test (0.9 kWp × 4 × 0.75 = 2.7 kWh/day).

Rivers (Port Harcourt, 4.7677° N, 7.0189° E) uses **3.20 kWh/m²/day** (July). The annual average there is **4.12 kWh/m²/day**.

## Catalogue

`src/data/appliances.json` holds each appliance’s image path, running watts, surge watts, default hours, and one or more `https` source URLs. `verified` is used only when that named model’s sheet states the number. Edited watts in the app are labelled Your value. See `docs/catalogue-sources.md`.

## Persistence

The calculator writes `powerfit:v1` to localStorage. Going back and forward does not clear the list. “Start a new calculation” asks first. A share link is `/results?p=…` with the snapshot in base64url. Opening it replaces the saved plan, then the query is removed so later edits are what get saved.
