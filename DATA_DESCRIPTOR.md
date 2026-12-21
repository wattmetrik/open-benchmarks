# Data Descriptor: WattMetrik Open Portable Power Station, Balcony Storage & Appliance Load Benchmarks (v2026.12.1)

**Version:** 2026.12.1  
**Snapshot Timestamp:** `2026-12-20T12:39:17.263Z`  
**Zenodo Archive (CERN):** https://zenodo.org/records/25466237 (Version DOI: `10.5281/zenodo.25466237` · Concept DOI: `10.5281/zenodo.25452056`)  
**Public GitHub Repository:** https://github.com/wattmetrik/open-benchmarks  
**Canonical Web Access:** https://wattmetrik.com/benchmarks/ (DE: https://wattmetrik.com/de/benchmarks/)  
**License:** CC-BY-4.0 (Datasets) · MIT (Verification & Reference Physics Code)  
**Corrections & Errata:** `legal@wattmetrik.com`

---

## 1. Purpose & Motivation

Consumer energy-storage product pages routinely publish nameplate battery capacity (`Wh`) and continuous wattage ratings without disclosing three operational factors that dominate real outage and balcony-solar performance:

1. **Delivered AC Usable Energy vs. Nameplate Wh** (governed by LiFePO4/NCM BMS depth-of-discharge windows and DC-to-AC inverter conversion efficiency).
2. **Fixed 24-Hour AC Inverter Idle Tare (`P_idle,AC`)**, which dominates total consumption under low-wattage continuous loads (Wi-Fi routers, CPAP blowers, satellite terminals, cycling refrigerators).
3. **Cross-Market Structural Pricing Dispersion** across North American (120V/60Hz: US, CA) and European (230V/50Hz: UK, DE) markets, including Germany's statutory 0% VAT regime (`§ 12 Abs. 3 UStG`) for stationary balcony storage versus 19% VAT for mobile power stations.

This dataset aggregates publicly verifiable manufacturer datasheets, linked independent third-party meter measurements, standardized appliance load profiles, and aggregated 4-market cost-per-Wh quartiles into a clean, reproducible tabular package.

---

## 2. Sourcing Protocol & Transparency Boundary

- **No First-Party Laboratory Testing:** WattMetrik does not run an in-house physical testing lab. Every numerical measurement in `power-station-efficiency-idle.csv` and `balcony-storage-rte.csv` is either:
  1. An official manufacturer specification (datasheet or user manual), or
  2. A cited public third-party measurement (e.g., StorageReview, HOBOTECH, The Solar Lab, Solar Power Guides, EnergieMagazin, Smartzone, Notebookcheck).
- **Explicit Method & Parameter Attribution:** `power-station-efficiency-idle.csv` exposes `acIdleMethod`, `acIdleScope`, `usableAcRegionVoltage`, `acIdleRegionVoltage`, `balconyRteType`, and `acInverterEfficiencyOrigin` (`derived_from_usable_ac_wh`, `derived_capped_94pct`, or `third_party_reported`) so consumers can filter pure third-party meter subsets cleanly.
- **100% Source Traceability:** All 93 hardware records include at least one external HTTP/HTTPS `primarySourceUrl` and `sourceCount`.
- **Zero Commercial Contamination:** Aggregated market statistics in `4market-cost-per-wh.csv` report strictly segment-level sample counts and quantiles (`min`, `P25`, `median`, `P75`, `max`) with zero merchant URLs, affiliate links, or promotional codes.

---

## 3. Quality Control, Physical Bounds & Known Outliers

Before release, `scripts/verify-benchmarks.mjs` enforces automated invariants:

- **Derived Ratio Parity:** `usableAcRatioPct === round1(measuredUsableAcWh / ratedCapacityWh * 100)` and `idle24hWh === round(acIdleWatts * 24)`.
- **Outlier Transparency:** Any cited third-party measurement exceeding 98% of nameplate capacity (currently 1 entry: *Zendure SolarFlow 800 Pro*, reported at 1,930 Wh vs. 1,920 Wh nominal = 100.5% in Smartzone testing due to cell over-provisioning / reserve window definition) is explicitly flagged in `measurementCaveat` rather than silently clipped or fabricated.
- **Quartile Monotonicity:** `min <= P25 <= median <= P75 <= max` across all 23 market segments.
- **Appliance Surge Invariant:** `surgeWatts >= runningWattsTypical` and `0 < dutyCycle <= 1` across all 27 standardized household profiles.

---

## 4. Regional Regulatory Reference Standards

- **United States:** NFPA 70 (NEC Article 702.5 Optional Standby Systems, Article 690.7 PV Cold Voc), NFPA 99, U.S. DOE / EIA, ENERGY STAR, NEMA MG 1.
- **Canada:** CSA C22.1 (Canadian Electrical Code, Part I, Sections 64 & 84), Natural Resources Canada (NRCan) PV potential datasets, Environment and Climate Change Canada climate normals.
- **United Kingdom (GB):** The Plugs and Sockets etc. (Safety) Regulations 1994 and Electricity Safety, Quality and Continuity Regulations 2002 (Amendment) Regulations 2026 (SI 2026/848, 800 W AC max) & DESNZ Plug-in Solar Device Interim Product Specification v2, BS 7671:2018+A4:2026, ENA Engineering Recommendation G98, Ofgem Energy Price Cap.
- **Germany:** Solarpaket I (`§ 8 Abs. 5a EEG`), DIN VDE V 0126-95:2025-12, VDE-AR-N 4105, DIN VDE 0100-721 (motorhomes/caravans), `§ 12 Abs. 3 UStG`, Bundesnetzagentur Marktstammdatenregister (MaStR), EU JRC PVGIS-SARAH3.

---

## 5. Known Limitations

1. **Heterogeneous Third-Party Test Loads:** Independent reviewers discharge AC inverters at different test loads (commonly 300 W, 500 W, or 80% rated power) and ambient temperatures (20–25 °C). Cross-model differences of 1–3 percentage points can reflect test-load operating points rather than hardware superiority.
2. **Regional Voltage Variants:** 120V/60Hz North American hardware and 230V/50Hz European hardware can exhibit slightly different inverter efficiency curves and idle power draw under identical model names.
3. **Point-in-Time Market Quartiles:** `4market-cost-per-wh.csv` reflects in-stock snapshot `2026-12-20` and is refreshed quarterly in versioned releases (`v2026.12`, `v2027.03`, ...).
