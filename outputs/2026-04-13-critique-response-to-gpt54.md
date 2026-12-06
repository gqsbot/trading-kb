---
title: "Structured Critique & Follow-Up Questions for GPT-5.4 Pro"
source: kb-query
date: 2026-04-13
type: report
query: "Multi-agent structured review of the auto-agentic trading system design"
---

# Structured Critique of Your Design Document

Five expert reviewers (architecture, eval/autoresearch, security, strategy, and practical launch) independently analyzed your design. Below is the synthesized critique organized by severity, followed by 25 drill-down questions where we need you to go deeper.

---

## CRITICAL ISSUES (Must resolve before implementation)

### C1. Trading/Research Plane Separation Is Aspirational, Not Enforced

You state "keep the trading plane and research plane physically and logically separate" but specify zero enforcement mechanisms. No VPC segmentation, no IAM policies, no mTLS between planes, no container runtime policies (gVisor/Kata/Firecracker) for the sandbox-swarm. The `sandbox-swarm` is described as "no access to keys" but with no mechanism preventing a compromised research container from probing the same network for the signer service.

**Ask:** Design the concrete network topology that enforces this separation. Specify: VPC boundaries, security groups, IAM roles per plane, container runtime for sandbox-swarm, and the exact API surface exposed between planes. What is the minimum set of controls that makes a research-plane compromise unable to escalate to signing authority?

### C2. LLM Prompt Injection Vector Is Completely Absent

Your system ingests market titles, descriptions, news headlines, and social media content — all of which flow through LLM agents that produce SignalCards. An adversarial market description could instruct the LLM to alter signal confidence, whitelist forbidden markets, or emit manipulated SignalCards. The design has no input sanitization, no output schema validation beyond field names, and no LLM output sandboxing.

**Ask:** Design an LLM output sanitization layer. Specifically: How do you validate that a SignalCard's `fair_prob` falls within [0,1], that `market_id` matches a whitelisted set, that `max_size` doesn't exceed policy limits, and that `evidence_refs` actually exist? How do you detect when an LLM's reasoning has been hijacked by adversarial input content?

### C3. 20ms p50 Latency Target Is Unrealistic with KMS Signing

Your latency budget for fast sleeves (20ms p50 signal → signed order) must cover: Redis read (0.2-0.5ms), risk checks against Postgres (1-10ms under load), KMS/HSM signing (5-15ms per call), and payload serialization. KMS signing alone can consume the entire budget. The only way to hit 20ms is in-memory key signing, which your own security section discourages.

**Ask:** Reconcile the latency target with the security model. Options: (a) relax to 50ms p50, (b) specify a split hot/cold wallet where the hot wallet uses in-memory signing with a low balance cap, (c) use local KMS caching. Show the latency budget breakdown per component for each option with realistic numbers.

### C4. Statistical Significance Thresholds Are Too Loose for Auto-Promotion

200 paper trades with P(candidate > control) > 0.80 gives a standard error on win rate of ~3.5 percentage points. That barely distinguishes 55% true win rate from 50%. The 0.80 posterior threshold means you accept a 20% chance the candidate is actually worse. For auto-promotion into live capital, this is too loose. 50 resolved markets for sports is even more concerning — you cannot reliably detect a Brier score improvement below 0.03 at that sample size.

**Ask:** Recalibrate the thresholds. Given a true edge of 2-5% (typical for prediction markets), what sample sizes do you actually need for 80% statistical power? What posterior threshold should auto-promotion use? Show the math for both fast sleeves (binary outcomes, many trades) and sports events (binary outcomes, few events, correlated within leagues).

---

## HIGH-SEVERITY ISSUES

### H1. SignalCard/IntentCard Interface Is Underspecified

SignalCard fields are listed but IntentCard is never defined. There is no protocol for: how SignalCards aggregate into IntentCards, conflict resolution when agents disagree on the same market, priority logic, or CIO crash recovery for partially-emitted IntentCards. This is the most important interface contract in the system.

**Ask:** Define the full IntentCard schema, the aggregation protocol from SignalCards → IntentCards, the conflict resolution policy, and the CIO crash/resume contract. What happens if two agents emit contradictory SignalCards for the same market within the same cycle?

### H2. Missing Regime-Conditioned Stress Test in Eval Pipeline

The three-stage pipeline (replay → shadow → capped live) only evaluates on regimes that happened to occur in the evaluation window. ATLAS's PRISM data proves this matters: COVID cohort kept 0/3 modifications because crashes were too fast. The pipeline lacks synthetic regime-injection tests (sudden liquidity withdrawal, fee change, settlement dispute) between replay and shadow.

**Ask:** Design the regime stress-test stage. What synthetic shocks should be injected? How do you calibrate their severity? What is the pass/fail criteria — strategy must not lose more than X% under any single synthetic shock?

### H3. Resolution-Based Strategies Have Hidden Tail Risk

A sports-favorite portfolio with 30 open positions shows excellent log growth and Sortino for weeks on daily marks. But correlated resolution losses on a single weekend (e.g., multiple league favorites lose simultaneously) can wipe the gains. Sortino computed on daily marks won't capture this because marks are smooth until settlement.

**Ask:** Design a settlement-aware CVaR metric for a portfolio of 30 correlated binary prediction markets with staggered resolution dates. How do you model the correlation structure between, say, EPL, Serie A, and La Liga favorites resolving on the same weekend?

### H4. Three Missing Strategies with Real Edges

Your document misses:

1. **Liquidity provision with rebate farming.** Polymarket distributes ~$12M annually in liquidity rewards with a quadratic spread function favoring two-sided quoting. Rebate income alone could cover infrastructure costs.

2. **Multi-venue arbitrage (Polymarket vs Kalshi).** Now that Polymarket US is CFTC-regulated and Kalshi operates identical contracts, cross-venue arb is structurally simpler than intra-venue multi-condition arb.

3. **Correlated-market portfolio construction.** Polymarket's independent 2-way pricing on multi-outcome events creates implied correlation structures. You can construct synthetic straddles/strangles on outcome uncertainty.

**Ask:** For each missing strategy: estimate the edge, capital requirement, competitive moat, and how it integrates with the existing architecture. Is rebate farming alone a viable standalone strategy at $25K capital?

### H5. FLB Edge Half-Life Is Overstated

You scored sports favorite-longshot bias as "medium/long." With Jump Trading (20-person desk, equity in Polymarket) and DRW ($200K base salaries) entering, the correct classification is **medium**, trending toward **medium/short** by late 2026. These firms will find a published, well-documented bias within months.

**Ask:** Model the FLB edge compression curve if Jump and DRW each deploy $10M+ in sports market-making. What is the equilibrium edge for a participant with Pinnacle-quality reference prices but only $100K capital? At what edge level does the strategy become net-negative after fees and infrastructure costs?

### H6. Latency Arb Should Run Opportunistically, Not Be Excluded

You say "do not start with latency arb." But 0x8dxd turned $313 into $2.38M. If you're building a low-latency execution stack anyway (required for maker strategies), the marginal cost of adding a latency arb sleeve is low. The marginal revenue could fund months of infrastructure.

**Ask:** Revised recommendation: should latency arb run as an opportunistic sleeve from day one with strict kill conditions? What are the risks of latency arb masking whether other strategies actually work? How to maintain separate accounting?

---

## MEDIUM-SEVERITY ISSUES

### M1. OMS Order Lifecycle State Machine Missing
No specification of order states (pending, sent, resting, partial-fill, filled, canceled, expired, rejected, sports-delayed) or transitions. Critical for reconciliation and replay.

### M2. LangGraph Dependency Risk
LangChain ecosystem has a history of breaking API changes across minor versions. The doc should specify pinned versions, abstraction boundary, and fallback plan.

### M3. Failover Story Incomplete
15-minute RTO contradicts maker strategy needs. For resting orders, 15 minutes of no cancel capability is severe exposure.

### M4. No Per-Agent Cryptographic Identity
If anything forges CIO identity, it can submit just-under-threshold intents that individually pass every check but collectively drain funds.

### M5. MEV/Sandwich Attacks on Polygon Unaddressed
Orders signed offchain, settled onchain. Validators can reorder/frontrun settlement transactions. No mention of private mempools or Flashbots protection.

### M6. Shadow Stage Needs Calendar Duration, Not Just Trade Count
200 trades in 2 days ≠ 200 trades over 20 days spanning different microstructure conditions.

### M7. Log Growth Penalizes Cash-Holding Strategies
Conservative strategies with low capital utilization show poor log growth vs. reckless fully-deployed strategies. Capital efficiency should be an explicit adjustment.

### M8. 20-Week Timeline Is Optimistic by 2x for Solo Builder
Phase 0 alone takes 4-6 weeks for WebSocket adapters with reconnect/repair, replay engine, paper trading, and reconciliation. Sports event frequency constrains Phase 1 eval speed.

### M9. "Maker-First" Overloads the Term at $2-10K Capital
At pilot capital, you are a directional bettor using limit orders to avoid taker fees, not a market maker. RN1's maker strategy operated at $56.6M volume.

### M10. Missing Anti-Gaming Vectors
Survivorship bias in market selection, timestamp gaming, complexity laundering (code simple but 50 tuned thresholds), regime selection bias (sit flat during unfavorable regimes).

---

## 25 DRILL-DOWN QUESTIONS

### Architecture (5)
1. Define the full IntentCard schema with all fields, the SignalCard → IntentCard aggregation protocol, and the CIO crash/resume contract.
2. Design the concrete network topology enforcing trading/research plane separation. Specify VPCs, security groups, IAM, mTLS, and container runtime for sandbox-swarm.
3. Show the latency budget breakdown for fast sleeves (per-component: Redis, risk check, signing, serialization) under three signing approaches (KMS, local cache, in-memory hot wallet).
4. Specify the OMS order lifecycle state machine with all states, transitions, and the reconciliation protocol against Polymarket's CLOB.
5. What is the CIO failover protocol? If the CIO agent crashes mid-cycle, how are partially-emitted IntentCards handled? What is the exact checkpoint/resume contract?

### Eval & Autoresearch (5)
6. Given a true edge of 3% on binary outcomes, what sample size gives 80% power to detect this edge? Show the math for both high-frequency (many small trades) and low-frequency (few settled events) strategies.
7. Design the regime stress-test stage between replay and shadow. What synthetic shocks? How calibrated? What pass/fail criteria?
8. Propose a settlement-aware CVaR metric for correlated binary prediction market portfolios. How to model the correlation structure across leagues/categories?
9. Design an adversarial fill simulator that maximizes the gap between replay PnL and live PnL. What are the three strongest attack vectors on the replay engine?
10. How should the autoresearch cadence adapt to real-time signals? If a fast sleeve's capture rate drops 20% in 2 days, should the 5-day evaluation window compress? Specify the trigger-to-cadence mapping.

### Security (5)
11. Given this architecture, design a concrete attack where a compromised research container escalates to signing authority. Then specify the controls that block each step.
12. Draft a STRIDE threat model for the Risk & Signing Gateway, including cumulative exposure attacks where individually-valid intents drain funds over hours.
13. What Polygon-specific MEV protections exist today? How should settlement transactions be submitted to minimize frontrunning?
14. Design the LLM output sanitization layer: schema enforcement, confidence-bound clamping, market-ID whitelisting, and adversarial input detection.
15. If the Polymarket operator is adversarial (they see all resting orders before matching), what observable fill-pattern anomalies should trigger a venue-trust circuit breaker?

### Strategy (5)
16. Model the FLB edge compression curve under institutional entry. At what equilibrium edge does the strategy become net-negative after costs for a $100K participant?
17. Should latency arb run opportunistically from day one? How to prevent it from masking other strategies' true performance? Design the separate accounting framework.
18. For the rebate farming strategy: model income under the current quadratic spread reward function and $5M+ monthly reward pool. At what quoting parameters does rebate income exceed infrastructure cost?
19. Design the cross-venue arb strategy (Polymarket vs Kalshi). What are the execution challenges, capital requirements, and regulatory considerations?
20. For the copy-trading strategy: design a lag-decay model per leader. How to measure when a leader's alpha no longer survives your execution delay?

### Practical Execution (5)
21. What is the minimum viable version that generates real PnL in 2 weeks? Specify exactly what to build and what to cut.
22. What is the realistic fill rate for maker orders in the 0.50-0.85 price band on EPL/Serie A markets, and how does it vary by time-to-match-start?
23. What entity structure and jurisdiction should a non-US individual use to operate this system legally? What is the tax treatment of high-frequency event contract PnL?
24. What are the actual Polymarket WebSocket failure modes in production (disconnects, stale data, missing heartbeats) and what reconnection patterns do practitioners use?
25. Given the all-in monthly burn ($600-2,500 Phase 1, $2,700-10,500 Phase 3+), what is the minimum deployed capital and strategy mix needed to be cash-flow positive at each phase?

---

## WHAT THE DESIGN GETS RIGHT

To be clear: this is an excellent foundation. The specific strengths:

- **Two-plane separation** (trading vs research) is the single most important architectural decision and it's correct
- **Eval-first philosophy** with the metric hierarchy (hard constraints → log growth → Sortino) is better than naive Sharpe
- **Three-stage eval pipeline** (replay → shadow → capped live) is industry-standard for a reason
- **Fee-aware execution** with dynamic fee-rate fetch and sports-specific behavior (3-second delay, game-start cancellation) shows real venue knowledge
- **Edge half-life framework** is the right mental model for managing competitive dynamics
- **Top 10 failure modes** are operationally sound and the detection/response pairs are well-calibrated
- **Deployment in eu-west-1** is backed by specific Polymarket infrastructure documentation
- **Maker-first strategy selection** correctly reads the fee structure incentives

The gaps are all at the interface, enforcement, and calibration level — exactly the kind of thing that a second pass should resolve. Please address the 4 critical issues first, then the 6 high-severity issues, then answer the 25 drill-down questions with the same level of specificity you brought to the original design.
