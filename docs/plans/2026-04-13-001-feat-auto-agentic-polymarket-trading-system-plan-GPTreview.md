### 1. Executive verdict

This is the best version of the plan so far. It is no longer a brainstorm; it is a serious systems design with a coherent security posture, phased rollout, and explicit trade/research separation. But it is still **not implementation-ready for safe live deployment**. The remaining risk is no longer high-level architecture. It is the venue boundary: the plan still lacks an executable contract for `maker`/`signer`/API-key/funder alignment, nonce and idempotency, heartbeat-driven order liveness, and the full Polymarket order/trade state machine. Those are first-capital blockers, not cleanup work.  ([Polymarket Documentation][1])

My blunt judgment: **keep the architecture, cut the scope hard, and move mandatory safety work earlier**. The document is good enough to preserve, but not good enough to code blindly or fund live as written.  

### 2. What is already strong

1. The architecture posture is right. The shift to a deterministic trading core with a one-way research lab, plus 3-account isolation and no research-to-trade network path, is the correct default for this project class. Re-opening that would be a mistake.  

2. The security boundary is conceptually strong. `SignalCard -> IntentCard -> RiskTicket -> Signer -> OMS` is the right shape, and preserving signer hard caps plus a shadow verifier is the right defense-in-depth model. 

3. The initial strategy choice is sane. The Odds API currently lists Pinnacle among EU bookmakers, covers EPL, Serie A, La Liga, and Ligue 1, offers historical odds on paid plans, and lists the 100K-credit plan at $59/month. That makes the day-one reference stack plausible, cheap, and operationally simple enough for a solo builder. ([The Odds API][2])

4. The evaluation ladder is right. Replay -> stress -> shadow -> tiny live is exactly the right promotion structure for a venue where execution realism is the hardest part.  

5. The plan correctly treats fees as part of the signed order boundary. Current Polymarket docs still require `feeRateBps` in the signed payload for custom order flows, and the official clients auto-fetch it. That is the right instinct even though the implementation details still need tightening. ([Polymarket Documentation][3])

### 3. Remaining blockers

1. **`CanonicalOrderBlobV1` is still not codeable safely.**
   It is missing an exact, venue-complete field contract. Current Polymarket order creation supports `tickSize`, `negRisk`, `postOnly`, custom `feeRateBps`, custom `nonce`, `taker`, GTD expiration, and local `createOrder` before `postOrder`. Your blob must either be a strict superset of that object or be reduced to a deterministic wrapper around the official SDK’s local order builder. Right now it is an abstraction, not a spec. The exact change needed: define every field, unit, enum, default, canonical serialization rule, and validation rule, then golden-test blob-to-order parity against accepted staging orders. Also stop pinning `ethers` v6 until you prove compatibility; the current official TypeScript docs still install `@polymarket/clob-client` with `ethers@5`. ([Polymarket Documentation][4])

2. **The `maker` / `signer` / API-key / funder boundary is still under-specified.**
   Polymarket currently rejects orders when the `maker` address does not match the API key owner or when the `signer` address does not match the API key address. That means your wallet mode is not a cosmetic choice; it is a hard interface contract. The exact change needed: pick **one** wallet mode for v1, prove it on staging end-to-end, and ban every other mode from the first implementation. For a solo builder, that means one tested path for: derive API key, create local order, post order, cancel order, heartbeat, and rotate credentials. ([Polymarket Documentation][1])

3. **Nonce and idempotency are missing as first-class services.**
   Current Polymarket docs expose custom nonce support and explicit `invalid nonce` failures. Your `SUBMIT_UNKNOWN` logic is not enough without a persistent nonce lease plus retry key. The exact change needed: add a nonce allocator with durable leases, one `idempotency_key` per decision, and a rule that retries reuse the same order identity until venue state is resolved. ([Polymarket Documentation][4])

4. **The OMS state machine is incomplete.**
   Polymarket’s current insert statuses include `live`, `matched`, `delayed`, and `unmatched`, not just `live/delayed/matched/rejected`. Separately, trades have their own lifecycle (`MATCHED`, `MINED`, `CONFIRMED`, `RETRYING`, `FAILED`). And open orders can disappear because heartbeat liveness is lost. The exact change needed: split your state machine into at least three layers: insert state, trade-settlement state, and heartbeat/session state. ([Polymarket Documentation][5])

5. **The event-mapping contract is too weak for safe automation.**
   A 5-step join plus a 10-minute tolerance is not enough for football markets with postponed starts, aliases, neutral venues, same teams in multiple competitions, and market-type ambiguity. The exact change needed: introduce a persistent mapping registry with states like `CANDIDATE`, `AUTO_LOCKED`, `MANUAL_LOCKED`, `BROKEN`, `SETTLED`; trade only locked mappings; and use Polymarket’s `teams` / sports metadata endpoints plus The Odds API event fields and `last_update` timestamps as structured inputs. ([Polymarket Documentation][6])

6. **The replay design cannot support the execution claims the plan makes.**
   The planned historical triple of bookmaker odds + Polymarket prices + outcomes can test directional edge. It cannot test queue position, ghost liquidity, selective toxicity, reward scoring, or accidental taker leakage. The exact change needed: formally split evaluation into two engines: `settlement replay` for directional alpha and `execution calibration` for fill/toxicity, with the latter learned only from paper/shadow/live telemetry. 

7. **The economics model conflates alpha, maker rebates, and liquidity rewards.**
   Current Polymarket docs separate at least three things: taker-fee-funded maker rebates, per-market liquidity reward configs, and per-order scoring eligibility. Reward configs are market-specific and exposed via `/rewards/markets/current`; maker rebates are exposed separately via `/rebates/current`; and scoring is per order via `/order-scoring`. The exact change needed: track `alpha_ex_reward`, `maker_rebates_realized`, and `liquidity_rewards_realized` as separate PnL lines and refuse to underwrite the strategy on blended economics. ([Polymarket Documentation][7])

8. **Sizing is missing.**
   The document has risk caps, but not a deterministic sizing function. That means the allocator and risk gateway cannot be implemented or backtested unambiguously. The exact change needed: define a v1 size ladder now, even if crude. For example: one fixed notional ladder by net edge bucket, then cap by free balance, open-order reserve, market liquidity, and signer hard caps. 

### 4. High-severity weaknesses

1. **Mandatory safety work is sequenced too late.**
   Heartbeat-aware order liveness, cancel-only behavior, rollback, and the minimal independent shadow verifier belong before first live capital, not after multi-league expansion. Current Polymarket behavior includes heartbeat-driven auto-cancel and explicit cancel-only / disabled venue modes, so failing closed is a day-one requirement. Fix: move a minimal shadow verifier, heartbeat manager, and deploy rollback into the pre-live path. ([Polymarket Documentation][4])

2. **The rate-limit model is stale and pointed at the wrong bottleneck.**
   The plan still cites 3,000 order requests per 10 minutes as the main throughput constraint. Current docs show `POST /order` at 36,000 per 10 minutes sustained and `POST /orders` at 15,000 per 10 minutes sustained, with Cloudflare throttling that can delay or queue requests instead of immediately rejecting them. Your first sports FLB sleeve is not rate-limit-bound; it is fill/toxicity-bound. Fix: replace hard-coded throughput assumptions with a dynamic throttler and latency-aware timeout model. ([Polymarket Documentation][8])

3. **Maker-first is not enforced by construction.**
   Current Polymarket docs support `postOnly`, and post-only orders are rejected if they would cross the spread. In a maker-first sleeve, that should be mandatory. Fix: all v1 live FLB orders should be `postOnly=true` and GTD/GTC only; accidental taker orders should be treated as bugs, not as a metric to optimize later. ([Polymarket Documentation][5])

4. **The polling/staleness plan is optimistic relative to source cadence.**
   The Odds API currently says featured markets update at 60-second pre-match intervals and betting exchanges at 30 seconds, with cadence tightening only inside six hours. Polling every 30 seconds in the last hour against an API-only featured market feed may buy little besides extra credit burn unless you switch to exchange data or key off source `last_update`. Fix: drive staleness from source timestamps, not poll frequency, and tighten the no-new-entry window until shadow data proves otherwise. ([The Odds API][9])

5. **The phase gates use weak metrics.**
   `Win rate >60%` is not a useful gate for favorite-heavy strategies, and `positive PnL over 20 trading days` is too noisy at $500-$1,000 capital. Fix: use `edge_after_fees`, CLV, accidental taker count, fill lower bounds, mapping error count, and invariant-breach count.

6. **The incident model still assumes a human on-call loop.**
   A solo builder cannot rely on “ack in 2 minutes” as a primary safety control. The system has to self-protect. Fix: primary kill path is “stop heartbeats -> cancel-all -> cancel-only mode,” with the human as secondary diagnosis. Current docs say heartbeat loss auto-cancels open orders and `cancel-all` works even in cancel-only mode. ([Polymarket Documentation][4])

7. **The dependency plan adds avoidable integration risk.**
   The current official TypeScript docs still show `ethers@5`, while the plan hard-pins `ethers` v6. Fix: either align to the official stack for v1 or isolate your custom signer from the official client completely. Do not sit in the middle. ([Polymarket Documentation][10])

### 5. Section-by-section review

1. **Overview / architecture**
   Keep the two-plane architecture and 3-account target. Cut the “12 agents -> CIO weighted logit pooling” implementation from v1. Your first production strategy is one deterministic sleeve. For now, `SignalCard -> IntentCard` should be nearly identity. The current architecture is strong; the implementation plan is over-generalized for its first live target. 

2. **Phase 0**
   This phase is underpowered. It should include: one chosen wallet mode, staging smoke tests, heartbeat manager, explicit nonce/idempotency service, and a full order parity suite against staging. Add a pre-live smoke pack: `derive API key`, `createOrder`, `postOrder`, `getOpenOrders`, `cancelOrder`, `cancelAll`, `heartbeat`, and `GET /order-scoring`. Also replace “signer skeleton” with a minimal but exact v1 contract: post-only GTD only, no market orders, no neg-risk, no batch orders yet. ([Polymarket Documentation][4])

3. **Phase 1**
   This phase is over-scoped. Keep market WS, user WS, heartbeat, and 425/503 handling. Defer RTDS entirely; it is irrelevant to EPL FLB. Add explicit handling for `503` disabled and `503` cancel-only, not just 425 restart windows. Also persist `heartbeat_id` as session state and test the fail-closed path. ([Polymarket Documentation][11])

4. **Phase 2**
   Cut from four leagues to one: EPL only. Add a real mapping registry, use Polymarket `teams` data, and replace the unimplementable “no unresolved lineup/injury shock” rule with a deterministic `odds-shock` filter based on your existing reference feed. Also bind decisions to source `last_update`, not just polling cadence. Historical backfill is good here, but only for directional calibration and staleness-haircut estimation, not fill modeling. ([Polymarket Documentation][6])

5. **Phase 3**
   Rename this phase in practice: it is not “paper trading,” it is “live-code shadow with execution telemetry.” Replace `win rate >60%` as an exit gate. Log every insert status, reward-scoring state, reward config hash, source age, mapping confidence, and edge after fee/haircut. Without those fields, you cannot calibrate the later execution model.

6. **Phase 4**
   Split it. `Settlement replay` and `execution model` should not be one phase artifact. The current “replay reproduces paper within ±5%” target is not credible if the replay input does not contain the live execution context. Make the exit criteria: “decision replay is bit-for-bit reproducible from raw logs” and “execution model error bands are measured, not assumed.”

7. **Phase 5**
   The activation criteria are internally inconsistent. “2 weeks shadow, 8 matchdays, 150 raw opportunities” does not fit one league cleanly. Rewrite the gate in calendar and count terms: a minimum number of order attempts, fills, mapped events, and source-age observations. Also require zero false-positive mappings and zero accidental taker inserts.

8. **Phase 6**
   First live capital should not begin before a **minimal** shadow risk verifier, heartbeat-loss drill, rollback drill, and venue restart/cancel-only drill are working. Positive PnL over 20 trading days is not the right gate. Use invariant adherence, ex-reward edge, fill floor, and operator intervention count instead.

9. **Phases 7-9**
   These are too early. Second league, latency/oracle arb, hot-wallet sleeve, full failover CIO, LLM hot-path guardrails, and the full autoresearch lab should all move behind “one league, one strategy, 60 days stable live, zero safety breaches.” The target architecture can remain intact; the implementation sequence should not.

### 6. Scope cuts for a real MVP

1. **Keep**
   EPL only, pre-match only, one wallet mode only, one execution mode only, one order type only: `postOnly + GTD` limit orders through the official two-step local-sign / post flow. Keep the signer/risk-ticket boundary, the one-way research posture, and the replay -> shadow -> tiny-live promotion ladder.  

2. **Keep**
   The Odds API + Polymarket Gamma/CLOB + Polymarket `teams` / sports metadata. Nothing else for v1.

3. **Keep**
   A minimal shadow risk verifier, but make it exposure-only first. No full hot-failover logic yet.

4. **Cut now**
   RTDS, latency/oracle arb, the in-memory hot wallet, second league, multi-strategy interaction logic, full market-making lock system, and the entire autoresearch lab.

5. **Cut now**
   Market orders, FOK/FAK, neg-risk support, multi-wallet abstraction, batch quoting generalization, Firecracker research sandboxing, SQS proposal governance, and LLM guardrails on the hot path.

6. **Cut now**
   Shin cross-check on the critical path, 10-shock stress lab breadth, and full Aurora/ECS/Fargate complexity. A single durable DB plus object storage is enough for the first credible MVP.

7. **Cut now**
   Any metric that depends on reward-pool mythology. Treat rewards as opportunistic, not foundational.

### 7. Must-prove-before-live checklist

1. **Order-boundary parity**
   For a large staging sample, every accepted order proves your `CanonicalOrderBlobV1 -> signed Polymarket order` mapping is exact. Zero unexplained rejects on maker/signer mismatch, fee rate, nonce, tick size, or expiration.

2. **Nonce/idempotency correctness**
   A disconnect/retry test set produces zero duplicate live orders and zero `invalid nonce` failures attributable to your retry logic. ([Polymarket Documentation][1])

3. **Heartbeat fail-closed behavior**
   Stopping the heartbeat cancels all resting orders within the venue’s liveness window, and your internal state converges without orphaned exposure. ([Polymarket Documentation][4])

4. **Venue failure drills**
   You have run drills for: 425 restart, 503 cancel-only, 503 disabled, user WS loss, market WS loss, and delayed/unmatched inserts. The result in every case is safe degradation, not ambiguous exposure. ([Polymarket Documentation][11])

5. **Mapping accuracy**
   Zero false-positive mappings in a manually audited sample. Auto-lock only for high-confidence cases; everything else is manual review or no-trade.

6. **Start-time shift handling**
   A scheduled-start change updates GTD expirations and no-trade windows correctly. No assumption that Polymarket’s sports auto-clear will save you if the start time moves. ([Polymarket Documentation][4])

7. **Directional edge ex-reward**
   Shadow proves positive edge after staleness haircut and fees, excluding liquidity rewards and rebates.

8. **Fill floor**
   You have an empirical lower bound for fill rate by segment, and it is above the floor required for positive net EV. Aspirational targets are not enough.

9. **Accidental taker rate**
   For the maker sleeve, accidental taker inserts are zero.

10. **Reward attribution separation**
    You can report pure alpha, realized rebates, and realized liquidity rewards separately for every day and every market. ([Polymarket Documentation][12])

11. **Shadow risk divergence**
    Primary and shadow exposure calculators stay within threshold in normal operation, and deliberate induced divergence trips cancel-only correctly.

12. **Rollback and key-rotation dry run**
    You have completed one rollback drill and one signer/API-key rotation drill in paper or staging without orphan orders or lost control.

### 8. Revised 4–8 week action plan

1. **Days 1-5: lock the venue contract**
   Pick one wallet mode. Align the SDK/runtime versions. Build a staging smoke suite for create, post, query, cancel, cancel-all, heartbeat, and order-scoring. No other work comes first. ([Polymarket Documentation][13])

2. **Days 6-12: implement the minimal signer boundary**
   Define `CanonicalOrderBlobV1`, `RiskTicketV1`, nonce leases, and idempotency. Restrict v1 to post-only GTD orders only. Add golden tests against accepted staging orders.

3. **Days 13-20: build the EPL-only reference and mapping stack**
   Integrate Polymarket market/event/team discovery plus The Odds API. Add source `last_update`, mapping registry states, and manual review tooling. Replace injury/news logic with odds-shock logic.

4. **Days 21-28: run live-code shadow with full telemetry**
   Place shadow orders only. Log insert states, source age, mapping confidence, reward scoring, reward config, edge after fees, and post-fill drift. Build a simple dashboard and daily reconciliation.

5. **Days 29-42: add minimal independent risk and failure drills**
   Implement the shadow exposure checker, heartbeat-loss kill path, 425/503 handling, and deployment rollback. Measure fill floors and replay/live divergence from actual telemetry.

6. **Days 43-56: decide go/no-go for tiny live**
   Only now decide whether live capital is justified. The decision should depend on boundary correctness, mapping accuracy, invariant adherence, and shadow EV—not on hope, and not on architecture completeness.

At the 4-week mark, the line in the sand should be after step 3. If step 3 is not clean, tiny live is nowhere near ready.

### 9. Concrete spec patches

1. **Patch `CanonicalOrderBlobV1` down to a v1-safe subset**
   Use a strict schema like:

```ts
type CanonicalOrderBlobV1 = {
  version: 1
  venue: "polymarket_clob"
  env: "staging" | "prod"
  idempotency_key: string // uuidv7
  intent_id: string
  risk_ticket_id: string

  maker_address: string
  signer_address: string
  funder_address: string
  signature_type: 2 // v1: lock to one mode if using Safe

  condition_id: string
  market_id: string
  token_id: string

  side: "BUY" | "SELL"
  order_type: "GTD" // v1 only
  post_only: true   // v1 only

  price_ticks: number
  tick_size: "0.01" | "0.001" | "0.0001" | "0.1"
  shares_e6: number

  expiration_sec: number
  fee_rate_bps: number
  neg_risk: false   // v1 only
  taker: "0x0000000000000000000000000000000000000000"

  nonce: number

  venue_book_hash: string
  venue_book_ts_ms: number
  reference_snapshot_id: string
  reference_age_ms: number
  mapping_id: string
  mapping_confidence_ppm: number
}
```

Signer validation rules:

* reject anything not `post_only=true`
* reject anything not `order_type="GTD"` for v1
* reject if `expiration_sec < now + 61` because Polymarket GTD has a 60-second security threshold
* reject if tick alignment fails
* reject if `fee_rate_bps` is stale or missing
* reject if nonce lease is not active
* reject if mapping is not locked
* reject if `venue_book_ts_ms` is stale beyond your sleeve budget. ([Polymarket Documentation][4])

2. **Patch `RiskTicketV1` to bind the real safety invariants**

```ts
type RiskTicketV1 = {
  version: 1
  ticket_id: string
  intent_id: string
  order_blob_hash: string

  issued_at_ms: number
  expires_at_ms: number
  policy_hash: string

  nav_usdc_e6: number
  free_balance_usdc_e6: number
  max_order_usdc_e6: number
  max_market_usdc_e6: number
  max_cluster_usdc_e6: number
  max_daily_loss_usdc_e6: number

  mapping_id: string
  mapping_confidence_ppm: number
  reference_snapshot_id: string
  reference_age_ms: number

  signer_address: string
  funder_address: string
  signature_type: 2
}
```

Critical rule: the signer signs only when `sha256(blob) == order_blob_hash` **and** `policy_hash` matches its local immutable policy set.

3. **Patch the OMS into three state machines**

```txt
Insert state:
CREATED -> RISK_APPROVED -> SIGNED -> POSTING ->
{ LIVE_RESTING | INSERT_MATCHED | INSERT_DELAYED | INSERT_UNMATCHED | INSERT_REJECTED | INSERT_UNKNOWN }

Trade state:
INSERT_MATCHED/DELAYED/UNMATCHED -> MATCHED_PENDING_CHAIN ->
{ MINED -> CONFIRMED | RETRYING -> CONFIRMED | FAILED }

Session state:
HEALTHY -> DEGRADED -> HEARTBEAT_LOST -> CANCEL_EXPECTED -> RECONCILED
```

This is required because current Polymarket behavior distinguishes insert status from trade settlement and separately uses heartbeat to cancel all resting orders. ([Polymarket Documentation][5])

4. **Patch the mapping system into a real registry**

```txt
DISCOVERED -> CANDIDATE -> AUTO_LOCKED | MANUAL_REVIEW | REJECTED -> ACTIVE -> BROKEN -> SETTLED
```

`AUTO_LOCKED` only if all hold:

* exact or alias-normalized team match on both sides
* sport + league match
* unique candidate
* commence time delta <= 5 minutes
* approved market-type mapping
* no duplicate candidate within confidence band

Otherwise: `MANUAL_REVIEW` or `REJECTED`. No trading outside `AUTO_LOCKED` or `MANUAL_LOCKED`.

5. **Patch v1 sizing into a fixed ladder, not a model**

```txt
edge_ex_reward_bps = ref_prob_bps
                   - market_price_bps
                   - staleness_haircut_bps
                   - fee_drag_bps

Enter only if:
- edge_ex_reward_bps >= 75
- edge_total_bps (including modeled reward) >= 150
- source_age <= 120s
- no odds-shock > 150 bps over 5m
```

Size ladder:

* 150–199 total bps: $5
* 200–299 total bps: $10
* 300+ total bps: $20

Then cap by:

* free balance after open-order reserves
* per-market cap
* cluster cap
* signer hard caps

6. **Patch the telemetry schema now, before shadow**

Add these fields at minimum:

* `insert_status`
* `trade_status`
* `post_only`
* `fee_rate_bps`
* `fees_enabled`
* `order_scoring`
* `rewards_max_spread`
* `rewards_min_size`
* `reward_total_daily_rate`
* `reference_last_update_ts`
* `mapping_id`
* `mapping_confidence`
* `edge_ex_reward_bps`
* `edge_total_bps`
* `venue_book_hash`
* `heartbeat_epoch`
* `maker_or_taker_actual`

Current Polymarket APIs expose per-order scoring and per-market reward configuration; if you do not log them now, you will not be able to explain realized economics later. ([Polymarket Documentation][14])

7. **Patch the breaker state machine**

```txt
NORMAL
-> DEGRADED        // feed stale, mapping stale, shadow lag
-> CANCEL_ONLY     // shadow divergence, heartbeat loss, 503 cancel-only, repeated 425
-> HALT            // signer mismatch, unknown exposure, repeated failed reconciliation
```

Trigger examples:

* heartbeat lost
* mapping status `BROKEN`
* source age above threshold
* shadow divergence > 10 bps NAV or > $25 in tiny live
* 503 disabled
* repeated `INSERT_UNKNOWN` above 0.5% in a rolling window. ([Polymarket Documentation][1])

[1]: https://docs.polymarket.com/resources/error-codes "Error Codes - Polymarket Documentation"
[2]: https://the-odds-api.com/ "Sports Odds API | The Odds API"
[3]: https://docs.polymarket.com/trading/fees "Fees - Polymarket Documentation"
[4]: https://docs.polymarket.com/trading/orders/create "Create Order - Polymarket Documentation"
[5]: https://docs.polymarket.com/concepts/order-lifecycle "Order Lifecycle - Polymarket Documentation"
[6]: https://docs.polymarket.com/api-reference/sports/list-teams?utm_source=chatgpt.com "List teams"
[7]: https://docs.polymarket.com/market-makers/maker-rebates "Maker Rebates Program - Polymarket Documentation"
[8]: https://docs.polymarket.com/api-reference/rate-limits "Rate Limits - Polymarket Documentation"
[9]: https://the-odds-api.com/sports-odds-data/update-intervals.html "Odds API Update Interval | The Odds API"
[10]: https://docs.polymarket.com/api-reference/clients-sdks "Clients & SDKs - Polymarket Documentation"
[11]: https://docs.polymarket.com/trading/matching-engine?utm_source=chatgpt.com "Matching Engine Restarts"
[12]: https://docs.polymarket.com/api-reference/rebates/get-current-rebated-fees-for-a-maker "Get current rebated fees for a maker - Polymarket Documentation"
[13]: https://docs.polymarket.com/trading/quickstart "Quickstart - Polymarket Documentation"
[14]: https://docs.polymarket.com/api-reference/trade/get-order-scoring-status "Get order scoring status - Polymarket Documentation"
