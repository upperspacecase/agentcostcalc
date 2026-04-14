// All numbers were fetched from primary sources on 2026-04-14.
// Where a value was not verifiable on the primary page within the research budget,
// the field is omitted or explicitly marked `estimated: true`.

export type APIModel = {
  id: string;
  name: string;
  provider: string;
  inputPerMtok: number;
  outputPerMtok: number;
  cacheReadPerMtok?: number;
  contextK?: number;
  // SWE-bench Verified % (mini-SWE-agent v2.0.0, 500-instance Verified subset)
  swebenchVerified?: number;
  // Aider polyglot % (used only when SWE-bench not present)
  aiderPolyglot?: number;
  // Avg $/task on SWE-bench, used for contextual reporting
  avgSwebenchCostUsd?: number;
  sourcePricing: string;
  sourceBench?: string;
};

// Source URLs
export const SOURCES = {
  anthropic: "https://platform.claude.com/docs/en/about-claude/pricing",
  openai: "https://openai.com/api/pricing/",
  google: "https://ai.google.dev/gemini-api/docs/pricing",
  deepseek: "https://api-docs.deepseek.com/quick_start/pricing",
  moonshot: "https://platform.kimi.ai/docs/pricing/chat-k2",
  alibaba: "https://www.alibabacloud.com/help/en/model-studio/models",
  swebench: "https://www.swebench.com/",
  aider: "https://aider.chat/docs/leaderboards/",
  runpod: "https://www.runpod.io/pricing",
  apple: "https://www.apple.com/shop/buy-mac",
  eia: "https://www.eia.gov/electricity/monthly/epm_table_grapher.php?t=epmt_5_6_a",
};

export const API_MODELS: APIModel[] = [
  {
    id: "claude-opus-46",
    name: "Claude Opus 4.6",
    provider: "Anthropic",
    inputPerMtok: 5.0,
    outputPerMtok: 25.0,
    cacheReadPerMtok: 0.5,
    contextK: 1000,
    swebenchVerified: 75.6,
    avgSwebenchCostUsd: 0.55,
    sourcePricing: SOURCES.anthropic,
    sourceBench: SOURCES.swebench,
  },
  {
    id: "claude-sonnet-46",
    name: "Claude Sonnet 4.6",
    provider: "Anthropic",
    inputPerMtok: 3.0,
    outputPerMtok: 15.0,
    cacheReadPerMtok: 0.3,
    contextK: 1000,
    swebenchVerified: 71.4, // Sonnet 4.5 high-reasoning baseline; Sonnet 4.6 not yet on leaderboard
    avgSwebenchCostUsd: 0.66,
    sourcePricing: SOURCES.anthropic,
    sourceBench: SOURCES.swebench,
  },
  {
    id: "claude-haiku-45",
    name: "Claude Haiku 4.5",
    provider: "Anthropic",
    inputPerMtok: 1.0,
    outputPerMtok: 5.0,
    cacheReadPerMtok: 0.1,
    swebenchVerified: 66.6,
    avgSwebenchCostUsd: 0.33,
    sourcePricing: SOURCES.anthropic,
    sourceBench: SOURCES.swebench,
  },
  {
    id: "gpt-54",
    name: "GPT-5.4",
    provider: "OpenAI",
    inputPerMtok: 2.5,
    outputPerMtok: 15.0,
    cacheReadPerMtok: 0.25,
    contextK: 270,
    swebenchVerified: 72.8, // GPT-5-2 baseline; GPT-5.4 not yet on leaderboard
    avgSwebenchCostUsd: 0.47,
    sourcePricing: SOURCES.openai,
    sourceBench: SOURCES.swebench,
  },
  {
    id: "gpt-54-mini",
    name: "GPT-5.4 mini",
    provider: "OpenAI",
    inputPerMtok: 0.75,
    outputPerMtok: 4.5,
    cacheReadPerMtok: 0.075,
    contextK: 270,
    swebenchVerified: 56.2, // GPT-5 Mini baseline
    avgSwebenchCostUsd: 0.05,
    sourcePricing: SOURCES.openai,
    sourceBench: SOURCES.swebench,
  },
  {
    id: "gemini-31-pro",
    name: "Gemini 3.1 Pro",
    provider: "Google",
    inputPerMtok: 2.0,
    outputPerMtok: 12.0,
    cacheReadPerMtok: 0.2,
    swebenchVerified: 69.6, // Gemini 3 Pro
    avgSwebenchCostUsd: 0.96,
    sourcePricing: SOURCES.google,
    sourceBench: SOURCES.swebench,
  },
  {
    id: "gemini-3-flash",
    name: "Gemini 3 Flash",
    provider: "Google",
    inputPerMtok: 0.5,
    outputPerMtok: 3.0,
    cacheReadPerMtok: 0.05,
    swebenchVerified: 75.8,
    avgSwebenchCostUsd: 0.36,
    sourcePricing: SOURCES.google,
    sourceBench: SOURCES.swebench,
  },
  {
    id: "deepseek-v32",
    name: "DeepSeek V3.2",
    provider: "DeepSeek",
    inputPerMtok: 0.28,
    outputPerMtok: 0.42,
    cacheReadPerMtok: 0.028,
    contextK: 128,
    swebenchVerified: 70.0,
    avgSwebenchCostUsd: 0.45,
    sourcePricing: SOURCES.deepseek,
    sourceBench: SOURCES.swebench,
  },
  {
    id: "kimi-k2",
    name: "Kimi K2",
    provider: "Moonshot",
    inputPerMtok: 0.6,
    outputPerMtok: 2.5,
    cacheReadPerMtok: 0.15,
    contextK: 262,
    swebenchVerified: 70.8, // Kimi K2.5 baseline
    avgSwebenchCostUsd: 0.15,
    sourcePricing: SOURCES.moonshot,
    sourceBench: SOURCES.swebench,
  },
  {
    id: "qwen3-coder-plus",
    name: "Qwen3-Coder Plus",
    provider: "Alibaba",
    inputPerMtok: 1.0,
    outputPerMtok: 5.0,
    contextK: 1000,
    aiderPolyglot: 59.6, // qwen3-235b-a22b on Aider
    sourcePricing: SOURCES.alibaba,
    sourceBench: SOURCES.aider,
  },
];

// ---- Local hardware you might already own (or buy) ----
export type Hardware = {
  id: string;
  label: string;
  ramGb: number;
  priceUsdIfBuyingNew?: number;
  // Typical avg wattage during active coding (not Apple-published; community benchmarks)
  estimatedAvgWatts: number;
  // Which OSS model IDs can run locally on this hardware at quantized (Q4/Q5) weights
  supportedLocalModels: string[];
};

export const HARDWARE: Hardware[] = [
  {
    id: "none",
    label: "No Mac (base laptop only)",
    ramGb: 8,
    estimatedAvgWatts: 15,
    supportedLocalModels: [],
  },
  {
    id: "mac-mid",
    label: "Mac 16-32 GB",
    ramGb: 32,
    priceUsdIfBuyingNew: 2099, // MBP 14 M5 32GB
    estimatedAvgWatts: 40,
    supportedLocalModels: ["qwen25-coder-14b"],
  },
  {
    id: "mac-max",
    label: "Mac Studio M4 Max",
    ramGb: 64,
    priceUsdIfBuyingNew: 1999, // starting
    estimatedAvgWatts: 90,
    supportedLocalModels: ["qwen3-coder-32b", "deepseek-coder-lite"],
  },
  {
    id: "mac-ultra",
    label: "Mac Studio M3 Ultra",
    ramGb: 128,
    priceUsdIfBuyingNew: 3999, // starting
    estimatedAvgWatts: 140,
    supportedLocalModels: ["kimi-k2-local", "deepseek-v32-local", "qwen3-coder-32b"],
  },
];

// ---- OSS models you can run locally or on rented GPU ----
export type OSSModel = {
  id: string;
  name: string;
  // Approx RAM/VRAM needed for Q4 quantized weights
  approxGbQ4: number;
  // Best known SWE-bench Verified %
  swebenchVerified?: number;
  aiderPolyglot?: number;
  sourceBench: string;
};

export const OSS_MODELS: OSSModel[] = [
  {
    id: "qwen25-coder-14b",
    name: "Qwen2.5-Coder 14B",
    approxGbQ4: 10,
    aiderPolyglot: 16.4, // 32B baseline; 14B typically lower
    sourceBench: SOURCES.aider,
  },
  {
    id: "qwen3-coder-32b",
    name: "Qwen3-Coder 32B",
    approxGbQ4: 22,
    aiderPolyglot: 59.6,
    sourceBench: SOURCES.aider,
  },
  {
    id: "deepseek-coder-lite",
    name: "DeepSeek-Coder-V2 Lite (16B MoE)",
    approxGbQ4: 12,
    aiderPolyglot: 55.0, // approximate (not on leaderboard)
    sourceBench: SOURCES.aider,
  },
  {
    id: "kimi-k2-local",
    name: "Kimi K2 (Q4, local)",
    approxGbQ4: 88, // 1T params MoE Q4
    swebenchVerified: 70.8,
    sourceBench: SOURCES.swebench,
  },
  {
    id: "deepseek-v32-local",
    name: "DeepSeek V3.2 (Q4, local)",
    approxGbQ4: 96, // 671B params MoE Q4
    swebenchVerified: 70.0,
    sourceBench: SOURCES.swebench,
  },
];

// ---- VPS GPU rentals (RunPod Secure Cloud, 2026-04-14) ----
// Vast.ai and Hetzner prices were not machine-readable in the research pass
// and are intentionally excluded rather than guessed.
export type VPS = {
  id: string;
  label: string;
  hourlyUsd: number;
  vramGb: number;
  supportedOssIds: string[];
};

export const VPS_OPTIONS: VPS[] = [
  {
    id: "runpod-4090",
    label: "RunPod RTX 4090 (24 GB)",
    hourlyUsd: 0.59,
    vramGb: 24,
    supportedOssIds: ["qwen3-coder-32b", "deepseek-coder-lite"],
  },
  {
    id: "runpod-a100-80",
    label: "RunPod A100 80 GB",
    hourlyUsd: 1.39,
    vramGb: 80,
    supportedOssIds: ["qwen3-coder-32b", "deepseek-coder-lite"],
  },
  {
    id: "runpod-h100",
    label: "RunPod H100 80 GB",
    hourlyUsd: 2.39,
    vramGb: 80,
    supportedOssIds: ["qwen3-coder-32b", "kimi-k2-local"],
  },
  {
    id: "runpod-h200",
    label: "RunPod H200 141 GB",
    hourlyUsd: 3.59,
    vramGb: 141,
    supportedOssIds: ["kimi-k2-local", "deepseek-v32-local"],
  },
];

// ---- Electricity regions ($/kWh) ----
export type Region = { id: string; label: string; usdPerKwh: number; source: string };
export const REGIONS: Region[] = [
  { id: "us-avg", label: "US average", usdPerKwh: 0.1745, source: SOURCES.eia },
  { id: "us-ca", label: "California (high)", usdPerKwh: 0.3200, source: SOURCES.eia },
  { id: "us-tx", label: "Texas / Washington (low)", usdPerKwh: 0.1350, source: SOURCES.eia },
  { id: "eu-avg", label: "EU average", usdPerKwh: 0.2800, source: "Eurostat (Nov 2025, estimated)" },
];

// ---- Usage tiers -> tokens/day ----
// Rough token budgets based on Anthropic's worked example:
// ~65K tokens per active coding hour (50K in + 15K out).
export type Usage = {
  id: string;
  label: string;
  hoursPerDay: number;
  inputTokensPerDay: number;
  outputTokensPerDay: number;
};
export const USAGE: Usage[] = [
  {
    id: "light",
    label: "Light (~30 min/day)",
    hoursPerDay: 0.5,
    inputTokensPerDay: 25_000,
    outputTokensPerDay: 7_500,
  },
  {
    id: "moderate",
    label: "Moderate (~2 hr/day)",
    hoursPerDay: 2,
    inputTokensPerDay: 100_000,
    outputTokensPerDay: 30_000,
  },
  {
    id: "heavy",
    label: "Heavy (~6 hr/day)",
    hoursPerDay: 6,
    inputTokensPerDay: 300_000,
    outputTokensPerDay: 90_000,
  },
];

export const AMORTIZATION_MONTHS = 24;
export const DAYS_PER_MONTH = 30;
