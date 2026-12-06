Below is the concrete Round 3 pass. I’m treating the Round 3 critique as the acceptance test, the earlier critique as the unresolved-gap list, and the original mega-prompt as the baseline spec. The critique is right that the last blocking specs are the reference-price pipeline, the canonical order blob, the concrete autoresearch engine, and independent verification of the Risk Gateway.   

## Reference price & signal pipeline

### Q1. Complete reference price pipeline for FLB

For a solo-builder MVP, I would use a **hybrid reference stack**:

**Primary live + historical source:** The Odds API V4, **100K plan at $59/month**. It covers EPL, Serie A, La Liga, and Ligue 1; it supports bookmaker filters, event-specific odds endpoints, and historical odds endpoints; and its historical snapshots are available from 2020, with **5-minute snapshots from September 2022 onward**. Current-odds requests cost **1 credit per market-region**, while historical requests cost **10x** that rate. The provider’s betting API page also says odds are updated with a **maximum latency of 2 minutes pre-match** and **40 seconds in-play**, which is good enough for structural FLB but not for late-breaking lineup/news trading. ([The Odds API][1])

**Secondary live source, only for the last hour before kickoff:** direct Betfair Exchange API/Stream, **if your jurisdiction and entity are eligible**. Betfair says development API access is free via a delayed app key, while live betting access requires a **one-off £499 activation fee**; it also sells time-stamped exchange historical data separately. I would not make Betfair a day-one dependency, but I would add it before you allow new entries inside the last 60 minutes to kickoff. ([Betfair Developer Program][2])

**How I would actually run it**

* `T > 6h`: league-level discovery refresh every 15 minutes.
* `6h >= T > 60m`: event-level odds refresh every 120 seconds.
* `60m >= T > 15m`: event-level refresh every 30 seconds, but only if direct Betfair is unavailable; if Betfair Stream is available, use it here instead.
* `T <= 15m`: **no new FLB entries** unless you have the direct exchange feed. Only manage cancels/replacements.

That polling schedule fits the 100K plan for the top 4 leagues. Rough order of magnitude: around **50k-60k credits/month** for live monitoring across those leagues, plus a one-time historical backfill budget. The key design point is that FLB is structural; you do not need sub-second odds, but you do need to **avoid stale reference prices near kickoff**. The provider’s published latency ceiling is exactly why I hard-stop new entries inside the last 15 minutes on the API-only stack. ([The Odds API][3])

**Event-ID mapping**

1. Pull Polymarket sports markets from Gamma/CLOB and keep `condition_id`, `slug`, `game_start_time`, `outcomes`, and `group_item_title`.
2. Pull bookmaker events by league from the odds provider and keep `eventId`, `home_team`, `away_team`, and `commence_time`.
3. Normalize team strings through a canonical team dictionary.
4. Join on `(league, normalized_home, normalized_away, abs(start_time_delta) <= 10m)`.
5. Confirm the Polymarket question/outcome semantics match the bookmaker market semantics before enabling trading.

Polymarket’s market model gives you stable identifiers like condition IDs, token IDs, slugs, and game start times; its market channel also surfaces sports metadata including `game_start_time` and related fields. The odds provider gives you event IDs and per-event odds data. That is enough to build a deterministic join layer instead of fuzzy matching at trade time. ([Polymarket Documentation][4])

**Historical data for replay**
Use the odds provider’s historical event-odds endpoint for the exact leagues and match windows you plan to trade. Do **not** backfill every 5-minute snapshot for every league for a full season on day one. For FLB, the minimum viable replay dataset is:

* 8-12 weeks of historical Polymarket book data,
* matched to 8-12 weeks of bookmaker snapshots,
* plus final outcomes.

That is enough to validate mapping, staleness haircuts, and edge persistence before live capital. Historical odds are available on paid plans and event IDs can be recovered through the provider’s historical-events endpoints. ([The Odds API][3])

**Fallback when the reference feed fails**

* If Pinnacle is missing, fall back to Betfair within the same provider response.
* If both are missing, widen the minimum required edge by **+1.0 point** and reduce size by **50%**.
* If reference staleness exceeds the policy threshold, disable the league until the feed recovers.

**Initial staleness haircuts I would hardcode**

* `30s stale`: haircut **0.15 pt** if `T>60m`, **0.35 pt** if `15m<T<=60m`
* `2m stale`: haircut **0.50 pt** if `T>60m`, **1.20 pt** if `15m<T<=60m`
* `5m stale`: haircut **1.00 pt** if `T>60m`, **2.50 pt** if `15m<T<=60m`

Those are deployment priors, not venue facts. The policy consequence is simple: once stale-reference haircut + queue/toxicity haircut consumes the **1.25-1.5 point viability floor**, do not trade that quote.

### Q4. Pinnacle-to-Polymarket conversion spec

For 3-way soccer odds with decimal prices `o_H, o_D, o_A`:

1. Convert to raw implied probabilities
   `q_H = 1/o_H`, `q_D = 1/o_D`, `q_A = 1/o_A`

2. Remove vig with **power normalization**
   Find `α` such that
   `q_H^α + q_D^α + q_A^α = 1`
   Then set
   `p_H = q_H^α`, `p_D = q_D^α`, `p_A = q_A^α`

I would use power normalization online because it is stable and captures favorite-longshot skew better than plain proportional normalization. I would fit `α` nightly by minimizing recent Brier score on settled matches. As a cross-check, I would compute Shin probabilities offline; if the two methods diverge materially for a league, that league stays in shadow.

3. Map to Polymarket binary contracts

* `Yes(Home)` = `p_H`
* `No(Home)` = `p_D + p_A`
* `Yes(Draw)` = `p_D`
* `No(Draw)` = `p_H + p_A`
* `Yes(Away)` = `p_A`
* `No(Away)` = `p_H + p_D`

The important rule is: **never collapse to a 2-way bookmaker world unless the Polymarket contract actually excludes draws by resolution rules**. In normal European football moneyline markets, draw belongs inside the No probability of the team-win contract.

### Q5. Net expected value per order attempt

I’ll define the user’s `$100 order size` as **$100 notional spent**, because that is how Polymarket’s fee examples are framed. Polymarket’s order API expresses `makingAmount` and `takingAmount` in fixed-math with 6 decimals, and current fee docs are also notional-centric. ([Polymarket Documentation][5])

Assumptions for the FLB EV table:

* average entry price `p = 0.67`
* gross edge = 2 to 6 points
* queue/toxicity haircut = **0.8 pt**
* realized fill rate = 10% to 35%
* opportunity cost = negligible at this holding horizon, rounded to **$0.01/attempt**

Then:

`EV_attempt ≈ fill_rate × 100 × (gross_edge - 0.008) / 0.67 - 0.01`

Sensitivity table, **per order attempt**:

| Gross edge | 10% fill | 15% fill | 25% fill | 35% fill |
| ---------- | -------: | -------: | -------: | -------: |
| 2 pts      |    $0.17 |    $0.26 |    $0.44 |    $0.62 |
| 3 pts      |    $0.32 |    $0.48 |    $0.81 |    $1.14 |
| 4 pts      |    $0.47 |    $0.71 |    $1.18 |    $1.66 |
| 5 pts      |    $0.62 |    $0.93 |    $1.56 |    $2.18 |
| 6 pts      |    $0.77 |    $1.15 |    $1.93 |    $2.71 |

So at **4-point gross edge** and **15% realized fill**, the EV is about **$0.71 per attempt**. If the 15% figure is a **raw posting fill rate before kickoff clears**, and you assume 20% of otherwise-open orders get auto-cleared before filling, the EV drops to about **$0.56 per attempt**.

That answers the contradiction from Round 3: if edge compresses toward **2 points**, 10-15% fill is no longer enough to justify the sleeve. You then need **25%+ fill**, better routing, or you shut the sleeve down. 

## Canonical order blob & execution contract

### Q2. Canonical order blob

I would use **canonical CBOR** as the internal byte-level format. EIP-712 remains the venue-facing signature format, but the internal risk/signing boundary should move **opaque canonical bytes**, not ad hoc JSON.

`CanonicalOrderBlobV1`:

```cbor
{
  "v": 1,
  "venue": "POLY_CLOB_V1",
  "chain_id": 137,
  "signer": "0x...",
  "funder": "0x...",
  "signature_type": 0|1|2,
  "condition_id": "0x...",
  "token_id": "uint256-decimal-string",
  "side": "BUY"|"SELL",
  "price_e6": uint32,
  "size_shares_e6": uint64,
  "tif": "GTC"|"GTD"|"FOK"|"FAK",
  "post_only": bool,
  "expiration_ts": uint64,
  "fee_rate_bps": uint32,
  "neg_risk": bool,
  "tick_size_e4": uint32,
  "nonce": uint64,
  "salt": uint128,
  "client_order_id": "uuid-or-ulid",
  "created_at_ms": uint64
}
```

`order_blob_hash = keccak256(canonical_cbor_bytes)`

That blob maps to the Polymarket order object as follows:

* `maker` = `funder`
* `signer` = `signer`
* `taker` = zero address unless intentionally restricted
* `tokenId` = `token_id`
* `side` = `"BUY"` or `"SELL"`
* `expiration` = `expiration_ts`
* `nonce` = `nonce`
* `feeRateBps` = `fee_rate_bps`
* `salt` = `salt`
* `signatureType` = `signature_type`

Polymarket’s order endpoint expects exactly those fields, and the official trading docs say the underlying primitive is an EIP-712-signed structured order. The API reference also shows that `makingAmount` and `takingAmount` are fixed-math amounts with **6 decimals**. ([Polymarket Documentation][5])

**Amount mapping**

* For `BUY`:

  * `makerAmount = round_6(price × shares)`
  * `takerAmount = round_6(shares)`
* For `SELL`:

  * `makerAmount = round_6(shares)`
  * `takerAmount = round_6(price × shares)`

The signer should build those amounts itself from `price_e6` and `size_shares_e6`; it should **not** trust precomputed amounts from upstream.

**GTD rule**
If `tif = GTD`, the signer adds Polymarket’s documented **60-second security threshold** before encoding `expiration`, so an intended N-second lifetime becomes `now + 60 + N`. ([Polymarket Documentation][6])

**Risk ticket binding**
`RiskTicketV1` is a separate Ed25519-signed object from the Risk Gateway:

```json
{
  "risk_ticket_id": "rt_...",
  "order_blob_hash": "0x...",
  "approved_usdc_e6": "100000000",
  "approved_shares_e6": "149253731",
  "nav_snapshot_id": "nav_...",
  "cluster_budget_id": "sports_eu_favorites",
  "cap_epoch": 417,
  "expires_at_ms": 1713148805000,
  "shadow_exposure_hash": "0x..."
}
```

The signer signs **only** if:

1. the CBOR blob hash matches `order_blob_hash`,
2. the ticket is valid and unexpired,
3. static signer caps are not exceeded,
4. `feeRateBps` was freshly fetched and matches the blob,
5. tick size and `negRisk` match current market metadata,
6. rounded amounts are internally consistent,
7. `client_order_id` has not already been signed.

This is the real boundary contract that was missing in Round 2. 

## Fill-rate measurement & optimization

### Q3. Fill-rate measurement loop

The critique is right that fill rate is not just “a metric”; it is the optimization problem for directional-maker FLB. The KB also makes clear that fill rate is the bottleneck.  

For every resting order, store:

```json
{
  "order_id": "...",
  "market_id": "...",
  "token_id": "...",
  "league": "EPL",
  "side": "BUY",
  "price": 0.64,
  "shares": 156.25,
  "placed_at": "...",
  "first_fill_at": "...",
  "last_fill_at": "...",
  "cancelled_at": "...",
  "cancel_reason": "manual|replace|kickoff_clear|risk|stale_ref",
  "time_to_event_sec": 5400,
  "mid_at_place": 0.66,
  "spread_at_place": 0.03,
  "depth_at_price": 1200,
  "depth_ahead_est_lb": 800,
  "depth_ahead_est_ub": 1400,
  "best_bid_rank": 0,
  "competition_density_30s": 9,
  "outcome": "full_fill|partial_fill|no_fill|kickoff_clear",
  "mid_move_5s_post_fill": -0.004,
  "mid_move_30s_post_fill": -0.011
}
```

Polymarket gives you aggregated books, not exact queue rank. So queue position must be stored as an **interval estimate**:

* lower bound = visible size ahead when your order was acknowledged,
* upper bound = lower bound + contemporaneous same-level joins before the next book delta you observed.

That is enough to estimate a fill hazard model.

**Segmentation**
Segment fill and toxicity by:

* time-to-event bucket: `>6h`, `1-6h`, `15-60m`
* price bucket: `0.50-0.60`, `0.60-0.70`, `0.70-0.85`
* spread bucket: `1 tick`, `2-3 ticks`, `4+ ticks`
* competition density bucket
* reward-eligible vs non-reward-eligible
* league

**Optimization policy**
For each placement action `a`, estimate:

`EV_attempt(a) = P_fill(a) × EV_filled(a) - ToxicityCost(a) - ReplaceCost(a) - CarryCost(a)`

Then choose the action with highest expected value:

* join best bid now,
* wait X seconds then join,
* one tick back,
* skip,
* or convert to taker if edge is exceptional and fees still clear.

**Minimum viable targets**

* In the `0.55-0.75` band: target **20%+ realized fill**
* In the `0.75-0.85` band: target **12%+ realized fill**
* Toxic-fill ratio 5 seconds after fill: keep below **65%** in sports pregame

The **absolute floor** for a lean FLB sleeve is about **13-15% realized fill** if you still have ~4 points of gross edge and enough daily attempts. Below that, the strategy becomes too dependent on perfect edge persistence.

## Autoresearch system

### Q6. Variant generation pipeline

The nightly scorecard does **not** directly ask an LLM to “make the strategy better.” It emits a structured `MutationBrief`:

```json
{
  "strategy_id": "flb_eu_v3",
  "failure_mode": "fill_rate_collapse_last_7d",
  "metrics_delta": {...},
  "top_bad_contexts": [...],
  "top_good_contexts": [...],
  "dead_end_refs": ["de_219", "de_301"],
  "allowed_mutation_scope": "params|signal_filters|quote_timing|cancel_logic"
}
```

From there, candidate generation is split:

* **60% parameter mutations**: deterministic rule engine over an allowed YAML/JSON config surface.
* **25% logic patches**: coding model gets the `MutationBrief`, current code, failing cases, and dead-end registry.
* **15% from-scratch**: the model gets only the interface contract, benchmark suite, venue rules, and a dead-end summary, but **not** the incumbent implementation.

That 15% bucket is there because the KB is clear that the largest breakthrough in the Paradigm challenge came from a fresh agent ignoring the incumbent code, and the same KB records an overall hit rate near **5%** for large-scale parallel agent research. 

### Q7. Eval pipeline per variant

Per variant, the pipeline is:

1. **Branch & build**
   Create isolated worktree + microVM. Run lint, type checks, unit tests, schema tests.
   Fail fast on any broken interface.

2. **Replay gate**
   Run the variant against:

   * 4 historical windows,
   * 3 regime slices,
   * 4 adversarial fill seeds,
   * 2 latency seeds.

   That is **96 paired replay runs** versus the current champion for microstructure-sensitive sleeves.
   Slow sleeves can use fewer fill seeds but more calendar windows.

3. **Stats gate**
   Paired block bootstrap by market-day.
   Require:

   * no safety regressions,
   * `P(variant > champion) > 0.80`,
   * and positive delta on the strategy’s primary score.

4. **Stress Lab**
   Early filter: only the 4 most relevant shocks.
   Promotion candidate: all 10 shocks.

5. **Shadow live**

   * fast sleeves: **7 calendar days**
   * slow sleeves: **14-28 calendar days**

6. **Tiny live challenger**

   * fast sleeves: **14 days**
   * slow sleeves: **28 days**

**Wall-clock**

* parameter mutant to replay verdict: **20-30 min**
* logic patch to replay verdict: **45-90 min**
* from-scratch to replay verdict: **2-4 h**
* shadow/live promotion obviously adds days to weeks

### Q8. Knowledge accumulation database

Use four core tables:

`experiments`

* `experiment_id`
* `strategy_id`
* `parent_commit`
* `mutation_type`
* `hypothesis`
* `variant_commit`
* `verdict`

`run_metrics`

* `experiment_id`
* `dataset_slice`
* `metric_name`
* `metric_value`
* `seed`
* `stress_profile`

`findings`

* `finding_id`
* `strategy_id`
* `fingerprint`
* `context_tags`
* `before_metric`
* `after_metric`
* `explanation`
* `confidence`
* `dead_end_bool`

`artifacts`

* `experiment_id`
* `replay_report_uri`
* `shadow_report_uri`
* `diff_uri`
* `trace_uri`

A failure like “Bayesian mid-estimation reduced edge by $3” becomes a `finding` with tags like `["market_making","mid_estimation","negative_result"]`. That way the next mutation planner can query it before proposing similar changes. The KB’s strongest operational lesson is exactly this: dead ends must be stored so future agents do not waste cycles rediscovering them. 

Query example:

```sql
SELECT experiment_id, variant_commit, metric_value
FROM run_metrics
WHERE metric_name = 'brier_delta'
  AND metric_value <= -0.01
  AND dataset_slice = 'EPL';
```

### Q9. Hybrid promotion rule for slow sleeves

This must be a decision tree, not vibes.

Definitions:

* `coverage_ok = calendar_days >= 28 AND distinct_events >= 50 AND distinct_weekends >= 4`
* `predictive_ok = CLV_z >= 2.0 AND Brier_delta <= -0.01 AND 0.90 <= calibration_slope <= 1.10`
* `predictive_strong = CLV_z >= 3.0 AND Brier_delta <= -0.015 AND 0.95 <= calibration_slope <= 1.05`
* `outcome_strong = P(edge > 0) >= 0.975`
* `outcome_medium = P(edge > 0) >= 0.90`

Decision:

1. If `not coverage_ok` or any safety breach: **NO_PROMOTE**
2. Else if `predictive_ok AND outcome_strong`: **PROMOTE**
3. Else if `predictive_strong AND outcome_medium`: **TINY_LIVE_ONLY**
4. Else if `predictive_ok AND not outcome_medium`: **EXTEND_SHADOW**
5. Else: **REJECT/REVERT**

So when CLV says “promote” but settled outcomes still say “wait,” the answer is: **tiny live only or extended shadow, never full promotion**. CLV can accelerate you from shadow to a 5% live challenger; it cannot override weak or negative settled outcomes for meaningful capital.

### Q10. Throughput and cost model

At a **$500/month LLM budget**, I would budget for about **45-55 variants/week**:

* 28 parameter mutants/week at roughly **$0.50** each
* 12 logic patches/week at roughly **$4** each
* 4 from-scratch candidates/week at roughly **$8** each

That is roughly **$90-$100/week**, or **$360-$400/month**, leaving headroom for nightly summarization and incident/postmortem jobs.

At a **5% hit rate**, you should expect:

* ~2-3 replay improvements/week
* ~0.5 shadow-worthy variants/week
* ~1 genuinely useful live improvement every **4-8 weeks**

That is far slower than the hackathon scale in the KB, but it is also a much harder domain with stochastic fills and real capital. At **50 variants/week**, you still need about **20 weeks** to reach the same raw experiment count as a 1,000-variant hackathon. That is why the live system must start with a good deterministic base strategy instead of hoping the lab invents one from scratch. 

## Security & risk

### Q11. Compromised Risk Gateway failure mode

Assume the Risk Gateway is malicious and starts issuing valid-looking tickets while zeroing its own exposure ledger.

Without independent caps, the loss can be catastrophic.

With the backstops below, the **maximum incremental loss from newly signed risk** becomes bounded by signer policy:

**Pilot signer hard caps**

* max per order: **0.25% NAV**
* max newly signed notional per 15 min: **1.0% NAV**
* max per hour: **2.0% NAV**
* max per day: **4.0% NAV**
* max open unsigned+signed risk: **7.0% NAV**

These caps live in the signer, not in the Risk Gateway, and cannot be modified at runtime.

**Independent shadow risk calculator**
Run a separate `risk-shadow` service on a different host/account. It subscribes to:

* user channel trades/orders,
* market books,
* balances/allowances,
* and open-order state.

It recomputes:

* market exposure,
* cluster exposure,
* pending-as-if-filled exposure,
* and settlement bucket RCVaR.

If shadow exposure and gateway exposure diverge by more than **10 bps NAV** or **$100**, or if any signer bucket exceeds shadow’s expectation by more than **25 bps NAV**, the system flips to **cancel-only** and pages on-call.

So the maximum damage before detection becomes:

* normally **<= 1% NAV** in the first 15 minutes,
* hard-bounded at **4% NAV/day** of newly signed risk even if detection fails,
* plus whatever pre-existing open risk you were already carrying.

### Q12. Incident response playbook

Roles:

* **Primary on-call:** Trading SRE
* **Secondary:** Trading Ops
* **Escalation:** Security on-call

Budgets:

* alert to ack: **2 minutes**
* ack to `NEW_ORDERS_DISABLED`: **1 minute**
* disable to `cancel-all submitted`: **3 minutes**
* if venue state ambiguous, on-chain cancel fallback started by: **10 minutes**
* free USDC.e swept to cold same-chain wallet by: **15 minutes after cancels confirmed**
* incident commander assigned by: **15 minutes**
* first written timeline by: **60 minutes**

Important venue-specific automation:

* if the trading heartbeat stops, Polymarket cancels open orders after **10 seconds plus a 5-second buffer**,
* and order endpoints return **HTTP 425** during the weekly matching-engine restart, which should already be handled by retry logic. ([Polymarket Documentation][6])

### Q13. KMS key rotation procedure

Use **signature type 2 / Gnosis Safe** from day one, so the funded proxy address can stay constant while owner keys rotate. Polymarket explicitly documents `GNOSIS_SAFE = 2` as the common proxy-wallet mode and separates the signer from the funder address. ([Polymarket Documentation][7])

Rotation:

1. Generate new HSM/KMS key.
2. Add it as an authorized Safe owner/quorum member.
3. Derive fresh L2 API credentials using the new signer.
4. Enter **cancel-only** mode.
5. Cancel all open orders and wait for user-channel drain.
6. Run canary `sign -> post -> cancel` with the new signer on staging or tiny notional.
7. Switch signer alias in prod.
8. Resume trading.
9. Remove old owner from the Safe.
10. Revoke old L2 creds and destroy the old key alias.

**Dual-key overlap window**
Keep the old key live only until the new key proves it can:

* sign,
* authenticate L2,
* post,
* and cancel.

During overlap, **no new production orders** should be opened from the old key after the cutover marker.

**Rollback**
Rollback is possible until step 9, because the old owner remains authorized. That is why owner removal is the final step, not an early one.

### Q14. Fast-path venue-trust detector

Use two layers.

**Fast-path hard stop**
Over any **2-hour rolling window** with **>= 50 fills**:

* if toxic-fill ratio `> 85%`,
* and that is at least **25 percentage points above** the category baseline,
  then:
* stop new orders immediately,
* cancel all resting orders,
* sweep free USDC.e to cold same-chain custody.

**Category baselines**
These are initial priors; recalibrate after 30 live days.

**Sports pregame**

* toxic-fill ratio 5s post-fill: baseline **55%**
* queue degradation vs model: **1.2x**
* cancel RTT p95: **400 ms**
* delayed→unmatched: **10%**
* displayed-vs-filled slippage: **0.4 tick**

**Weather/econ**

* toxic-fill ratio 5s: **40%**
* queue degradation: **1.1x**
* cancel RTT p95: **500 ms**
* displayed-vs-filled slippage: **0.3 tick**

**Crypto short-dated**

* toxic-fill ratio 1s: **70%**
* queue degradation: **1.4x**
* cancel RTT p95: **250 ms**
* displayed-vs-filled slippage: **0.8 tick**

The slower 5-day venue-trust breaker still exists, but it becomes a **degradation monitor**, not the first line of defense. That closes the main Round 3 criticism. 

### Q15. Proposal queue admission controls

The write-only research→trade queue needs hard admission controls.

Use SQS FIFO or equivalent with these controls:

* per-agent: **6 proposals/min**, burst **12**, daily cap **250**
* global: **60 proposals/min**, burst **120**, daily cap **5,000**
* from-scratch bucket: **2/min**, daily cap **50**

Every envelope must pass:

1. JSON schema validation
2. agent signature validation
3. max size validation
4. dedupe check

Dedupe key:
`sha256(strategy_id | parent_commit | mutation_type | normalized_patch | params_json)`

Queue depth policy:

* normal ceiling: **500**
* hard ceiling: **5,000**
* if depth > **10x** 30-day median for 5 minutes: drop low-priority proposals, freeze from-scratch agents, page on-call

That makes the queue a bounded inbox, not a DoS lever.

## Strategy interaction model

### Q16. Sleeve interactions

**Latency/oracle arb fill data -> FLB pricing**
Mostly **neutral**, mildly **helpful** through venue-state features only. Crypto arb fills do not improve soccer fair probabilities, but they do improve estimates of venue congestion, cancel RTT, toxicity, and operator behavior. So the allowed information flow is: `venue_state` yes, `alpha_signal` no.

**FLB directional trading -> maker sleeve in same market**
**Hurts** unless constrained. A directional buy signal can self-adverse-select your own opposite-side maker quotes. Fix it with a market-level lock:

1. directional sleeve requests lock,
2. maker sleeve pulls or skews opposite-side quotes,
3. directional order posts,
4. maker sleeve resumes after cool-down.

**Copy-trading entry -> edge for all followers**
Also **hurts**. Your own participation can compress the very edge you are copying. So copy signals should usually become **features**, not blind orders. Hard constraint: skip copied entries if your projected impact exceeds **0.5 point** or **5% of visible best-book depth**.

Net: one mild synergy, two strong self-interference risks. The CIO should aggregate position/risk, but not freely mix alpha signals across sleeves.

## Capital, rewards, and league activation

### Q17. Capital scaling state machine

From **$10k -> $50k** only if:

* 60-day Sortino `>= 1.75`
* 60-day max drawdown `<= 6%`
* `>= 500` fills or `>= 120` settled events
* shadow/live EV gap `<= 15%`
* fill model error `<= 15%`
* `RCVaR99(next_72h) <= 1.25% NAV`
* no Sev-1 incidents in 45 days

From **$50k -> $150k** only if:

* 90-day Sortino `>= 2.0`
* 90-day max drawdown `<= 8%`
* `>= 1,500` fills or `>= 300` settled events
* every active sleeve has positive 60-day excess alpha
* fill model error `<= 10%`
* `RCVaR99(next_72h) <= 2.0% NAV`
* no Sev-1 incidents in 60 days

De-scale by **50% immediately** if:

* 20-day Sortino `< 0`
* drawdown from HWM exceeds **4%** at the $10k state or **6%** at the $50k state
* venue-trust fast-path fires
* shadow risk divergence fires
* realized slippage stays above **1.5x** model for 3 straight days

### Q18. Reward-pool monitoring

Polymarket has both current liquidity-reward docs and a programmatic rewards endpoint for active market configurations. Query `/rewards/markets/current` hourly and diff against a 7-day EMA of reward-per-game and reward-per-score-unit. April 2026 sports incentives are still large — the docs currently show **over $5M** for the month, with EPL at **$2,800 pregame + $7,200 live per game**. ([Polymarket Documentation][8])

Adjustment rules:

* reward-per-game down **>25%** for 24h: cut rewarded-maker capital **25%**
* down **>50%** or league removed: cut rewarded-maker capital **50%** and require standalone spread/edge profitability
* reward-per-game up **>25%** and toxicity unchanged: add **10-15%** capital
* if rewards disappear entirely, that sleeve must still pass the non-reward EV threshold or it is disabled

### Q19. New-league shadow validation

Before any new league goes live:

* minimum **2 weeks** shadow-live
* minimum **8 matchdays**
* minimum **150 raw quote opportunities** as the default target

Decision rule:

* point estimate of gross edge `> 1.5 pts`
* one-sided 90% lower CI `> 1.25 pts`

Sample-size logic:
If per-opportunity gross-edge SD is about **2.0 points**, then to have a 90% lower bound above 1.25 when the observed mean is 1.50, you need about **105 effective observations**. With a modest design effect of **1.4** for within-match/weekend correlation, that becomes about **147 raw observations**. If SD is **2.5 points**, the raw requirement rises to roughly **230**.

So the rule is:

* default target: **150 raw opportunities**
* if the league only gives 40-60 opportunities in 2 weeks, extend shadow to **4-6 weeks**

## Revised implementation timeline

### Q20. Realistic solo-builder timeline

I would not defend the original 20-week plan for a solo builder. The realistic version is **36-40 weeks**. That directly addresses the critique. 

**Weeks 1-4**
Canonical schemas, signer contract, CI/CD skeleton, secrets handling, order blob, risk ticket, local paper OMS.

**Weeks 5-8**
Market WS + user WS ingestion, state store, reconnect/repair, heartbeat/cancel logic, restart/425 handling. Polymarket’s current venue behavior is specific enough that this phase is real engineering, not glue code. ([Polymarket Documentation][6])

**Weeks 9-12**
Reference-price pipeline, event mapping, odds conversion, historical snapshot archiving, first backfill.

**Weeks 13-16**
Paper trading on one league, fill telemetry, dashboards, manual kill switch, daily reconciliation.

**Weeks 17-20**
Replay engine + adversarial fill simulator + stress lab bootstrap.

**Weeks 21-24**
Shadow-live FLB on one league.

**Weeks 25-28**
Tiny live deployment on one league with strict caps.

**Weeks 29-32**
Second league + reward monitoring + capital-scaling guardrails.

**Weeks 33-36**
Shadow risk verifier, incident drills, key rotation rehearsal, failover test.

**Weeks 37-40**
Offline autoresearch lab, then tiny live challengers only.

**What parallelizes**

* feed ingestion and reference-feed adapter can overlap after the market schema is fixed
* dashboards/CI/CD can run in parallel with paper trading
* replay engine can start once historical market + reference data are flowing

**What is serial**

* live trading depends on OMS + risk + signer + reconciler + reference mapping
* replay validation depends on historical Polymarket + reference triples
* autoresearch depends on replay/stress infrastructure

So the honest answer is:

* **20 weeks** can get you to a respectable paper-trading and maybe tiny-live manual FLB shell
* **36-40 weeks** is the realistic timeline for the full deterministic core plus safe research lab

## Four small closures from the Round 3 medium issues

First, CIO failover should use **two logs**, not one: a `ProcessedSignalLog` and a `DecisionLog`. Standby replays processed inputs to reconstruct state, but any intent that never received a risk ack is **re-decided under a new cycle id**, not blindly re-sent. That fixes the replay-vs-recomputation gap. 

Second, the 5-stage LLM hijack defense should be **sleeve-specific**. Fast structured-data sleeves use stages 1-4 only on the hot path; stage 5 runs asynchronously as an audit. Full 5-stage blocking belongs only on news/social sleeves. 

Third, `SIGNED -> SUBMITTED` needs a hard timeout:

* **250 ms** fast sleeves
* **2 s** standard sleeves
  After timeout, move to `SUBMIT_UNKNOWN`, query order status, and resolve before any retry.

Fourth, raw log growth should be replaced with **cash-adjusted excess log growth**:
`excess_log_growth = log(NAV_t / NAV_0) - r_cash × idle_capital_fraction × T`
That fixes the earlier critique that raw log growth unfairly punishes cash-holding strategies. 

This closes the blockers I would want solved before writing production code: reference prices, order bytes, research throughput, and risk verification.

[1]: https://the-odds-api.com/?utm_source=chatgpt.com "The Odds API: Sports Odds API"
[2]: https://support.developer.betfair.com/hc/en-us/articles/115003864531-Are-there-any-costs-associated-with-API-access?utm_source=chatgpt.com "Are there any costs associated with API access?"
[3]: https://the-odds-api.com/liveapi/guides/v4/ "Odds API Documentation V4 | The Odds API"
[4]: https://docs.polymarket.com/concepts/markets-events?utm_source=chatgpt.com "Markets & Events"
[5]: https://docs.polymarket.com/api-reference/trade/post-a-new-order "Post a new order - Polymarket Documentation"
[6]: https://docs.polymarket.com/trading/orders/create?utm_source=chatgpt.com "Create Order"
[7]: https://docs.polymarket.com/trading/overview?utm_source=chatgpt.com "Overview - Polymarket Documentation"
[8]: https://docs.polymarket.com/api-reference/rewards/get-current-active-rewards-configurations?utm_source=chatgpt.com "Get current active rewards configurations"
