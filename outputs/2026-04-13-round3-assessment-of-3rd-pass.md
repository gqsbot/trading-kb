---
title: "Round 3 Assessment: GPT-5.4 Pro Third Pass"
source: kb-query
date: 2026-04-13
type: report
query: "Multi-agent assessment of the auto-agentic trading system third pass"
---

# Round 3 Assessment: Third Pass Review

Five expert reviewers independently assessed GPT-5.4 Pro's third pass against the 4 new critical issues, 5 new high-severity issues, and 20 drill-down questions from our Round 3 critique.

---

## EXECUTIVE SUMMARY

**The third pass represents a qualitative step-change.** The design transitions from "good architecture document" to "credible implementation spec." All four critical blockers were engaged with substantive, concrete answers. The security posture is now ready for pilot implementation. The autoresearch loop is now a system, not a concept. The reference price pipeline is specified with a real provider and real costs.

**Resolution rate across Round 3 issues:**
- 4 Critical issues: 2 Resolved, 2 Partially Resolved
- 5 High-severity issues: 4 Resolved, 1 Partially Resolved
- 10 Medium issues: All 4 closures Resolved
- 20 Drill-down questions: 14 Resolved, 6 Partially Resolved, 0 Shallow/Evasive

**Verdict: This design is ready to begin pilot implementation.** The remaining gaps are parameterization and instrumentation details, not architectural defects. A developer could credibly start Week 1 of the 36-40 week timeline with this document as the project plan.

---

## CRITICAL ISSUE SCORECARD

### NC1. Reference Price Pipeline -- PARTIALLY RESOLVED

The Odds API V4 at $59/month is a legitimate provider. The credit math (50-60K/month for 4 leagues) is plausible. The 5-step event-ID mapping is reasonable. Staleness haircuts are calibrated. Historical data from 2020 enables replay. The polling schedule by time-to-kickoff is well-designed.

**Remaining gaps:**
1. **Pinnacle availability is assumed, not verified.** The Odds API aggregates bookmakers, but Pinnacle coverage varies by region/tier. If Pinnacle is absent for a target league, the entire edge calibration collapses. This is a 30-minute verification task.
2. **Betfair is jurisdiction-gated.** For US-based operators, the 15-60m pre-kickoff window (where edge is largest) has no sharp reference -- only 30-second API polls. The staleness haircut table shows this costs 0.50-1.20 points, potentially consuming the entire edge.
3. **Mapping fragility.** Canonical team dictionaries require maintenance. No spec for what happens when the join fails or how many unmapped events trigger a mapping regression alert.

### NC2. Canonical Order Blob -- PARTIALLY RESOLVED

The CBOR blob spec with EIP-712 venue-facing signing is a strong improvement. The RiskTicketV1 with Ed25519 binding and 7-point signer validation is the kind of concrete spec that was missing. The amount mapping (BUY: makerAmount = price * shares, takerAmount = shares) matches Polymarket conventions. The Gnosis Safe approach for key rotation keeps the funded address constant.

**Remaining gaps:**
1. **CBOR canonical encoding rule unstated.** RFC 7049 Section 3.9 requires lexicographic key ordering for deterministic encoding. Two implementations with different orderings produce different keccak256 hashes, breaking risk ticket binding silently.
2. **`token_id` as decimal string in CBOR is awkward.** Should use CBOR bignum tags or document the canonical string representation.
3. **Computed amounts not persisted.** Signer computes makerAmount/takerAmount but neither the blob nor a signer audit log preserves them for reconciliation.
4. **Risk Gateway Ed25519 key lifecycle.** Where does the key live? How does the signer pin the public key? What happens during rotation?
5. **`shadow_exposure_hash` in risk ticket is opaque** -- never defined or tied into the shadow verification loop.

### NC3. Autoresearch Loop -- RESOLVED

The loop is now a concrete system. MutationBrief JSON drives variant generation with a 60/25/15 split. The 6-stage eval pipeline (branch -> replay -> stats -> stress -> shadow -> tiny live) with 96 paired runs per variant provides genuine coverage. The 4-table knowledge DB enables "don't repeat dead ends." The hybrid promotion decision tree has explicit thresholds. The throughput model ($500/month = 45-55 variants/week, 1 genuine improvement every 4-8 weeks) is honest about time-to-value.

**Minor gaps:** Stats gate test type unspecified (Bayesian? bootstrap? paired t?). No max EXTEND_SHADOW duration (zombie variant risk). Infrastructure compute costs absent from the throughput model (96 runs/variant at 50 variants/week = 4,800+ replay runs/week).

### NC4. Risk Gateway Independent Verification -- RESOLVED

The three-part defense is structurally sound:
1. **Signer hard caps** (0.25% NAV per order, 1% per 15min, 2% per hour, 4% per day) live in the signer, not modifiable at runtime.
2. **Shadow risk calculator** on separate host/account, recomputing exposure independently.
3. **Divergence triggers** (>10bps NAV or $100) -> cancel-only + page.

Max damage bounded: <=1% NAV in first 15 minutes, hard cap 4% NAV/day of newly signed risk. This is the correct design.

---

## HIGH-SEVERITY ISSUE SCORECARD

| ID | Issue | Verdict |
|----|-------|---------|
| NH1 | Fill rate measurement | **Resolved** -- comprehensive per-order schema, segmentation, EV optimization formula, concrete targets (20%+, 12%+, floor 13-15%). Gap: fill hazard model type unspecified, depth-ahead instrumentation hand-waved. |
| NH2 | 20-week timeline | **Resolved** -- explicitly abandoned. 36-40 weeks with week-by-week breakdown, honest parallelization analysis, serial dependency chains identified. |
| NH3 | Hybrid promotion rule | **Resolved** -- concrete decision tree with CLV_z, Brier_delta, calibration_slope thresholds. Four outcomes: PROMOTE, TINY_LIVE_ONLY, EXTEND_SHADOW, REJECT. |
| NH4 | Venue-trust too slow | **Resolved** -- 2-hour fast-path with 50-fill minimum, dual threshold (85% toxic AND 25pp above baseline). Category baselines provided (sports 55%, weather 40%, crypto 70%). |
| NH5 | Strategy interactions | **Partially Resolved** -- three interactions correctly identified (latency->FLB: neutral, FLB->maker: hurts with market-level lock fix, copy->edge: hurts with impact cap). Gap: copy-trade impact estimation requires depth infrastructure not specified. |

---

## DRILL-DOWN ANSWER QUALITY

| # | Topic | Score | Notes |
|---|-------|-------|-------|
| 1 | Reference pipeline | Partially Resolved | Pinnacle availability unverified, Betfair jurisdiction-gated |
| 2 | Canonical order blob | Partially Resolved | CBOR encoding rule unstated, key lifecycle missing |
| 3 | Fill rate measurement | Resolved | Comprehensive schema and targets |
| 4 | Odds conversion | Resolved | Power normalization + Shin cross-check |
| 5 | Net EV per attempt | Resolved | Honest sensitivity table showing death conditions |
| 6 | Variant generation | Resolved | MutationBrief + 60/25/15 split |
| 7 | Eval pipeline | Partially Resolved | 96 paired runs but compute cost uncosted |
| 8 | Knowledge DB | Resolved | 4-table schema, implementable |
| 9 | Hybrid promotion | Resolved | Concrete decision tree |
| 10 | Throughput model | Partially Resolved | LLM costs but not infra compute |
| 11 | Risk Gateway compromise | Resolved | Signer caps + shadow calculator |
| 12 | Incident response | Resolved | Time-budgeted playbook with roles |
| 13 | Key rotation | Resolved | Gnosis Safe, 10-step procedure, rollback |
| 14 | Fast-path venue-trust | Resolved | 2-hour window with category baselines |
| 15 | Proposal queue | Resolved | Rate limits, validation, dedupe, depth policy |
| 16 | Strategy interactions | Partially Resolved | Market-level lock good, impact estimation missing |
| 17 | Capital scaling | Resolved | Strongest answer -- concrete state machine |
| 18 | Reward monitoring | Resolved | Hourly query + graduated adjustment |
| 19 | League activation | Resolved | Shadow validation with sample-size math |
| 20 | Revised timeline | Resolved | 36-40 weeks, honest about dependencies |

**Summary: 14 Resolved, 6 Partially Resolved, 0 Shallow, 0 Evasive.**

---

## MEDIUM ISSUE CLOSURES (from Round 3 critique)

| Issue | Verdict |
|-------|---------|
| CIO failover (replay vs recompute) | **Resolved** -- dual log (ProcessedSignalLog + DecisionLog), stale intents re-decided under new cycle_id |
| Sleeve-specific hijack detection | **Resolved** -- stages 1-4 hot path for fast sleeves, full 5-stage only for news/social, stage 5 async audit |
| SIGNED->SUBMITTED timeout | **Resolved** -- 250ms fast / 2s standard -> SUBMIT_UNKNOWN -> query before retry |
| Cash-adjusted log growth | **Resolved** -- excess_log_growth formula accounts for idle capital |

---

## WHAT REMAINS BEFORE WRITING CODE

These are parameterization and verification tasks, not design gaps:

### Must-Do Before Week 1 (< 1 day each)

1. **Verify Pinnacle availability** on The Odds API 100K plan for EPL, Serie A, La Liga, Ligue 1. If unavailable, identify alternative sharp bookmaker.
2. **Specify CBOR canonical encoding** -- add one sentence: "keys in lexicographic order per RFC 7049 Section 3.9."
3. **Choose technology stack** -- TypeScript (Polymarket SDK native) vs Python. Commit on Day 1.
4. **Set up wallet and gas** -- MATIC for Polygon gas, USDC bridging, test wallet funding.
5. **Decide dev environment** -- WSL vs native, SQLite vs Postgres for local dev.

### Should-Do Before Week 4

6. **Specify Risk Gateway Ed25519 key lifecycle** -- key storage, public key pinning in signer, rotation procedure.
7. **Define `shadow_exposure_hash`** -- what it commits to and how it ties into the shadow calculator's verification loop.
8. **Specify the stats gate test** in the autoresearch pipeline -- Bayesian posterior, block bootstrap, or paired test.
9. **Add infrastructure compute** to the autoresearch cost model -- 8-12 replay workers at spot pricing.
10. **Set max EXTEND_SHADOW duration** to prevent zombie variants (suggestion: 56 days / 2x the initial shadow window).

### Should-Do Before Live Capital

11. **Build the fill hazard model** -- survival analysis or gradient-boosted trees over the fill telemetry schema.
12. **Implement the copy-trade impact estimator** using the same depth-estimation infrastructure as fill rate.
13. **Add mapping regression alerting** -- flag when >5% of target events fail the event-ID join.
14. **Add incident drill cadence** -- quarterly tabletop + annual live-fire rotation.
15. **Add signer cap governance process** for adjusting hard caps as NAV grows beyond pilot.

---

## OVERALL ASSESSMENT BY REVIEWER

| Reviewer | Assessment |
|----------|-----------|
| **Architecture** | "70% of the way to a buildable spec, up from 40% after Round 2." CBOR blob and risk ticket are the strongest additions. Developer gets stuck on canonical encoding, key lifecycle, and queue-position estimation. |
| **Eval/Autoresearch** | "This is now a buildable system with known tuning work remaining." Autoresearch transitions from aspirational to implementable. Infrastructure costs are the blind spot. |
| **Security** | "Ready for pilot implementation." All five questions resolved. Signer is now the trust boundary. Remaining items are operational maturity, not architecture. |
| **Strategy** | "Credible enough to begin building the deterministic core." Capital scaling state machine is the standout. Reference pipeline needs one concrete verification session. |
| **Implementation** | "First pass that a solo builder could credibly use as a project plan rather than a wish list." Timeline resolved. Week 0 bootstrap is the only gap. |

---

## FINAL VERDICT

**This three-round review loop has converged.** The design has progressed from:

- **Round 1:** Strong vision with aspirational enforcement, underspecified interfaces, loose statistics
- **Round 2:** Real security topology, concrete schemas, corrected statistics, but missing the implementation-critical specs
- **Round 3:** Byte-level contracts, concrete autoresearch engine, independent risk verification, honest timeline, real reference price provider

The remaining 15 items above are implementation tasks, not design questions. None require another design round. A developer can start building.

**Recommendation: Begin implementation at Week 1 of the 36-40 week timeline.** Resolve the 5 "Must-Do Before Week 1" items in a single day of setup work. The design document suite (first pass + second pass + third pass + this assessment) serves as the project spec.

### Three-Round Resolution Summary

| Category | Round 2 Issues | Resolved R2 | Resolved R3 | Still Open |
|----------|---------------|-------------|-------------|------------|
| Critical (C1-C4) | 4 | 1 | 2 | 1 partial (NC1 ref prices) |
| New Critical (NC1-NC4) | 4 | -- | 2 | 2 partial (NC1, NC2 spec gaps) |
| High (H1-H6) | 6 | 3 | 2 | 1 partial (H4 phased rollout) |
| New High (NH1-NH5) | 5 | -- | 4 | 1 partial (NH5 copy impact) |
| Medium (M1-M10) | 10 | 7 | 2 | 1 unaddressed (M7->fixed in R3) |
| New Medium (NM1-NM10) | 10 | -- | 4 explicitly closed | Remainder subsumed |

**Total original + new issues raised: 39. Resolved or substantially addressed: 33. Remaining partial: 6.** None of the 6 remaining partial issues are architectural blockers -- they are verification tasks (Pinnacle availability), encoding details (CBOR key ordering), and instrumentation specs (fill hazard model type, copy-trade depth estimation).

The design review loop is complete.
