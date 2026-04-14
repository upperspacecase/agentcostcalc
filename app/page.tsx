"use client";

import { useMemo, useState } from "react";
import {
  API_MODELS,
  HARDWARE,
  OSS_MODELS,
  REGIONS,
  USAGE,
  VPS_OPTIONS,
  SOURCES,
} from "@/lib/data";
import { calcAll, formatUsd, DEFAULT_SELECTION, Selection } from "@/lib/calc";

type OptionCellProps = {
  label: string;
  active: boolean;
  onClick: () => void;
  sub?: string;
};

function OptionCell({ label, active, onClick, sub }: OptionCellProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "group flex flex-col items-start text-left px-4 py-3 rounded-md border transition-all",
        "cursor-pointer select-none",
        active
          ? "bg-accent/10 border-accent text-foreground"
          : "bg-surface border-border text-muted hover:text-foreground hover:border-surface-2",
      ].join(" ")}
    >
      <span className="text-sm font-medium leading-tight">{label}</span>
      {sub && <span className="text-xs mt-0.5 opacity-70">{sub}</span>}
    </button>
  );
}

export default function Home() {
  const [sel, setSel] = useState<Selection>(DEFAULT_SELECTION);

  const results = useMemo(() => calcAll(sel), [sel]);

  const update = (patch: Partial<Selection>) =>
    setSel((prev) => ({ ...prev, ...patch }));

  const sortedResults = [results.api, results.local, results.vps];
  const cheapestMonthly = Math.min(
    ...sortedResults
      .filter((r) => !r.notAvailableReason)
      .map((r) => r.monthlyUsd),
  );
  const highestQuality = Math.max(...sortedResults.map((r) => r.qualityScore));

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero */}
      <header className="px-6 md:px-10 pt-10 pb-6 max-w-6xl mx-auto w-full">
        <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-muted mb-6">
          <span className="inline-block w-2 h-2 rounded-full bg-accent animate-pulse" />
          Live prices · real benchmarks · no signup
        </div>
        <h1 className="text-4xl md:text-6xl font-semibold tracking-tight leading-[1.05]">
          Your $200 Cursor bill vs.
          <br />
          $6 of electricity.
        </h1>
        <p className="text-muted text-lg md:text-xl mt-5 max-w-2xl">
          In 10 seconds, find out if self-hosting Kimi or Qwen saves you $180/mo
          without tanking your SWE-bench score.
        </p>
      </header>

      {/* Inputs */}
      <section className="px-6 md:px-10 max-w-6xl mx-auto w-full space-y-5">
        <InputRow label="Usage">
          {USAGE.map((u) => (
            <OptionCell
              key={u.id}
              label={u.label}
              active={sel.usageId === u.id}
              onClick={() => update({ usageId: u.id })}
            />
          ))}
        </InputRow>

        <InputRow label="Mac you already own">
          {HARDWARE.map((h) => (
            <OptionCell
              key={h.id}
              label={h.label}
              sub={
                h.priceUsdIfBuyingNew
                  ? `$${h.priceUsdIfBuyingNew.toLocaleString()} new · ${h.ramGb} GB`
                  : ""
              }
              active={sel.hardwareId === h.id}
              onClick={() => update({ hardwareId: h.id })}
            />
          ))}
        </InputRow>

        <InputRow label="Electricity region">
          {REGIONS.map((r) => (
            <OptionCell
              key={r.id}
              label={r.label}
              sub={`$${r.usdPerKwh.toFixed(2)}/kWh`}
              active={sel.regionId === r.id}
              onClick={() => update({ regionId: r.id })}
            />
          ))}
        </InputRow>
      </section>

      {/* Results */}
      <section className="px-6 md:px-10 py-10 max-w-6xl mx-auto w-full">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <ResultCard
            title="API"
            subtitle="Claude Code / Cursor / ChatGPT"
            monthlyUsd={results.api.monthlyUsd}
            modelName={results.api.modelName}
            qualityScore={results.api.qualityScore}
            qualityBasis={results.api.qualityBasis}
            isCheapest={results.api.monthlyUsd === cheapestMonthly}
            isBestQuality={results.api.qualityScore === highestQuality}
            breakdown={results.api.breakdown}
            sourceUrl={SOURCES.anthropic}
          >
            <ModelPicker
              value={sel.apiModelId}
              onChange={(id) => update({ apiModelId: id })}
            />
          </ResultCard>

          <ResultCard
            title="Local Mac"
            subtitle="OSS model on your machine"
            monthlyUsd={results.local.monthlyUsd}
            modelName={results.local.modelName}
            qualityScore={results.local.qualityScore}
            qualityBasis={results.local.qualityBasis}
            notAvailableReason={results.local.notAvailableReason}
            isCheapest={
              !results.local.notAvailableReason &&
              results.local.monthlyUsd === cheapestMonthly
            }
            isBestQuality={
              !results.local.notAvailableReason &&
              results.local.qualityScore === highestQuality
            }
            breakdown={results.local.breakdown}
            sourceUrl={SOURCES.swebench}
          />

          <ResultCard
            title="VPS GPU"
            subtitle="RunPod, start/stop"
            monthlyUsd={results.vps.monthlyUsd}
            modelName={results.vps.modelName}
            qualityScore={results.vps.qualityScore}
            qualityBasis={results.vps.qualityBasis}
            isCheapest={results.vps.monthlyUsd === cheapestMonthly}
            isBestQuality={results.vps.qualityScore === highestQuality}
            breakdown={results.vps.breakdown}
            sourceUrl={SOURCES.runpod}
          >
            <VpsPicker
              value={sel.vpsId}
              onChange={(id) => update({ vpsId: id })}
            />
          </ResultCard>
        </div>

        <EmailCapture />

        <p className="text-xs text-muted mt-6 max-w-3xl leading-relaxed">
          Token budgets per usage tier are estimates based on Anthropic&apos;s worked example of
          ~65k tokens per active coding hour. Mac wattages are community-benchmark averages, not
          Apple-published numbers. Prices from primary provider pages, fetched 2026-04-14.
        </p>
      </section>

      {/* Footer */}
      <footer className="mt-auto px-6 md:px-10 py-8 border-t border-border max-w-6xl mx-auto w-full">
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
          <a href={SOURCES.anthropic} target="_blank" rel="noreferrer" className="hover:text-foreground">Anthropic pricing</a>
          <a href={SOURCES.openai} target="_blank" rel="noreferrer" className="hover:text-foreground">OpenAI pricing</a>
          <a href={SOURCES.swebench} target="_blank" rel="noreferrer" className="hover:text-foreground">SWE-bench</a>
          <a href={SOURCES.aider} target="_blank" rel="noreferrer" className="hover:text-foreground">Aider leaderboard</a>
          <a href={SOURCES.runpod} target="_blank" rel="noreferrer" className="hover:text-foreground">RunPod</a>
          <a href={SOURCES.eia} target="_blank" rel="noreferrer" className="hover:text-foreground">EIA electricity</a>
        </div>
        <p className="text-xs text-muted mt-4">Live prices, real benchmarks, no signup.</p>
      </footer>
    </div>
  );
}

function InputRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-xs uppercase tracking-widest text-muted mb-2">{label}</div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">{children}</div>
    </div>
  );
}

function ResultCard(props: {
  title: string;
  subtitle: string;
  monthlyUsd: number;
  modelName: string;
  qualityScore: number;
  qualityBasis: string;
  notAvailableReason?: string;
  isCheapest?: boolean;
  isBestQuality?: boolean;
  breakdown: { line: string; usd: number }[];
  sourceUrl: string;
  children?: React.ReactNode;
}) {
  const {
    title,
    subtitle,
    monthlyUsd,
    modelName,
    qualityScore,
    qualityBasis,
    notAvailableReason,
    isCheapest,
    isBestQuality,
    breakdown,
    sourceUrl,
    children,
  } = props;

  return (
    <div className="bg-surface border border-border rounded-lg p-5 flex flex-col">
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="text-xs uppercase tracking-widest text-muted">{title}</div>
          <div className="text-sm text-foreground/80 mt-0.5">{subtitle}</div>
        </div>
        <div className="flex gap-1">
          {isCheapest && !notAvailableReason && (
            <span className="text-[10px] uppercase tracking-wider px-2 py-1 rounded bg-accent/15 text-accent border border-accent/30">
              Cheapest
            </span>
          )}
          {isBestQuality && !notAvailableReason && (
            <span className="text-[10px] uppercase tracking-wider px-2 py-1 rounded bg-foreground/10 text-foreground border border-foreground/20">
              Best quality
            </span>
          )}
        </div>
      </div>

      {notAvailableReason ? (
        <div className="text-muted text-sm py-6">{notAvailableReason}</div>
      ) : (
        <>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-semibold text-foreground tracking-tight">
              {formatUsd(monthlyUsd)}
            </span>
            <span className="text-sm text-muted">/mo</span>
          </div>

          <div className="mt-4 flex items-center gap-3">
            <div className="flex-1 h-2 rounded-full bg-surface-2 overflow-hidden">
              <div
                className="h-full bg-accent transition-all"
                style={{ width: `${Math.min(qualityScore, 100)}%` }}
              />
            </div>
            <span className="tabular text-sm text-foreground">
              {qualityScore.toFixed(1)}
            </span>
          </div>
          <div className="text-xs text-muted mt-1">
            quality ({qualityBasis}){" "}
            <a href={sourceUrl} target="_blank" rel="noreferrer" className="underline hover:text-foreground">
              source
            </a>
          </div>

          <div className="text-sm mt-4 text-foreground/90">{modelName}</div>

          {children && <div className="mt-3">{children}</div>}

          {breakdown.length > 0 && (
            <details className="mt-4 text-xs text-muted">
              <summary className="cursor-pointer select-none hover:text-foreground">
                breakdown
              </summary>
              <ul className="mt-2 space-y-1">
                {breakdown.map((b, i) => (
                  <li key={i} className="flex justify-between gap-2">
                    <span>{b.line}</span>
                    <span className="tabular text-foreground/80">{formatUsd(b.usd)}</span>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </>
      )}
    </div>
  );
}

function ModelPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <label className="block">
      <span className="text-xs uppercase tracking-widest text-muted">Model</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full bg-surface-2 border border-border rounded px-2 py-1.5 text-sm text-foreground focus:outline-none focus:border-accent cursor-pointer"
      >
        {API_MODELS.map((m) => (
          <option key={m.id} value={m.id}>
            {m.name}
          </option>
        ))}
      </select>
    </label>
  );
}

function VpsPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <label className="block">
      <span className="text-xs uppercase tracking-widest text-muted">GPU</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full bg-surface-2 border border-border rounded px-2 py-1.5 text-sm text-foreground focus:outline-none focus:border-accent cursor-pointer"
      >
        {VPS_OPTIONS.map((v) => (
          <option key={v.id} value={v.id}>
            {v.label} · ${v.hourlyUsd}/hr
          </option>
        ))}
      </select>
    </label>
  );
}

void OSS_MODELS;

function EmailCapture() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("That doesn't look like a valid email.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) throw new Error("signup failed");
      setSubmitted(true);
    } catch {
      setError("Couldn't save that. Try again in a sec.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="mt-8 p-5 rounded-lg border border-accent/30 bg-accent/5 text-foreground">
        <p className="text-sm">
          Got it. I&apos;ll email you when a new OSS model beats Claude on SWE-bench.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-8 p-5 rounded-lg border border-border bg-surface flex flex-col sm:flex-row gap-3 items-start sm:items-center"
    >
      <div className="flex-1">
        <label className="block text-sm text-foreground font-medium">
          Email me when a new OSS model beats Claude on SWE-bench.
        </label>
        <p className="text-xs text-muted mt-1">
          One email per new top-scoring model. No drip sequence. Unsubscribe with any reply.
        </p>
      </div>
      <div className="flex gap-2 w-full sm:w-auto">
        <input
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setError("");
          }}
          placeholder="you@dev.com"
          required
          className="flex-1 sm:w-56 bg-surface-2 border border-border rounded px-3 py-2 text-sm text-foreground focus:outline-none focus:border-accent"
        />
        <button
          type="submit"
          disabled={submitting}
          className="px-4 py-2 rounded text-sm font-medium bg-accent text-background hover:bg-accent-hover transition-colors cursor-pointer disabled:opacity-50"
        >
          {submitting ? "…" : "Notify me"}
        </button>
      </div>
      {error && (
        <span className="text-xs text-red-400 w-full">{error}</span>
      )}
    </form>
  );
}
