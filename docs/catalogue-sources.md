# Appliance catalogue sources

`src/data/appliances.json` is the only wattage catalogue. The calculator loads it through `src/data/appliances.ts`. Nothing in the sizing engine hard-codes an appliance wattage.

`specStatus` is `verified` only when `runningWatts` (and `surgeWatts`, when it differs) is that named model’s published figure. Everything else is `estimated`. There is no `user` row in the file; that label is reserved for a value someone types in the app.

Where a page gives a range, the JSON uses a number that appears in that range and the notes say which end. A starting watt is stored only when a source publishes one. If no starting watt is published, `surgeWatts` equals `runningWatts` rather than a guessed multiple.

## Usage hours

`defaultHoursPerDay` is a planning assumption for a backup day, not a metered duty cycle. It is not taken from the wattage sources.

| Kind | Hours | Why |
| --- | --- | --- |
| Fridge, freezer, router, CCTV recorder | 24 | They need to be available all day. A compressor still cycles, so daily energy is an upper bound. |
| Ceiling fan | 10 | Long daytime and evening use in a hot room. |
| Standing fan | 8 | Evening and night use. |
| Lights | 6 | Evening household lighting. |
| TV, decoder | 5 | An evening of viewing. |
| Laptop | 6 | A workday. |
| Air conditioner | 4 | A hot afternoon, not all night. |
| Soundbar | 3 | Used with the TV for part of the evening. |
| Phone charger | 3 | A top-up, not all day. |
| Washer, pumps | 1 | A wash or a tank fill. |
| Iron, blender | 0.5 | A short task. |
| Microwave, kettle, hair dryer | 0.25 | A few minutes. |

`defaultQuantity` is 1. The sample plan’s “2 fans” and “4 bulbs” are choices on the appliances step, not catalogue defaults.

## Motor flag

`motor` is true for compressors and motors (fridge, freezer, air conditioner, washer, blender, pump). The engine then replaces that appliance’s running watts with `surgeWatts` for the single largest motor. `fan` is true for fans whose starting watts were not published; their surge is not allowed to raise the inverter. `heavy` marks loads that should not be described as “room for a small addition” (air conditioners, iron, kettle, microwave, hair dryer, 800 W blender, 1 HP pump).

## Surge decision

For the fridge, freezers, automatic washer and well pumps, the nameplate does not publish a locked-rotor watt. Those rows keep the **low end** of the published class range on the [Easy Solar appliance chart](https://easysolarcalc.com/guides/appliance-wattage-chart):

| Appliance | Running | Starting used |
| --- | --- | --- |
| Samsung RL33 fridge | 100 W (manual) | 800 W (chart low end of 800–1,200 W) |
| Thermocool and Scanfrost freezers | nameplate | 500 W (chart low end of 500–1,000 W) |
| Scanfrost automatic washer | 340 W nameplate | 1,000 W (chart low end of 1,000–2,300 W) |
| ½ hp well pump | 750 W | 1,500 W (chart low end) |
| 1 hp well pump | 1,000 W | 2,000 W (chart low end) |

The QB60 0.5 hp peripheral pump stays at its 370 W nameplate for both running and surge, because that listing has no starting figure and it is not the well-pump row. This low-end choice is deliberate: it does not invent a higher start, and it does not pretend a class chart is a lab measurement of that model.

## Entries

| id | running / surge (W) | Status | Source |
| --- | --- | --- | --- |
| hisense-50-tv | 120 / 120 | verified | [Hisense 50H6510G spec sheet](https://assets.hisense-usa.com/assets/ProductDownloads/256/c08586a1fd/50H6510G-Spec-Release_V08102020.pdf) — Power Consumption 120 W |
| hisense-50a7520f | 90 / 140 | verified | [Hisense 50A7520F technical details](https://qrcode.hisense.com/appliance/0000000000200013970000000000000000000?lang=en) — 90 W working, 140 W maximum |
| binatone-fan-16 | 55 / 55 | estimated | [Binatone VS-1657 on Jumia](https://www.jumia.com.ng/binatone-16-inch-standing-fan-vs-1657-black..-100370749.html) — “Power: 55 Watts, 230V-50Hz”. No starting watt published |
| standing-fan | 60 / 60 | estimated | [Binatone ES-1800 on Jumia](https://www.jumia.com.ng/binatone-18-inches-stand-fan-elite-series-es-1800-metal-420272482.html) — “Power 60W”. No starting watt published |
| ceiling-fan | 62 / 62 | verified | [Panasonic F-56XZ2 spec](https://www.panasonic.com/mea/en/consumer/air-solutions/fans/ceiling-fan/standard-series.specs.html) — 62 W high, 220 V 50 Hz. No starting watt published |
| samsung-rl33-fridge | 100 / 800 | estimated | Running: [Samsung RL33 manual](https://www.instructionsmanuals.com/sites/default/files/2019-05/Samsung-RL33EBMS-en.pdf) total input power 100 W. Starting: low end of 800–1,200 W on the [Easy Solar appliance chart](https://easysolarcalc.com/guides/appliance-wattage-chart). The 800 W figure is a class allowance, not an RL33 locked-rotor test. Defrost is listed separately at 300 W and is not added |
| thermocool-freezer | 115 / 500 | estimated | Running: [Haier Thermocool HTF-200HAS](https://www.albertinang.com/product/1265) rated input 115 W. Starting: low end of 500–1,000 W on the same Easy Solar freezer row |
| scanfrost-freezer | 120 / 500 | estimated | Running: [Scanfrost SFL100ECO](https://tradezone.com.ng/scanfrost-100l-chest-freezer-sfl100eco-621) 120 W. Starting: same freezer chart, low end 500 W |
| hisense-1hp-ac | 810 / 1450 | estimated | [Hisense AS-09 / AS-12 service manual](https://manualzz.com/doc/6309064/hisense-ur4svnvg1-as-09--as-12-split-system-air-condition...) — AS-09 rated cooling input 810 W, published range up to 1,450 W. Hosted copy of the manual, not a hisense.com PDF |
| hisense-1-5hp-ac | 997 / 1550 | estimated | Same service manual — AS-12 rated cooling input 997 W, range up to 1,550 W |
| hisense-2hp-ac | 1780 / 2500 | estimated | [Hisense AS18DK listing](https://dispasal.com/product/hisense-split-ac-2hp-inverter/) — cooling input 1,780 W, maximum input 2,500 W. The same pair is repeated by Koolbuy and Electromart. This is a split, not a standing unit |
| laptop | 65 / 65 | estimated | [Lenovo external power supplies datasheet](https://download.lenovo.com/pccbbs/thinkcentre_pdf/external_power_supplies_datasheet_dt_ws_2020_jan.pdf) — adapters such as A17-065N2A and ADP-65FD B, output power 65.0 W. That is the charger ceiling, not a measured motherboard draw |
| led-bulb | 9 / 9 | estimated | [ENERGY STAR, The Light Bulb Revolution (2017)](https://www.energystar.gov/sites/default/files/asset/document/LBR_2017-LED-Takeover.pdf) — average certified 60 W-replacement LED uses 9 W. [US DOE FEMP](https://www.energy.gov/cmei/femp/purchasing-energy-efficient-light-bulbs) puts 800-lumen LEDs at 5.9–10.5 W |
| led-tube | 18 / 18 | verified | [Philips Ecofit LEDtube 1200 mm datasheet](https://www.signify.com/api/assets/v1/file/Signify/content/929002375308_EU.en_AA.PROF.FP/Ledtube_DE_1200mm_18W_1800lm_740_T8_G13.pdf) — power consumption 18 W, 220–240 V |
| decoder | 20 / 20 | estimated | [Watt Cart, DStv HD Single View 9S](https://wattcart.co.za/shop/tvs-and-entertainment/set-top-boxes/dstv-hd-single-view-decoder-model-9s/) — published range 10–20 W. 20 W is the top of that range |
| soundbar | 31 / 31 | verified | [Samsung HW-S60B spec sheet](https://images.samsung.com/is/content/samsung/assets/au/audio-devices/soundbar-product-specs/S60B-product-specs.pdf) — operating power consumption 31 W. This is electrical input, not speaker watts |
| blender | 800 / 800 | estimated | [Binatone BLG-809 on Jumia](https://www.jumia.com.ng/binatone-.binatone-blg-809-high-speed-blender-grinder-800w-turbo-power-419232353.html) — 800 W. No separate starting watt published |
| blender-small | 300 / 300 | estimated | [Binatone BLS-360 on Jumia](https://www.jumia.com.ng/binatone-1.25-litres-bls-360-blendersmoothie-maker-419336860.html) — 300 W motor. No separate starting watt published |
| microwave | 1050 / 1050 | estimated | [Binatone MWO 2018 on Jumia](https://www.jumia.com.ng/binatone-20-litres-mwo-2018-microwave-oven-black-2-years-warranty-26844537.html) — rated microwave input 1,050 W (output 700 W). The inverter sees the input. The Easy Solar chart lists no extra starting watts for a microwave |
| kettle | 2200 / 2200 | estimated | [Binatone CEJ-1750 on Jumia](https://www.jumia.com.ng/binatone-1.7-litres-auto-stop-electric-kettle-cej-1750-red-2-years-warranty-5708826.html) — “Power 1850–2200W”. 2,200 W is the top of that range. Resistive, so surge equals running |
| electric-iron | 2000 / 2000 | estimated | [Binatone SI-2410](https://www.deluxe.com.ng/home-appliances/binatone-iron-electric-steam-iron-2410) — “consumes 2000 watts”. Resistive |
| washing-machine | 340 / 1000 | estimated | Running: [Scanfrost SFWMTLXQB60](https://www.cdcare.ng/product/Hp5GW7t9BdjmesGgpwDr) rated wattage 340 W. Starting: low end of 1,000–2,300 W on the Easy Solar washing-machine row. Not a measured locked-rotor watt for this model |
| twin-tub | 380 / 380 | estimated | [Scanfrost SFWMTT12A](https://myscanfrost.com/viewproduct/Washing-Machines/Semi-Auto-Laundry/SFWMTT12A) — rated wash power 380 W. Rated spin power 150 W is listed separately and is not added. No starting watt published |
| phone-charger | 20 / 20 | verified | [Apple 20W USB-C power adapter](https://www.apple.com/shop/product/mwvv3am/a/20w-usb-c-power-adapter) |
| router | 12 / 12 | verified | [TP-Link Archer C6](https://www.tp-link.com/us/home-networking/wifi-router/archer-c6/) — power 12 V ⎓ 1 A, so 12 W at the adapter rating |
| hair-dryer | 1800 / 1800 | verified | [Philips BHD007/20 datasheet](https://www.documents.philips.com/assets/20220424/76a9841467f845bfbdbcae8100fa2710.pdf) — wattage 1,800 W |
| pump-half | 370 / 370 | estimated | [QB60 peripheral pump](https://tanstella.com.au/products/giantz-qb60-electric-water-pump-yellow-for-garden-irrigation-car-wash) — “Power: 0.5hp/370W”. No locked-rotor watt published, so surge stays at 370 W |
| pump-1hp | 1000 / 2000 | estimated | [Easy Solar chart](https://easysolarcalc.com/guides/appliance-wattage-chart) well pump, 1 hp: running 1,000–2,000 W, starting 2,000–4,000 W. Both figures are the low end of that row |
| pump-half-well | 750 / 1500 | estimated | Same chart, well pump ½ hp: running 750–1,000 W, starting 1,500–2,000 W. Low end of each |
| cctv | 11 / 11 | estimated | [Hikvision eDVR note](https://www.hikvision.com/en/newsroom/blog/achieve-up-to-45-energy-savings-with-hikvision-edvrs/) — traditional DVRs 9.48–11.00 W for a similar job. 11 W is the top of that range. The same note puts eDVR DS-E04HQHI-B at 5.42–5.82 W |
