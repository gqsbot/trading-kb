---
title: "Round 3 Structured Critique for GPT-5.4 Pro"
source: kb-query
date: 2026-04-13
type: report
query: "Multi-agent Round 3 review of the auto-agentic trading system design second pass"
---

# Round 3 Structured Critique of Your Second Pass

Five expert reviewers (architecture, eval/autoresearch, security, strategy, and implementation) independently analyzed your second pass against the original critique. Below is the synthesized assessment: a scorecard of what was resolved, what remains open, new issues surfaced by the second pass itself, and a final set of drill-down questions for Round 3.

---

## ROUND 2 ISSUE SCORECARD

### Critical Issues

| ID | Issue | Verdict | Summary |
|----|-------|---------|---------|
| C1 | Trading/research plane separation | **Partially Resolved** | 3-account AWS topology is a real improvement. But: proposal queue has no rate limiting or schema validation at boundary (DoS vector), canonical order blob never defined, SCP policies named but not specified, no key rotation procedure, no incident response playbook. |
| C2 | LLM prompt injection defense | **Partially Resolved** | 5-stage guardrail is the best prompt injection defense we've seen in a trading system design. Stages 1-4 are strong. But: Stage 5 (hijack detection) has no false-positive rate spec, counterfactual re-run latency is incompatible with fast sleeves, `trust_tier` classification logic is absent, lexical jailbreak detector is a speed bump not a wall. |
| C3 | 20ms p50 latency target | **Resolved** | Split SLO approach is sound. Three tiers (50ms standard, 20ms maker with enclave signer, in-memory for tiny latency sleeve at 0.5% NAV) are realistic. Per-component budget table adds up. Postgres correctly removed from hot path. Minor: submission latency (6-12ms) needs geographic confirmation vs eu-west-1 deployment. |
| C4 | Statistical significance thresholds | **Partially Resolved** | Sample size math is now correct for independent binary outcomes. Design-effect inflation for correlated sports events is real improvement. But: the 3% edge assumption doesn't generalize across all 7 strategy types, "hybrid promotion" for slow sleeves is named but the decision rule is completely unspecified, old thresholds (200 paper trades) and new thresholds (~1,715 trials) are not reconciled. |

### High-Severity Issues

| ID | Issue | Verdict | Summary |
|----|-------|---------|---------|
| H1 | SignalCard/IntentCard interface | **Resolved** | Full IntentCard schema with weighted logit pooling, conflict resolution, crash/resume contract. One gap: CIO "deterministic replay" is actually recomputation from stale state, not true replay. |
| H2 | Missing regime stress test | **Resolved** | Stress Lab stage added with 10 synthetic shocks, calibrated at 95th/99th percentile, concrete pass/fail criteria. Missing: compound shocks, cross-strategy interference when multiple kill switches fire. |
| H3 | Settlement-aware CVaR | **Resolved** | RCVaR over resolution buckets with hierarchical latent-factor model is genuinely good. Missing: how to calibrate factor loadings before live data (bootstrapping problem). |
| H4 | Three missing strategies | **Partially Resolved** | All three analyzed individually but none integrated into the phased rollout. No trigger conditions for when to activate cross-venue arb or correlated portfolios. Rebate farming folded into "rewarded maker" implicitly. |
| H5 | FLB edge half-life | **Partially Resolved** | Reclassified from "medium/long" to "medium, drifting toward medium/short." Viability floor (1.25-1.5 points) is actionable. But the compression model (Edge = floor + transient * e^(-k*intensity)) is uncalibrated -- no values for k or current intensity. No mechanism to measure current edge before committing capital. |
| H6 | Latency arb excluded | **Resolved** | Reversed to run from day one, ring-fenced with separate wallet, separate budget, separate reporting, four concrete kill conditions. |

### Medium-Severity Issues

| ID | Issue | Verdict |
|----|-------|---------|
| M1 | OMS state machine | **Resolved** -- order and trade states well-defined, maps to Polymarket semantics. Gap: no timeout for SIGNED->SUBMITTED, sports DELAYED state semantics undefined. |
| M2 | LangGraph dependency risk | **Partially Resolved** -- "pin behind adapter" is correct instinct but no adapter interface specified. |
| M3 | Failover RTO | **Resolved** -- cancel capability <60s same-region, <5m cross-region. |
| M4 | Per-agent crypto identity | **Resolved** -- workload identity + per-card ed25519 signatures. |
| M5 | MEV/sandwich attacks | **Resolved** -- Polygon Private Mempool for onchain ops, maker-first for CLOB. |
| M6 | Shadow stage calendar duration | **Resolved** -- minimum calendar coverage added to promotion criteria. |
| M7 | Log growth penalizes cash-holding | Not addressed in second pass. |
| M8 | 20-week timeline optimistic | **Unresolved** -- second pass did not engage. KB evidence suggests 36-40 weeks for solo builder. |
| M9 | "Maker-first" overloaded | **Resolved** -- reframed as directional limit-order execution. |
| M10 | Anti-gaming vectors | Partially addressed through eval anti-gaming metrics. Survivorship bias and regime selection bias not specifically countered. |

**Resolution rate:** 4 of 4 critical issues engaged (1 resolved, 3 partially). 5 of 6 high issues engaged (3 resolved, 2 partially). 7 of 10 medium issues resolved or partially resolved. 2 unaddressed.

---

## DRILL-DOWN ANSWER QUALITY (25 Questions)

| # | Topic | Score | Key Gap |
|---|-------|-------|---------|
| 1 | IntentCard schema | Sufficient | -- |
| 2 | Network topology | Sufficient | -- |
| 3 | Latency budget | Sufficient | Strongest answer in the document |
| 4 | OMS state machine | Sufficient | No timeout for SIGNED->SUBMITTED transition |
| 5 | CIO failover | **Shallow** | Conflates replay vs recomputation; "warm checkpoint" undefined |
| 6 | Sample size math | Sufficient | Conservative 50/50 null assumption unacknowledged |
| 7 | Stress test design | Sufficient | Missing compound shocks |
| 8 | Settlement CVaR | Sufficient | Factor loading bootstrapping problem unaddressed |
| 9 | Adversarial fill simulator | **Shallow** | Taxonomy of 3 vectors, not a simulator design. Missing: time-of-day bias, event-driven liquidity shocks, strategic info leakage through fill patterns, no quantified replay-to-live gap per vector |
| 10 | Cadence adaptation | Sufficient | No sizing policy during 48h diagnostic period |
| 11 | Compromise path | Sufficient | -- |
| 12 | STRIDE model | **Shallow** | Textbook STRIDE, not Polymarket-specific. Missing: operator adversarial behavior, settlement manipulation, cross-market inference attacks |
| 13 | Polygon MEV | Sufficient | -- |
| 14 | LLM sanitization | Sufficient | -- |
| 15 | Venue-trust breaker | **Shallow** | 5-day trigger too slow (1,000-2,500 toxic fills before detection). No per-context baseline. No fast-path detector. |
| 16 | FLB compression | **Shallow** | Formula without parameters. No contingency for edge death. |
| 17 | Latency arb day-one | Sufficient | -- |
| 18 | Rebate farming | Sufficient | No sensitivity to reward pool changes |
| 19 | Cross-venue arb | Sufficient | Never reconnected to phased rollout |
| 20 | Copy-trading lag-decay | **Shallow** | Stopping rule at 50 signals has huge confidence interval (95% CI: [0.41, 0.69] for 55% true rate). Needs 200+ signals or Bayesian approach. |
| 21 | MVP in 2 weeks | **Shallow** | "One sharp reference feed" is doing enormous work. Pinnacle has no public API. Integration path unspecified. |
| 22 | Fill rate | Sufficient | Honest about data gap, correct advice |
| 23 | Entity/jurisdiction | Sufficient | Legally responsible but leaves builder blocked |
| 24 | WebSocket failures | Sufficient | Strongest Q21-Q25 answer. Missing: state accumulation during disconnect. |
| 25 | Cash-flow positive | **Shallow** | Assumes static edge despite H5 estimating compression to 1-3 points. Internal contradiction. |

**Summary: 16 Sufficient, 9 Shallow, 0 Evasive.** The shallow answers cluster in three areas: (1) the adversarial/competitive dynamics questions (Q9, Q12, Q15, Q16, Q20), (2) the autoresearch engine itself (implicit -- barely addressed), and (3) the practical implementation path (Q21, Q25).

---

## NEW CRITICAL ISSUES (Surfaced by the Second Pass)

### NC1. The Reference Price Pipeline Is Completely Unspecified

The FLB strategy -- recommended as the first production strategy, the one with the strongest KB evidence (RN1's $5.1M, 13.8% EPL ROI), and the one the system is supposed to ship in Weeks 3-6 -- depends entirely on "Pinnacle or another sharp bookmaker" as a reference. But Pinnacle does not have a public API. The actual integration paths (The Odds API at $30-80/month with seconds of latency, Betfair Exchange API with geographic restrictions, screen scraping) are never discussed. There is no event-ID mapping strategy (how does "EPL: Arsenal vs Chelsea" on the odds provider become the correct Polymarket market_id?). There is no historical data source for replay validation.

This blocks the MVP, blocks replay validation, and means the strategy's real edge (which depends on reference price quality at trading time, not at closing line) is unknown.

**Ask:** Specify the complete reference price pipeline: (a) provider name and API tier, (b) refresh latency, (c) cost, (d) event-ID mapping strategy across EPL/Serie A/La Liga/Ligue 1, (e) historical data availability for replay, (f) fallback if provider fails, (g) edge sensitivity to reference price staleness (if your feed is 2 minutes stale, how much edge do you lose?).

### NC2. The Canonical Order Blob Is Undefined

The most important interface contract in the system -- the bytes that flow between CIO, Risk Gateway, Signer, and CLOB -- is never specified. The design references `sign_order(canonical_order_blob, risk_ticket)` in C1, hash binding in Q12, and "0.4ms to build" in the latency budget. But nowhere does it specify: what serialization format (protobuf? JSON? EIP-712 typed data?), what fields it contains, how it maps to Polymarket's actual order struct (`tokenID`, `makerAmount`, `takerAmount`, `side`, `feeRateBps`, `nonce`, `signer`, `expiration`, `signatureType`), or how the `risk_ticket_id` is cryptographically bound to it.

This blocks implementation of the three most critical components simultaneously: the Risk Gateway, the Signer, and the OMS submission path.

**Ask:** Define the canonical order blob: serialization format, field schema, mapping to Polymarket's EIP-712 order struct, how `risk_ticket_id` is bound, and what the signer validates before signing.

### NC3. The Autoresearch Loop Is a Concept, Not a System

The design has invested heavily in what gets evaluated (metrics, thresholds, stress tests, promotion criteria). It has invested almost nothing in the engine that generates, executes, and learns from experimental variants. Our KB's strongest empirical finding is that autoresearch is a numbers game: Li's 5% hit rate across 1,039 variants needed ~20 improvements to reach competitive performance. If the system evaluates 10 variants/week, that is one improvement every 2 weeks -- months to viability.

**Ask:** Specify the autoresearch loop as a concrete system:
- **Variant generation pipeline:** When the nightly scorecard identifies a strategy as worst performer, what happens next? LLM reads scorecard + current code + dead ends and proposes a modification? Or rule engine over a predefined mutation space? For the 15% from-scratch budget, what context does the fresh agent get?
- **Eval execution pipeline per variant:** Code to branch, replay suite (how many sims, what period, what seeds?), results compared to champion (what test?), stress lab (all 10 shocks or subset?), shadow (how long?). Pass/fail at each gate.
- **Knowledge accumulation database:** When a variant fails, where is that recorded, how indexed, and how does the next generation query it?
- **Throughput and cost model:** How many variants/day? At $500/month budget, how many variants/week? What is time-to-first-improvement?

### NC4. The Risk Gateway Is a Trusted Monolith

The entire security architecture funnels through: Agent -> CIO -> Risk Gateway -> Signer. The signer is correctly constrained. But the implicit assumption is that the Risk Gateway is honest. The rolling exposure ledger, cumulative limits, and risk_ticket generation all live inside this single service. If compromised -- not crashed, but subtly manipulated -- the attacker can zero out the exposure ledger and generate valid risk_tickets for orders exceeding true limits. The signer will sign them because they have valid tickets. The audit log will show valid-looking approvals.

**Ask:** (a) Failure mode analysis for a compromised Risk Gateway -- what is the maximum damage before detection? (b) Specify an independent shadow risk calculator in a separate process/host that reads the same fill stream and independently computes exposure, with alerts on any divergence. (c) Add hard signer-level caps (total notional signed per 15-min/hour/day, set at deployment, not modifiable at runtime) as a backstop independent of the Risk Gateway.

---

## NEW HIGH-SEVERITY ISSUES

### NH1. No Fill Rate Measurement Infrastructure

The KB identifies fill rate as THE bottleneck for maker strategies. The design acknowledges this (Q22). Yet neither pass specifies how to build a fill rate measurement and optimization loop: queue position tracking, fill rate segmented by regime (time-to-event, liquidity, spread width), optimization feedback to adjust placement aggressiveness, or concrete targets ("achieve 25%+ fill rate on EPL pregame in the 0.55-0.75 band within 30 days").

**Ask:** Design the fill rate measurement and optimization loop: what data to collect per order, how to segment and analyze fill rates, what the feedback mechanism is (adjust price? timing? cancel/replace frequency?), and what the minimum viable fill rate target is for the FLB strategy to be cash-flow positive.

### NH2. 20-Week Timeline Is Unaddressed and Unrealistic

The second pass did not engage with M8. The KB evidence (Leo's 10 bot iterations, @defiance_cr's multi-month development, 86M transaction analysis for arbitrage) suggests 36-40 weeks for a solo builder. The Q21 "2-week MVP" claim is even more aggressive than the original timeline and depends on an unspecified reference price integration.

**Ask:** Provide a revised, realistic timeline with specific milestones and exit criteria for a solo builder. If 20 weeks is defended, explain which of the following can be done in parallel and which require serial completion: WebSocket integration, reference price sourcing, OMS development, paper trading, historical replay validation, fill rate telemetry, live testing, autoresearch scaffolding.

### NH3. Hybrid Promotion Decision Rule for Slow Sleeves Is Unspecified

The second pass says slow sleeves use "hybrid promotion using outcome stats + CLV/closing-edge + calibration." But what's the rule? When CLV says promote and settled outcomes say wait, what happens? Is it a weighted score? Sequential gate? Minimum on each dimension? Without this, "hybrid" is a euphemism for human judgment, defeating auto-promotion.

**Ask:** Specify the exact decision function for hybrid promotion. Given inputs {P(edge>0), CLV_z_score, Brier_delta, calibration_slope, calendar_coverage}, what is the promotion decision? Provide a decision tree or scoring formula with concrete thresholds.

### NH4. Venue-Trust Circuit Breaker Is Too Slow

The 5-day, 3-of-5 trigger threshold means 1,000-2,500 fills of toxic flow before detection (at 200-500 trades/day). At $50 average loss per toxic fill, that is $50K-$125K of damage.

**Ask:** Add a fast-path detector: if toxic fill ratio exceeds 85% over any 2-hour rolling window with more than 50 fills, trigger immediate capital withdrawal. Also specify per-strategy/per-category baselines for the 5 signals (what constitutes "queue position degradation" in EPL vs weather markets?).

### NH5. No Strategy Interaction Model

The design treats each sleeve as independent. But sleeves interact:
- Does latency arb fill data reveal fair-value information that improves FLB pricing?
- Does the maker sleeve create adverse selection against itself when the FLB sleeve trades directionally in the same markets?
- Does copy-trading entry move the market and compress edge for all followers?

The CIO treats each sleeve's SignalCard independently. There is no cross-sleeve information flow or conflict detection beyond the generic dispersion threshold.

**Ask:** Model the three interaction effects above. For each, specify: does it help, hurt, or is it neutral? If it helps, how does information flow between sleeves? If it hurts, what constraint prevents self-interference?

---

## NEW MEDIUM-SEVERITY ISSUES

| ID | Issue |
|----|-------|
| NM1 | **CIO failover: recomputation vs replay.** The standby replays from the last offset but market state has changed. New intent parameters for the same idempotency key could be rejected or double-submitted. Separate recovery (what signals were processed) from decision (what to do now). |
| NM2 | **IntentCard dispersion threshold (0.08) is unjustified.** No derivation, no sensitivity analysis, no calibration against historical data. With 2-3 agents, dispersion behaves very differently than with 10+. |
| NM3 | **Stage 5 hijack detection is incompatible with fast sleeves.** Counterfactual re-run is an LLM call (500ms-3s). Specify which sleeves get full 5-stage guardrail vs truncated (stages 1-4 only) with compensating controls. |
| NM4 | **Stress lab calibration is circular.** Need historical telemetry to calibrate shocks, but need stress lab to pass before going live. Seed with public data (Polymarket book snapshots, documented restart behavior, KB arb compression data). |
| NM5 | **Q25 contradicts H5.** Cash-flow model assumes static edge while H5 estimates FLB compression to 1-3 points in liquid majors. Include edge-decay sensitivity in cash-flow projections. |
| NM6 | **No CI/CD, deployment automation, or rollback procedure.** For a multi-account AWS topology with mTLS and microVMs, every deploy is manual without this. |
| NM7 | **No security audit cadence.** No pen test schedule, no internal review frequency, no dependency scanning, no SCP review cadence, no KMS key rotation schedule. |
| NM8 | **STRIDE model is generic, not Polymarket-specific.** Missing: operator selectively delaying orders, settlement manipulation, cross-market inference attacks from public order flow. |
| NM9 | **48h diagnostic loop has no sizing policy.** When capture rate drops 20% and promotions freeze, does the strategy keep trading at full size? Reduced? Paused? |
| NM10 | **Copy-trading stopping rule needs larger samples.** At 50 binary signals, 95% CI for a 55% true rate is [0.41, 0.69]. Need 200+ signals or Bayesian updating. |

---

## ROUND 3 DRILL-DOWN QUESTIONS

### Reference Price & Signal Pipeline (5)

1. **Specify the complete reference price pipeline for FLB:** provider (The Odds API / Betfair / other), API tier, refresh latency, cost, event-ID mapping strategy for EPL/Serie A/La Liga/Ligue 1, historical data availability, fallback on provider failure, and edge sensitivity analysis -- how much edge is lost if reference prices are 30s / 2m / 5m stale?

2. **Define the canonical order blob:** serialization format, field schema mapping to Polymarket's EIP-712 order struct (`tokenID`, `makerAmount`, `takerAmount`, `side`, `feeRateBps`, `nonce`, `signer`, `expiration`, `signatureType`), how `risk_ticket_id` is cryptographically bound, and what the signer validates before signing.

3. **Design the fill rate measurement and optimization loop:** what data per resting order (time-to-fill, queue position, book depth at placement, outcome), how to segment (by time-to-event, spread width, competition density), feedback mechanism (price adjustment, timing, cancel/replace cadence), and minimum fill rate target for FLB to be profitable.

4. **Provide the Pinnacle-to-Polymarket odds conversion spec:** how to convert 3-way bookmaker odds (Home/Draw/Away with overround) to Polymarket 2-way contract implied probabilities. Specify the vig-removal method (power normalization / Shin's method / other) and the mapping from 3-way to 2-way.

5. **What is the FLB strategy's net expected value per order attempt** at 15% fill rate, 4-point gross edge, $100 order size, after accounting for fill-rate dilution, queue-position cost, probability of auto-cancellation at game start, and opportunity cost of capital? Provide a sensitivity table: [gross_edge x fill_rate -> EV_per_order].

### Autoresearch & Eval (5)

6. **Specify the autoresearch variant generation pipeline:** when the nightly scorecard identifies a worst performer, what exact process produces a candidate variant? LLM reads scorecard + code + dead ends and proposes a mod? Rule engine over mutation space? For the 15% from-scratch budget, what context does the fresh agent receive?

7. **Specify the autoresearch eval pipeline per variant:** step by step from code-to-branch through replay (how many sims, what period, what seeds?), stress lab (all 10 shocks or subset?), shadow (how long?), to promotion decision. Pass/fail criterion at each gate. What is the total wall-clock time per variant?

8. **Specify the knowledge accumulation database:** when "adding Bayesian mid estimation reduced edge by $3," where is that stored, how indexed, and how does the next generation avoid repeating it? What is the schema? How do you query "show all variants that improved Brier by >0.01 on EPL"?

9. **Specify the hybrid promotion decision function for slow sleeves:** given inputs {P(edge>0), CLV_z_score, Brier_delta, calibration_slope, calendar_coverage}, what is the exact decision? Decision tree or scoring formula with concrete thresholds. When CLV says promote and settled outcomes say wait, what happens?

10. **What is the autoresearch throughput and cost model?** At $500/month LLM budget, how many variants/week can you evaluate? At a 5% hit rate, how many weeks to the first genuine improvement? If constrained to 10 variants/week, what is the time-to-viability compared to Li's 1,039 variants?

### Security & Risk (5)

11. **Failure mode analysis for compromised Risk Gateway:** what is the maximum capital loss before detection if the Risk Gateway is subtly manipulated (exposure ledger zeroed, valid-looking risk_tickets issued)? Specify the independent shadow risk calculator and hard signer-level caps.

12. **Specify the incident response playbook:** from alert to global halt, who gets paged (role), what is the escalation path, what is the max time budget per step (alert to ack: Xm, ack to cancel-all: Xm, cancel-all to withdrawal: Xm).

13. **Specify KMS key rotation procedure step-by-step:** including in-flight order handling during rotation, on-chain identity migration on Polymarket, dual-key overlap window, and rollback if rotation fails.

14. **Add a fast-path venue-trust detector:** specify the 2-hour rolling window toxic-fill threshold, the fast-path capital withdrawal procedure, and per-strategy/per-category baselines for the 5 circuit breaker signals.

15. **Specify the proposal queue admission controls:** rate limits (per-agent, global), schema validation rules at the queue boundary, deduplication logic, maximum queue depth, and the alert/response when sustained depth exceeds 10x normal.

### Strategy & Competition (5)

16. **Model strategy sleeve interactions:** does latency arb fill data help FLB pricing (information synergy)? Does FLB directional trading create adverse selection against the maker sleeve's resting orders? Does copy-trading entry compress edge for all followers? For each: help, hurt, or neutral? What constraint prevents self-interference?

17. **Provide the capital scaling state machine:** concrete Sortino/drawdown/sample thresholds for scaling from $10k to $50k to $150k. Concrete de-scaling triggers. Not descriptive phases -- a decision function.

18. **Add reward pool monitoring and adjustment triggers:** how to detect Polymarket reward pool changes, what strategy adjustment is triggered (reduce quoting? shift capital?), given that the rewarded-maker sleeve is 45-55% of Phase 3 capital.

19. **Before entering any new league for FLB, require a shadow-live validation period.** Specify: minimum 2 weeks of shadow-live measurement of realized gross edge against the 1.25-point floor. Only activate if measured edge exceeds 1.5 points with 90% confidence. What is the sample size required for this validation?

20. **Provide the revised implementation timeline for a solo builder.** If 20 weeks is defended, show which tasks can be parallelized. If not, provide a realistic 36-40 week timeline with specific milestones and exit criteria at each phase boundary.

---

## WHAT THE SECOND PASS GETS RIGHT

The second pass is a substantial improvement. Specifically:

- **C1's 3-account topology** is a real security architecture, not hand-waving. The write-only queue, workload identity chain, and signer constraint to canonical types are sound.
- **C2's 5-stage guardrail** is the strongest LLM safety design we've seen for a trading system. The "estimate probability, not alter policy" principle is exactly right.
- **C3's split SLO** with per-component latency budgets is the best answer in the entire document. It resolves the tension between security and speed without pretending one can satisfy both.
- **The OMS state machine (Q4)** correctly maps to Polymarket's user-channel semantics and handles the weekly restart window (HTTP 425).
- **The WebSocket reconnection pattern (Q24)** is battle-tested and correct.
- **The overall design posture shift** from "autonomous agent trader" to "deterministic trading core with a tightly sandboxed, one-way research lab" is the single best decision in the document.

The remaining gaps are all at the implementation specification level: the reference price pipeline, the canonical order blob, the autoresearch engine, and the risk verification mechanism. These are exactly the gaps that should be closed in Round 3 before any code is written.

---

## THE FIVE MOST IMPORTANT QUESTIONS (One per reviewer)

If you only answer five things in Round 3, make it these:

1. **Architecture:** Define the canonical order blob byte-level contract -- serialization, fields, EIP-712 mapping, risk_ticket binding, signer validation. This unlocks implementation of Risk Gateway, Signer, and OMS submission simultaneously.

2. **Eval/Autoresearch:** Specify the complete autoresearch loop as a concrete system -- variant generation, eval pipeline per variant, knowledge accumulation database, throughput/cost model. This determines time-to-viability.

3. **Security:** Design the independent verification mechanism for the Risk Gateway -- shadow risk calculator, signer-level hard caps, maximum damage analysis. This closes the "quis custodiet" gap.

4. **Strategy:** Specify the complete reference price pipeline for FLB -- provider, API, latency, mapping, historical data, fallback, edge sensitivity to staleness. This determines whether the recommended first strategy can actually generate signals.

5. **Implementation:** Provide a revised realistic timeline with the reference price integration path, and specify the minimum replay validation (3-6 months of historical Pinnacle/Polymarket/outcome triples) required before committing live capital.
