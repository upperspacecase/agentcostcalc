import {
  API_MODELS,
  APIModel,
  HARDWARE,
  Hardware,
  OSS_MODELS,
  OSSModel,
  VPS_OPTIONS,
  VPS,
  REGIONS,
  Region,
  USAGE,
  Usage,
  AMORTIZATION_MONTHS,
  DAYS_PER_MONTH,
} from "./data";

export type Selection = {
  usageId: string;
  hardwareId: string;
  regionId: string;
  apiModelId: string;
  vpsId: string;
  localModelId?: string; // auto-picked from hardware; overridable
};

export type SetupResult = {
  kind: "api" | "local" | "vps";
  label: string;
  monthlyUsd: number;
  qualityScore: number; // 0-100
  qualityBasis: string; // "SWE-bench Verified" or "Aider polyglot"
  modelName: string;
  breakdown: { line: string; usd: number }[];
  breakevenMonthsVsApi?: number;
  notAvailableReason?: string;
};

export const DEFAULT_SELECTION: Selection = {
  usageId: "moderate",
  hardwareId: "none",
  regionId: "us-avg",
  apiModelId: "claude-sonnet-46",
  vpsId: "runpod-a100-80",
};

function getUsage(id: string): Usage {
  return USAGE.find((u) => u.id === id) ?? USAGE[1];
}
function getHardware(id: string): Hardware {
  return HARDWARE.find((h) => h.id === id) ?? HARDWARE[0];
}
function getRegion(id: string): Region {
  return REGIONS.find((r) => r.id === id) ?? REGIONS[0];
}
function getApiModel(id: string): APIModel {
  return API_MODELS.find((m) => m.id === id) ?? API_MODELS[0];
}
function getOssModel(id: string): OSSModel | undefined {
  return OSS_MODELS.find((m) => m.id === id);
}
function getVps(id: string): VPS {
  return VPS_OPTIONS.find((v) => v.id === id) ?? VPS_OPTIONS[0];
}

function quality(model: { swebenchVerified?: number; aiderPolyglot?: number }): {
  score: number;
  basis: string;
} {
  if (typeof model.swebenchVerified === "number") {
    return { score: model.swebenchVerified, basis: "SWE-bench Verified" };
  }
  if (typeof model.aiderPolyglot === "number") {
    return { score: model.aiderPolyglot, basis: "Aider polyglot" };
  }
  return { score: 0, basis: "no benchmark" };
}

export function calcApi(sel: Selection): SetupResult {
  const usage = getUsage(sel.usageId);
  const model = getApiModel(sel.apiModelId);
  const inputUsd = (usage.inputTokensPerDay / 1_000_000) * model.inputPerMtok * DAYS_PER_MONTH;
  const outputUsd = (usage.outputTokensPerDay / 1_000_000) * model.outputPerMtok * DAYS_PER_MONTH;
  const monthly = inputUsd + outputUsd;
  const q = quality(model);
  return {
    kind: "api",
    label: "API",
    modelName: model.name,
    monthlyUsd: monthly,
    qualityScore: q.score,
    qualityBasis: q.basis,
    breakdown: [
      { line: `${model.name} input tokens`, usd: inputUsd },
      { line: `${model.name} output tokens`, usd: outputUsd },
    ],
  };
}

function bestLocalModelForHardware(hw: Hardware): OSSModel | undefined {
  // Prefer the model with highest known benchmark score that fits in RAM
  const candidates = hw.supportedLocalModels
    .map((id) => getOssModel(id))
    .filter((m): m is OSSModel => !!m && m.approxGbQ4 <= hw.ramGb);
  if (candidates.length === 0) return undefined;
  return candidates.sort((a, b) => {
    const aq = a.swebenchVerified ?? a.aiderPolyglot ?? 0;
    const bq = b.swebenchVerified ?? b.aiderPolyglot ?? 0;
    return bq - aq;
  })[0];
}

export function calcLocal(sel: Selection, apiMonthly: number): SetupResult {
  const usage = getUsage(sel.usageId);
  const hw = getHardware(sel.hardwareId);
  const region = getRegion(sel.regionId);

  if (hw.id === "none" || hw.supportedLocalModels.length === 0) {
    return {
      kind: "local",
      label: "Local Mac",
      modelName: "—",
      monthlyUsd: 0,
      qualityScore: 0,
      qualityBasis: "n/a",
      breakdown: [],
      notAvailableReason: "Pick a Mac tier to see local-hosting cost.",
    };
  }

  const picked = sel.localModelId ? getOssModel(sel.localModelId) : bestLocalModelForHardware(hw);
  if (!picked) {
    return {
      kind: "local",
      label: "Local Mac",
      modelName: "—",
      monthlyUsd: 0,
      qualityScore: 0,
      qualityBasis: "n/a",
      breakdown: [],
      notAvailableReason: "No OSS coding model fits this hardware.",
    };
  }

  const electricityKwh =
    (hw.estimatedAvgWatts / 1000) * usage.hoursPerDay * DAYS_PER_MONTH;
  const electricityUsd = electricityKwh * region.usdPerKwh;
  const hardwareAmortUsd = (hw.priceUsdIfBuyingNew ?? 0) / AMORTIZATION_MONTHS;
  const monthly = hardwareAmortUsd + electricityUsd;

  const q = quality(picked);
  const breakdown = [
    { line: `${hw.label} amortized / ${AMORTIZATION_MONTHS}mo`, usd: hardwareAmortUsd },
    {
      line: `Electricity (${hw.estimatedAvgWatts}W est × ${usage.hoursPerDay}h × 30d × ${region.label})`,
      usd: electricityUsd,
    },
  ];

  const breakeven =
    apiMonthly > monthly
      ? (hw.priceUsdIfBuyingNew ?? 0) / Math.max(apiMonthly - electricityUsd, 0.0001)
      : undefined;

  return {
    kind: "local",
    label: "Local Mac",
    modelName: picked.name,
    monthlyUsd: monthly,
    qualityScore: q.score,
    qualityBasis: q.basis,
    breakdown,
    breakevenMonthsVsApi: breakeven,
  };
}

export function calcVps(sel: Selection, apiMonthly: number): SetupResult {
  const usage = getUsage(sel.usageId);
  const vps = getVps(sel.vpsId);
  // Pick best supported OSS model for this VPS
  const candidates = vps.supportedOssIds
    .map((id) => getOssModel(id))
    .filter((m): m is OSSModel => !!m);
  if (candidates.length === 0) {
    return {
      kind: "vps",
      label: "VPS GPU",
      modelName: "—",
      monthlyUsd: 0,
      qualityScore: 0,
      qualityBasis: "n/a",
      breakdown: [],
      notAvailableReason: "No OSS coding model fits this GPU.",
    };
  }
  const picked = candidates.sort((a, b) => {
    const aq = a.swebenchVerified ?? a.aiderPolyglot ?? 0;
    const bq = b.swebenchVerified ?? b.aiderPolyglot ?? 0;
    return bq - aq;
  })[0];

  // Assume start/stop: you pay only while coding
  const hourlyCost = vps.hourlyUsd;
  const monthly = hourlyCost * usage.hoursPerDay * DAYS_PER_MONTH;
  const q = quality(picked);

  return {
    kind: "vps",
    label: "VPS GPU",
    modelName: picked.name,
    monthlyUsd: monthly,
    qualityScore: q.score,
    qualityBasis: q.basis,
    breakdown: [
      {
        line: `${vps.label} @ $${vps.hourlyUsd}/hr × ${usage.hoursPerDay}h × 30d (start/stop)`,
        usd: monthly,
      },
    ],
    breakevenMonthsVsApi: apiMonthly > monthly ? 0 : undefined,
  };
}

export function calcAll(sel: Selection): {
  api: SetupResult;
  local: SetupResult;
  vps: SetupResult;
} {
  const api = calcApi(sel);
  const local = calcLocal(sel, api.monthlyUsd);
  const vps = calcVps(sel, api.monthlyUsd);
  return { api, local, vps };
}

export function formatUsd(n: number): string {
  if (n === 0) return "$0";
  if (n < 1) return `$${n.toFixed(2)}`;
  if (n < 100) return `$${n.toFixed(1)}`;
  return `$${Math.round(n).toLocaleString()}`;
}
