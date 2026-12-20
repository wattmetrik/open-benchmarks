# WattMetrik Open Energy Benchmarks (v2026.12.1)

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25452057.svg)](https://doi.org/10.5281/zenodo.25452057) [![License: CC BY 4.0](https://img.shields.io/badge/Data%20License-CC%20BY%204.0-lightgrey.svg)](https://creativecommons.org/licenses/by/4.0/) [![Code License: MIT](https://img.shields.io/badge/Code%20License-MIT-blue.svg)](./LICENSE)

Open, reproducible cross-brand datasets and deterministic physics reference code covering **93 portable power stations, home backup units, and European plug-in balcony storage systems**, **569 live 4-market SKUs (US / CA / UK / DE)**, and **27 standardized residential appliance load profiles**.

- **Zenodo Archival Record (CERN):** [https://zenodo.org/records/25452057](https://zenodo.org/records/25452057) · **Version DOI:** [`10.5281/zenodo.25452057`](https://doi.org/10.5281/zenodo.25452057) · **Concept DOI (all versions):** [`10.5281/zenodo.25452056`](https://doi.org/10.5281/zenodo.25452056)
- **Interactive Benchmark Explorer (EN):** https://wattmetrik.com/benchmarks/
- **Interaktive Benchmarks (DE):** https://wattmetrik.com/de/benchmarks/
- **Physics Methodology & Regulatory Citations:** https://wattmetrik.com/methodology/
- **Data License:** [CC-BY-4.0](https://creativecommons.org/licenses/by/4.0/) · **Reference Code License:** MIT
- **Snapshot Date:** `2026-12-20`

> **Transparency Notice (No In-House Physical Lab):** WattMetrik is a deterministic electrical calculation and specification comparison project. We do **not** operate an in-house testing laboratory. Every dataset record explicitly separates official manufacturer datasheet URLs (`manufacturerSourceUrl`), linked third-party meter reports (`usableAcWhSourceUrl`, `acIdleSourceUrl`, `balconyRteSourceUrl`), and WattMetrik derived ratios (`usableAcRatioPct`, `idle24hWh`). Zero affiliate links or commercial rankings appear anywhere in this repository.

---

## Included Open Datasets (`datasets/`)

| File | Rows | Key Variables |
| --- | ---: | --- |
| `datasets/power-station-efficiency-idle.csv` (`.json`) | 93 | Rated Wh, continuous/surge AC W, linked third-party usable AC Wh (47 models), usable AC ratio %, AC inverter idle tare W (53 models), 24h idle drain Wh, UPS switchover ms (75 models), per-field source URLs |
| `datasets/balcony-storage-rte.csv` (`.json`) | 15 | European balcony storage round-trip efficiency RTE % (9 cited), AC standby W, max PV input W, weight kg, per-field source URLs |
| `datasets/4market-cost-per-wh.csv` (`.json`) | 23 | US, Canada, UK & Germany market quartiles (`min`, `P25`, `median`, `P75`, `max` cost/Wh) splitting 48V bare batteries from 12V/24V packs (569 live SKUs) |
| `datasets/appliance-load-profiles.csv` (`.json`) | 27 | Standardized running W, locked-rotor surge W, thermostatic duty cycle, 12V DC support, DOE / ENERGY STAR / EU Energy Label authority basis |
| `datasets/datapackage.json` | 4 resources | Frictionless Tabular Data Package v1.0 manifest |

---

## Headline Empirical Findings (Snapshot `2026-12-20`)

1. **Usable AC-to-Nameplate Ratio (Portable & Home Backup):** Across 41 portable & home backup models with linked third-party AC discharge tests (excluding balcony storage and >98% outliers), usable AC delivery spans **78.1% to 95.9%** of nameplate Wh (combining BMS usable DoD, cell over-provisioning, and conversion losses — not pure inverter efficiency; 1 balcony over-provisioned entry >98% is isolated separately).
2. **Hidden 24-Hour AC Inverter Idle Drain:** Across **28 portable power stations** with linked third-party watt-meter AC-on no-load tests (excluding manufacturer claims and grid-tie balcony BMS standby), fixed inverter tare spans **5.3 W to 34 W** (**127 Wh to 816 Wh wasted every 24 hours**), while 6 kWh whole-home systems reach **52 W** (**1248 Wh/24h**). All 53 documented idle records expose `acIdleMethod` and `acIdleScope`. For a 12 W Wi-Fi router on an 18 W idle inverter (86% AC efficiency), **56.3% of total battery draw** is lost to inverter tare—switching to 12 V DC / USB-C more than doubles runtime (58.97 h → 138.89 h on 2,048 Wh LFP).
3. **4-Market Cost-per-Wh Structural Spread:**
   - **United States:** 48V (51.2V) bare home/rack LiFePO4 batteries (`n=13`) trade at a median of **$0.17/Wh** (P25 $0.16/Wh) vs **$0.60/Wh** median for 2 kWh all-in-one portable stations (`n=30`) — a **3.53× per-Wh spread**.
   - **Germany:** Stationary 0% VAT plug-in balcony storage (`§ 12 Abs. 3 UStG`, `n=38`) carries a median of **€0.36/Wh** vs **€0.54/Wh** for 19% VAT 2 kWh mobile power stations (`n=51`), reflecting both product-category differences (fixed storage vs high-output portable inverter) and Germany's statutory VAT regime.

### Sample Leaders: Portable & Home Backup Usable AC Ratio (<= 98%, Excl. Balcony Storage)

| Brand & Model | Rated Wh | Third-Party Usable AC Wh | Usable % | AC Idle W | 24h Idle Wh | Measurement Source |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| BLUETTI Elite 200 V2 | 2073.6 | 1987.98 | 95.9% | 9.5 | 228 | Solar Power Guides — Elite 200 V2 evidence table (CNET 1987.98 Wh usable) |
| BLUETTI AC300 + B300K | 2764.8 | 2620 | 94.8% | — | — | KilowattBench AC300+B300K (Jasonoid usable Wh) |
| BLUETTI Elite 300 | 3014.4 | 2810 | 93.2% | 15 | 360 | Solar Power Guides — Elite 300 meter table (idle 15W, usable 2810Wh, UPS 8ms) |
| EcoFlow DELTA 3 Max Plus | 2048 | 1898 | 92.7% | 22 | 528 | The Technology Man — DELTA 3 Max Plus review (idle ~22W, 1898Wh AC) |
| EcoFlow DELTA 3 Classic | 1024 | 947 | 92.5% | — | — | Solar Power Guides — DELTA 3 Classic claimed vs measured |
| EcoFlow DELTA Pro 3 | 4096 | 3772 | 92.1% | 34 | 816 | Solar Power Auditor — Delta Pro 3 measured review |
| Anker SOLIX F2000 (PowerHouse 767) | 2048 | 1878 | 91.7% | — | — | KilowattBench F2000 (Will Prowse usable Wh; Jasonoid UPS/noise) |
| BLUETTI AC200L | 2048 | 1870 | 91.3% | 13.5 | 324 | HOBOTECH AC200L review (AC capacity + idle drain) |

*(Full 93-model table with clickable external test URLs is in `datasets/power-station-efficiency-idle.csv`.)*

---

## Reproducing & Verifying Locally (Zero Dependencies)

Requires **Node.js >= 20** (no `npm install` needed):

```bash
node scripts/verify-benchmarks.mjs
```

This runs automated assertions validating every dataset schema, derived 24h idle & usable-ratio calculations, quartile monotonicity across all 4 markets, zero commercial URL leaks, and reference physics test vectors in `engine/physics-core.mjs`.

---

## Citation

If you use these datasets or reference equations in research, journalism, or engineering tools, please cite:

```bibtex
@dataset{wattmetrik_open_energy_benchmarks_2026_12,
  author       = {{WattMetrik Open Energy Benchmarks}},
  title        = {{WattMetrik Open Portable Power Station, Balcony Storage & Appliance Load Benchmarks (v2026.12.1)}},
  year         = 2026,
  month        = dec,
  version      = {v2026.12.1},
  publisher    = {Zenodo},
  doi          = {10.5281/zenodo.25452057},
  url          = {https://doi.org/10.5281/zenodo.25452057},
  license      = {CC-BY-4.0}
}
```

See `DATA_DESCRIPTOR.md` for full methodology, physical bounds, regional regulatory references, and known limitations.
