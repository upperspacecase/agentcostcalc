## AgentCostCalc — Interaction Spec

### Inputs (all tap/click, no text fields)

1. **Usage** — 3 pills
   - Light (30 min/day coding agent usage)
   - Moderate (2 hr/day) [default]
   - Heavy (6 hr/day)

2. **Hardware you already own** — 4 cards
   - None / base laptop [default]
   - Mac 16-32 GB (M1/M2/M3/M4 Pro)
   - Mac 48-64 GB (M3/M4 Max)
   - Mac 96-128 GB (M3 Ultra / M4 Max)

3. **Electricity region** — 4 pills
   - US average [default]
   - California (high)
   - Texas / Washington (low)
   - EU average

4. **Hours/day** — optional override stepper (only shown if user toggles "custom")

### Output — three side-by-side setup cards

| Card | $/month | Quality (0-100) | Model | Breakeven vs API |
|------|---------|-----------------|-------|------------------|
| API (Claude Code / Cursor) | live | live | best coding model at price | n/a |
| Local Mac | live (0 if owned, amortized if buying) | live | best OSS model that fits RAM | months |
| VPS GPU | live | live | best OSS model on given GPU tier | months |

Each card clickable to expand: breakdown (compute, energy, hardware amortization, API tokens).

Each card has a secondary picker: tap to swap the model (e.g. switch Sonnet 4.6 → Opus 4.6 on API card) and see cost/quality change live.

### Layout

- Hero (one headline, one subhead, one CTA: "calculate my cost")
- Input strip (sticky on scroll)
- Three result cards (the main UI)
- Footer (3-5 text links)

No Remotion — the calculator IS the demo.
No waitlist gate — use immediately. Email capture is a passive footer input: "email me when new models launch."

### Quality score definition

Composite: 0.5 × Aider polyglot % + 0.5 × SWE-bench Verified %.
If only one benchmark exists for a model, use it alone and mark estimate.
