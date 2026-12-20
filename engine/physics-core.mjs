/**
 * WattMetrik Open Physics Reference Core (v2.1 — Pure ESM, zero dependencies).
 *
 * Deterministic equations matching https://wattmetrik.com/methodology/
 * License: MIT
 */

export const ENGINE_VERSION = "2.1";

/**
 * 1. Real AC / DC Battery Runtime Equation (including fixed AC inverter idle draw).
 *    usableWh    = Capacity_Wh * DoD * ColdDerating
 *    P_batt      = (Load_W * DutyCycle) / Efficiency + Idle_W
 *    Runtime (h) = usableWh / P_batt
 *
 *    Matches src/lib/physics/real-runtime.ts verbatim.
 */
export function calculateRealRuntimeHours({
  capacityWh,
  loadWatts,
  dutyCycle = 1,
  chemistry = "LiFePO4",
  mode = "ac",
  inverterEfficiency = 0.86,
  dcEfficiency = 0.94,
  acIdleWatts = 18,
  dcStandbyWatts = 0.8,
  ambientTempC = 20,
}) {
  const dod = chemistry === "LiFePO4" ? 0.92 : 0.80;
  const coldFactor = ambientTempC <= -10 ? 0.75 : ambientTempC <= 0 ? 0.88 : 1.0;
  const eff = mode === "dc" ? dcEfficiency : inverterEfficiency;
  const idle = mode === "dc" ? dcStandbyWatts : acIdleWatts;
  const effectiveLoadW = Math.max(0, loadWatts * dutyCycle);
  const usableWh = capacityWh * dod * coldFactor;
  const loadBatteryDrawW = effectiveLoadW / eff;
  const totalDrawW = loadBatteryDrawW + idle;
  if (totalDrawW <= 0) return { usableWh: 0, runtimeHours: 0, idleSharePct: 0 };
  const runtimeHours = usableWh / totalDrawW;
  const idleSharePct = (idle / totalDrawW) * 100;
  return {
    usableWh: Number(usableWh.toFixed(1)),
    runtimeHours: Number(runtimeHours.toFixed(2)),
    idleSharePct: Number(idleSharePct.toFixed(1)),
  };
}

/**
 * 2. Multi-Load Power Station Sizer Equation (matching Power Station Sizing Calculator).
 */
export function calculateMultiLoadSizing({
  loads,
  backupDays = 1,
  inverterEfficiency = 0.85,
  chemistry = "LiFePO4",
  safetyMargin = 0.20,
}) {
  const dod = chemistry === "LiFePO4" ? 0.90 : 0.80;
  let totalDailyLoadWh = 0;
  let totalDailyBatteryDrawWh = 0;
  let peakConcurrentContinuousW = 0;
  let largestSurgeDelta = 0;

  for (const item of loads) {
    const qty = item.quantity ?? 1;
    const duty = item.dutyCycle ?? 1;
    const loadWh = item.runningWatts * duty * item.hoursPerDay * qty;
    const eff = item.isDcDirect ? 0.95 : inverterEfficiency;
    totalDailyLoadWh += loadWh;
    totalDailyBatteryDrawWh += loadWh / eff;
    peakConcurrentContinuousW += item.runningWatts * qty;
    if (qty > 0) {
      largestSurgeDelta = Math.max(largestSurgeDelta, Math.max(0, (item.surgeWatts ?? item.runningWatts) - item.runningWatts));
    }
  }

  const requiredBatteryWh = (totalDailyBatteryDrawWh * backupDays * (1 + safetyMargin)) / dod;
  const peakSurgeEnvelopeW = peakConcurrentContinuousW + largestSurgeDelta;

  return {
    totalDailyLoadWh: Number(totalDailyLoadWh.toFixed(1)),
    totalDailyBatteryDrawWh: Number(totalDailyBatteryDrawWh.toFixed(1)),
    requiredBatteryWh: Number(requiredBatteryWh.toFixed(1)),
    peakConcurrentContinuousW: Number(peakConcurrentContinuousW.toFixed(1)),
    peakSurgeEnvelopeW: Number(peakSurgeEnvelopeW.toFixed(1)),
  };
}

/**
 * 3. Cold-Temperature Solar String Open-Circuit Voltage (Voc) Rise (CSA C22.1 / NEC 690.7).
 *    Typical monocrystalline Voc temperature coefficient: -0.32% per °C below +25°C STC.
 */
export function calculateColdVoc({ stcVocV, ambientMinTempC, tempCoeffPctPerC = -0.32 }) {
  const deltaC = ambientMinTempC - 25;
  const multiplier = 1 + (deltaC * tempCoeffPctPerC) / 100;
  return {
    multiplier: Number(multiplier.toFixed(4)),
    coldVocV: Number((stcVocV * multiplier).toFixed(2)),
  };
}

/**
 * 4. Electrical Apparent vs Real Power (AC Circuit Load Check with True Power Factor).
 */
export function calculateCircuitCurrent({ voltsV, ampsA, powerFactor = 1.0, breakerAmps = 15 }) {
  const apparentVa = voltsV * ampsA;
  const realWatts = apparentVa * powerFactor;
  // Circuit thermal load is governed by RMS current (Amps), NEVER real watts alone!
  const breakerLoadPct = (ampsA / breakerAmps) * 100;
  return {
    apparentVa: Number(apparentVa.toFixed(1)),
    realWatts: Number(realWatts.toFixed(1)),
    breakerLoadPct: Number(breakerLoadPct.toFixed(1)),
  };
}
