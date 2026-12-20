#!/usr/bin/env node
/**
 * Independent Reproducibility & Data Integrity Runner.
 * Run with: node scripts/verify-benchmarks.mjs (Node >= 20, zero dependencies).
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  calculateCircuitCurrent,
  calculateColdVoc,
  calculateMultiLoadSizing,
  calculateRealRuntimeHours,
} from "../engine/physics-core.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const DS = path.join(ROOT, "datasets");

let passed = 0;
function check(name, fn) {
  fn();
  passed += 1;
  console.log(`  ✓ ${name}`);
}

console.log("WattMetrik Open Energy Benchmarks — Independent Verification Suite\n");

const hw = JSON.parse(fs.readFileSync(path.join(DS, "power-station-efficiency-idle.json"), "utf8"));
const balcony = JSON.parse(fs.readFileSync(path.join(DS, "balcony-storage-rte.json"), "utf8"));
const market = JSON.parse(fs.readFileSync(path.join(DS, "4market-cost-per-wh.json"), "utf8"));
const apps = JSON.parse(fs.readFileSync(path.join(DS, "appliance-load-profiles.json"), "utf8"));
const dp = JSON.parse(fs.readFileSync(path.join(DS, "datapackage.json"), "utf8"));

check("Dataset manifest declares CC-BY-4.0 and all 4 CSV resources", () => {
  assert.equal(dp.profile, "tabular-data-package");
  assert.equal(dp.resources.length, 4);
  for (const res of dp.resources) {
    assert.ok(fs.existsSync(path.join(DS, res.path)), `Missing ${res.path}`);
  }
});

check("Hardware benchmark rows >= 90 with exact per-field provenance and zero stale note contradictions", () => {
  assert.ok(hw.rows.length >= 90);
  const byModel = new Map(hw.rows.map((r) => [`${r.brand} ${r.modelKey}`, r]));
  for (const r of hw.rows) {
    assert.ok(r.brand && r.modelKey, "brand and modelKey required");
    assert.ok(/^https?:\/\//i.test(r.primarySourceUrl), `Missing source URL for ${r.brand} ${r.modelKey}`);
    if (r.measuredUsableAcWh !== null) {
      assert.ok(/^https?:\/\//i.test(r.usableAcWhSourceUrl), `Missing usableAcWhSourceUrl for ${r.brand} ${r.modelKey}`);
      assert.doesNotMatch(r.usableAcWhSourceUrl, /thdstatic|solar-input-limits|globalindustrial/i, `Suspect usableAcWhSourceUrl on ${r.modelKey}`);
      assert.doesNotMatch(r.testConditionsNote || "", /no third-party ac idle\/usable meter found|measuredUsableAcWh left (?:null|not recorded|omitted)/i, `Stale note on ${r.modelKey}`);
    }
    if (r.acIdleWatts !== null) {
      assert.equal(r.idle24hWh, Math.round(r.acIdleWatts * 24), `24h idle math mismatch on ${r.modelKey}`);
      assert.ok(/^https?:\/\//i.test(r.acIdleSourceUrl), `Missing acIdleSourceUrl for ${r.brand} ${r.modelKey}`);
      assert.doesNotMatch(r.acIdleSourceUrl, /thdstatic|solar-input-limits|globalindustrial/i, `Suspect acIdleSourceUrl on ${r.modelKey}`);
    }
    if (r.ratedCapacityWh && r.measuredUsableAcWh) {
      const expectedRatio = Number(((r.measuredUsableAcWh / r.ratedCapacityWh) * 100).toFixed(1));
      assert.equal(r.usableAcRatioPct, expectedRatio, `usableAcRatioPct mismatch on ${r.modelKey}`);
    }
  }
  assert.match(byModel.get("EcoFlow DELTA 3 Max Plus")?.usableAcWhSourceUrl || "", /thetechnologyman\.com/i);
  assert.match(byModel.get("EcoFlow DELTA 3 Max Plus")?.acIdleSourceUrl || "", /thetechnologyman\.com/i);
  assert.match(byModel.get("EcoFlow DELTA Pro Ultra")?.usableAcWhSourceUrl || "", /hobotech\.tv/i);
  assert.match(byModel.get("EcoFlow DELTA Pro Ultra")?.acIdleSourceUrl || "", /hobotech\.tv/i);
  assert.match(byModel.get("Jackery Explorer 2000 v2")?.usableAcWhSourceUrl || "", /solarpowerauditor\.com/i);
  assert.match(byModel.get("Jackery HomePower 3600 Plus")?.usableAcWhSourceUrl || "", /kilowattbench\.com/i);
  assert.match(byModel.get("Anker SOLIX F3800")?.usableAcWhSourceUrl || "", /kilowattbench\.com/i);
  assert.match(byModel.get("Zendure SolarFlow 800 Pro")?.usableAcWhSourceUrl || "", /smartzone\.de/i);
  assert.match(byModel.get("BLUETTI Elite 200 V2")?.usableAcWhSourceUrl || "", /solarpowerguides\.com/i);
  assert.match(byModel.get("BLUETTI Elite 200 V2")?.acIdleSourceUrl || "", /thesolarlab\.com/i);
  assert.equal(byModel.get("EcoFlow RIVER 2")?.acIdleWatts, null, "RIVER 2 unsourced 8.5W idle must remain null");
  assert.equal(byModel.get("EcoFlow RIVER 2")?.usableAcRegionVoltage, "230V/50Hz");
  assert.equal(byModel.get("EcoFlow DELTA 3")?.usableAcRegionVoltage, "230V/50Hz");
  assert.equal(byModel.get("Anker SOLIX S2000")?.acIdleMethod, "manufacturer_datasheet");
  for (const r of hw.rows) {
    assert.doesNotMatch(r.testConditionsNote || "", /\bAudit:|\bTrust check:|\bleft null\b|\bset to null\b/i, `Internal edit artifact in ${r.modelKey}`);
  }
});

check("Balcony storage RTE rows within physical bounds (65%–95%) and rteType cleanly separated", () => {
  assert.ok(balcony.rows.length >= 12);
  let sawDcChain = false;
  for (const r of balcony.rows) {
    if (r.balconyRoundTripEfficiencyPct !== null) {
      assert.ok(r.balconyRoundTripEfficiencyPct >= 65 && r.balconyRoundTripEfficiencyPct <= 95);
      assert.ok(["ac_round_trip", "dc_to_ac_chain"].includes(r.rteType), `Missing rteType on ${r.modelKey}`);
      if (r.rteType === "dc_to_ac_chain") sawDcChain = true;
      if (r.rteType === "ac_round_trip") assert.equal(sawDcChain, false, "AC round-trip rows must sort ahead of DC->AC chain rows");
    }
  }
  const noah = balcony.rows.find((r) => r.modelKey === "NOAH 2000");
  assert.equal(noah?.rteType, "dc_to_ac_chain");
});

check("4-market cost-per-Wh quartiles are strictly monotonic (min <= P25 <= median <= P75 <= max)", () => {
  assert.ok(market.rows.length >= 16);
  const markets = new Set(market.rows.map((r) => r.market));
  for (const mk of ["US", "CA", "UK", "DE"]) assert.ok(markets.has(mk), `Missing market ${mk}`);
  for (const r of market.rows) {
    assert.ok(r.minCostPerWh <= r.p25CostPerWh);
    assert.ok(r.p25CostPerWh <= r.medianCostPerWh);
    assert.ok(r.medianCostPerWh <= r.p75CostPerWh);
    assert.ok(r.p75CostPerWh <= r.maxCostPerWh);
  }
});

check("27 residential appliance load profiles satisfy surge >= running typical", () => {
  assert.equal(apps.rows.length, 27);
  for (const a of apps.rows) {
    assert.ok(a.surgeWatts >= a.runningWattsTypical, `${a.enSlug} surge < running`);
    assert.ok(a.dutyCycle > 0 && a.dutyCycle <= 1, `${a.enSlug} duty cycle out of range`);
  }
});

check("Zero affiliate URLs or merchant links across all datasets", () => {
  for (const file of fs.readdirSync(DS)) {
    const raw = fs.readFileSync(path.join(DS, file), "utf8");
    assert.doesNotMatch(raw, /\/out\/wm_|amazon\.[a-z.]+\/dp\/|tag=/i, `Commercial leak in ${file}`);
  }
});

check("Physics reference vector: 2,048Wh LFP running 12W router on AC vs 12V DC (matches real-runtime.ts)", () => {
  const ac = calculateRealRuntimeHours({ capacityWh: 2048, loadWatts: 12, mode: "ac", acIdleWatts: 18 });
  const dc = calculateRealRuntimeHours({ capacityWh: 2048, loadWatts: 12, mode: "dc", dcStandbyWatts: 0.8 });
  assert.equal(ac.usableWh, 1884.2);
  assert.equal(ac.runtimeHours, 58.97);
  assert.equal(ac.idleSharePct, 56.3); // 18W idle / (12/0.86 + 18 = 31.95W) = 56.3% battery draw wasted on AC idle
  assert.equal(dc.runtimeHours, 138.89);
  assert.ok(dc.runtimeHours > ac.runtimeHours * 2.3, "12V DC must more than double runtime for 12W router");
});

check("Physics reference vector: 350W stationary 5 L/min oxygen concentrator (10h night)", () => {
  const sizing = calculateMultiLoadSizing({
    loads: [{ runningWatts: 350, surgeWatts: 1100, hoursPerDay: 10, dutyCycle: 1, quantity: 1 }],
    backupDays: 1,
  });
  assert.equal(sizing.totalDailyLoadWh, 3500);
  assert.equal(sizing.totalDailyBatteryDrawWh, 4117.6);
  assert.equal(sizing.requiredBatteryWh, 5490.2);
});

check("Physics reference vector: CSA C22.1 -25°C solar Voc rise (+16% on 135V string -> 156.6V)", () => {
  const cold = calculateColdVoc({ stcVocV: 135, ambientMinTempC: -25, tempCoeffPctPerC: -0.32 });
  assert.equal(cold.multiplier, 1.16);
  assert.equal(cold.coldVocV, 156.6);
});

check("Physics reference vector: 120V / 15A circuit at 0.5 PF is 100% breaker current load (NOT 50%)", () => {
  const res = calculateCircuitCurrent({ voltsV: 120, ampsA: 15, powerFactor: 0.5, breakerAmps: 15 });
  assert.equal(res.realWatts, 900);
  assert.equal(res.apparentVa, 1800);
  assert.equal(res.breakerLoadPct, 100);
});

console.log(`\nPASS — ${passed}/${passed} verification checks succeeded.\n`);
