You are reviewing v2 of an implementation plan for an auto-agentic Polymarket trading system. This is a live trading system with real money at stake.

## Context

This plan has been through 4 rounds of iterative design review (3 design passes + your external review of the v1 plan). Your previous review identified 8 critical blockers and 7 high-severity weaknesses. This v2 plan incorporates your feedback. We also independently verified key assumptions against current Polymarket docs and npm.

## What changed in v2 (based on your review)

1. **Front-loaded venue contract verification** — Phase 0 is now "prove orders work on staging" (Days 1-5), not "write schemas"
2. **Adopted v1-safe CanonicalOrderBlobV1** — postOnly=true, GTD only, negRisk=false, signature type 2 locked
3. **Split OMS into 3 state machines** — insert (live/matched/delayed/unmatched), trade-settlement (MINED/CONFIRMED/RETRYING/FAILED), session/heartbeat (HEALTHY→DEGRADED→HEARTBEAT_LOST→CANCEL_EXPECTED)
4. **Added breaker state machine** — NORMAL→DEGRADED→CANCEL_ONLY→HALT with self-protecting primary kill path (no human required)
5. **Added nonce allocator** as first-class service with persistent leases and crash recovery
6. **Added mapping registry** with state machine (DISCOVERED→CANDIDATE→AUTO_LOCKED→ACTIVE→SETTLED), no trading outside locked mappings
7. **Moved ALL safety work before first live capital** — shadow risk verifier, heartbeat drill, venue failure drills, rollback drill, stress tests at Phase 5, not Phase 8
8. **Added 12-point must-prove-before-live checklist** gating Phase 6
9. **Cut scope hard** — EPL only, single VPS, no RTDS/latency-arb/autoresearch until Phase 8
10. **Added v1 sizing ladder** — fixed $5/$10/$20 by edge bucket, not a model
11. **Added PnL attribution separation** — alpha_ex_reward, maker_rebates_realized, liquidity_rewards_realized as separate lines
12. **Added odds-shock filter** replacing unimplementable "no unresolved lineup/injury shock"
13. **Staleness driven by source.last_update** not poll frequency

## Critical findings from our independent venue verification

- **SDK uses viem, not ethers.** `@polymarket/clob-client@5.8.1` depends on `viem ^2.46.3` in production. ethers is dev-only. Plan updated to use viem.
- **Rate limits are 36,000/10min** (POST /order sustained), not 3,000. Throughput is NOT the bottleneck.
- **Insert statuses are 4 states**: live, matched, delayed, unmatched. No explicit "rejected" in lifecycle docs.
- **No /teams endpoint exists.** Team mapping must use market slugs and metadata.
- **Heartbeat auto-cancel timeout is undocumented.** Must determine empirically on staging.
- **Wallet identity constraints are ambiguous** in docs. Must test on staging.

## Your task

Review the v2 plan below with the same rigor as your first review. Specifically:

1. **Score each of your 8 original blockers**: Resolved / Partially Resolved / Unresolved
2. **Score each of your 7 high-severity weaknesses**: Resolved / Partially Resolved / Unresolved
3. **Evaluate the must-prove-before-live checklist** (Phase 5): Is it complete? What's missing?
4. **Evaluate the v1-safe CanonicalOrderBlobV1**: Is the schema now codeable? What fields are still wrong or missing?
5. **Evaluate the phase sequencing**: Is the "prove venue contract first" approach correct? Are any phases still out of order?
6. **Identify NEW gaps** introduced by the v2 changes (scope cuts can create new risks)
7. **Judge the overall readiness**: Is this plan now safe to begin implementing? What is the single most important remaining risk?

Be blunt. This is a live trading system. If something is still wrong, say so. If something is now right, acknowledge it and move on. We want to converge, not iterate forever.

---

## v2 PLAN DOCUMENT

# Auto-Agentic Polymarket Trading System v2

## Venue Contract Verification Results (2026-04-14)

**Verified against current Polymarket docs and npm registry:**

| Question | Finding | Impact |
|----------|---------|--------|
| **ethers version** | SDK `@polymarket/clob-client@5.8.1` uses **viem ^2.46.3** in production, NOT ethers. ethers ^5.8.0 is dev-only. | **CRITICAL**: Remove ethers from plan. Use viem for signing, or build custom signer with viem. |
| **Rate limits** | `POST /order`: burst 3,500/10s, sustained **36,000/10min**. `POST /orders`: burst 1,000/10s, sustained **15,000/10min**. Throttles (delays), doesn't reject. | Our plan's "3,000/10min" was wrong. Throughput is NOT the bottleneck. |
| **Order flow** | Confirmed: `createOrder()` (local sign) → `postOrder()` (submit). Also `createAndPostOrder()` combined. | Ready to implement. |
| **Wallet modes** | Signer's private key derives L2 API credentials. Proxy wallet is funder. Exact maker=API-key-owner constraint **NOT explicitly documented**. | **HIGH RISK**: Must test on staging. Contact Polymarket support if ambiguous. |
| **Heartbeat** | Auto-cancels confirmed. **Exact timeout NOT documented** -- docs say "regularly" but no seconds/minutes specified. | **HIGH RISK**: Must determine empirically on staging before live. |
| **Insert statuses** | 4 states: `live`, `matched`, `delayed` (sports 1s delay), `unmatched` (post-delay, placed on book). No explicit `rejected` status in lifecycle docs. | OMS must handle `delayed` → `unmatched` path for sports. |
| **Sports /teams** | **NO /teams endpoint exists**. `/sports` returns sport-level metadata only. | Team mapping must use market slugs, group titles, and external sources. |
| **Scoring/Rewards** | `GET /order-scoring` (boolean scoring field), `GET /rewards/markets/current` (active configs). No separate rebates endpoint. | Can query scoring eligibility and reward configs. Rebates via order mechanisms. |

**Dependency correction:**
```json
{
  "dependencies": {
    "viem": "^2.46.0",
    "@polymarket/clob-client": "^5.8.0",
    "@noble/ed25519": "^2.4.0",
    "@noble/hashes": "^2.2.0",
    "cborg": "^5.0.0",
    "ws": "^8.16.0",
    "ioredis": "^5.3.0",
    "dotenv": "^16.4.0"
  }
}
```

**Three open questions requiring staging verification:**
1. Exact wallet identity constraints (maker/signer/API-key-owner relationships)
2. Heartbeat auto-cancel timeout duration (seconds? minutes?)
3. Team name extraction from market metadata for event mapping (since no /teams endpoint)

---

## Design Principle: Prove the Venue Contract First

This plan's central lesson from 4 rounds of review: **the architecture is sound, but the venue boundary is where real money dies**. Every phase gate is designed around proving that the system's understanding of Polymarket's API, state transitions, and execution model is correct -- not around feature completeness.

**v1 constraints (non-negotiable until 60 days stable live):**
- EPL only (one league)
- `postOnly = true` (no accidental taker orders)
- `GTD` orders only (no GTC, FOK, FAK)
- `negRisk = false` (no multi-outcome markets)
- Signature type 2 (Gnosis Safe) locked
- One wallet mode, proven end-to-end on staging
- No market orders, no batch orders, no multi-wallet

## Phase 0: Venue Contract Lock (Days 1-5)

**Goal:** Prove the order lifecycle works end-to-end on staging before writing any strategy code.

**Tasks:**
- [ ] **V0.1** Install `@polymarket/clob-client@^5.8.0`. SDK uses **viem** (not ethers) in production. Use viem for all EIP-712 signing. Remove ethers from dependencies entirely.
- [ ] **V0.2** Pick one wallet mode: derive API key from Gnosis Safe signer, confirm `maker = Safe address`, `signer = authorized key address`, API key owner = signer address
- [ ] **V0.3** Build staging smoke suite proving ALL of these work:
  - `deriveApiKey()` — get API credentials from wallet signature
  - `createOrder()` — local EIP-712 signing (postOnly=true, GTD, single market)
  - `postOrder()` — submit to venue, receive insert status
  - `getOpenOrders()` — query resting orders
  - `cancelOrder()` — cancel by order ID
  - `cancelAll()` — emergency cancel all resting orders
  - `getOrderScoring()` — verify order reward eligibility
- [ ] **V0.4** Heartbeat smoke test: start heartbeat → verify orders stay live → stop heartbeat → **measure exact auto-cancel timeout** (docs say "regularly" but no seconds specified). Record the window. This is a safety-critical parameter.
- [ ] **V0.5** Record every field Polymarket returns: insert statuses (`live`, `matched`, `delayed`, `unmatched`), trade statuses (`MATCHED`, `MINED`, `CONFIRMED`, `RETRYING`, `FAILED`), error codes, scoring fields. This becomes the ground truth for the OMS.
- [ ] **V0.6** Verify rate limits empirically: `POST /order` burst 3,500/10s sustained 36,000/10min, `POST /orders` burst 1,000/10s sustained 15,000/10min. Confirm Cloudflare throttling (delays, not rejects) behavior.
- [ ] **V0.7** Test wallet identity constraints: does `maker` MUST equal API-key-owner? Does `signer` MUST equal API-key-address? Try mismatches and record exact error codes.
- [ ] **V0.8** Extract team names from market metadata: since no `/teams` endpoint exists, test extracting team info from market `slug`, `group_item_title`, sports metadata, and condition descriptions. Document extraction patterns.
- [ ] **V0.9** Document everything in `docs/VENUE_CONTRACT.md`: wallet mode, SDK version, exact field mappings, error codes, heartbeat timeout, rate limit behavior, team name extraction patterns.

**Exit criteria:**
- Zero unexplained rejects on staging for 50+ orders across create/post/cancel/cancel-all
- Heartbeat fail-closed behavior confirmed with **exact timeout measured in seconds**
- Wallet identity constraints documented (which address mismatches cause rejects)
- Team name extraction pattern proven on 20+ EPL markets
- `VENUE_CONTRACT.md` documents every field, status, error code, and timing observed
- SDK version pinned: `@polymarket/clob-client@^5.8.0` with `viem@^2.46.0`

**THIS IS THE GO/NO-GO FOR THE ENTIRE PROJECT.** If venue smoke fails by Day 5, stop and investigate. Do not proceed.

---

## Phase 1: Schemas & Signer (Days 6-14)

**Goal:** Define v1-safe order blob, risk ticket, nonce service, and signer with hard caps.

**Tasks:**
- [ ] **V1.1** Define `CanonicalOrderBlobV1` -- v1-safe subset ONLY:

```typescript
type CanonicalOrderBlobV1 = {
  version: 1
  venue: "polymarket_clob"
  env: "staging" | "prod"
  idempotency_key: string        // uuidv7
  intent_id: string
  risk_ticket_id: string

  maker_address: string          // = Gnosis Safe address
  signer_address: string         // = current authorized key
  funder_address: string         // = maker_address for v1
  signature_type: 2              // Gnosis Safe LOCKED for v1 (use viem signTypedData, NOT ethers)

  condition_id: string
  market_id: string
  token_id: string

  side: "BUY" | "SELL"
  order_type: "GTD"              // v1 ONLY
  post_only: true                // v1 ONLY -- accidental taker = bug

  price_ticks: number
  tick_size: "0.01" | "0.001" | "0.0001" | "0.1"
  shares_e6: number

  expiration_sec: number         // must be > now + 61 (60s venue threshold)
  fee_rate_bps: number           // freshly fetched, NEVER cached
  neg_risk: false                // v1 ONLY
  taker: "0x0000000000000000000000000000000000000000"

  nonce: number                  // from nonce allocator

  // Execution context (for telemetry, not sent to venue)
  venue_book_hash: string
  venue_book_ts_ms: number
  reference_snapshot_id: string
  reference_age_ms: number
  mapping_id: string
  mapping_confidence_ppm: number
}
```

- [ ] **V1.2** Define `RiskTicketV1`:

```typescript
type RiskTicketV1 = {
  version: 1
  ticket_id: string
  intent_id: string
  order_blob_hash: string        // sha256 of canonical blob bytes

  issued_at_ms: number
  expires_at_ms: number
  policy_hash: string            // hash of immutable policy set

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
}
```

- [ ] **V1.3** Nonce allocator service:
  - Persistent nonce leases (SQLite for dev, Postgres for prod)
  - Each order gets a unique nonce lease BEFORE signing
  - On crash recovery: scan open nonce leases, reconcile with venue
  - Retry reuses same nonce + idempotency_key until venue state resolves
  - Test: disconnect/retry produces zero duplicates and zero `invalid nonce` errors

- [ ] **V1.4** Signer with hard caps and v1 validation:
  - Reject anything not `post_only=true`
  - Reject anything not `order_type="GTD"`
  - Reject if `expiration_sec < now + 61`
  - Reject if tick alignment fails
  - Reject if `fee_rate_bps` is stale (>30s old)
  - Reject if nonce lease not active
  - Reject if mapping not in `AUTO_LOCKED` or `MANUAL_LOCKED` state
  - Reject if `venue_book_ts_ms` is stale beyond sleeve budget
  - Hard caps: 0.25% NAV/order, 1% NAV/15min, 2%/hr, 4%/day, 7% total open

- [ ] **V1.5** Golden test suite: for every accepted staging order from Phase 0, verify `CanonicalOrderBlobV1 → signed Polymarket order` mapping produces identical bytes. Zero parity failures.

- [ ] **V1.6** CI/CD: GitHub Actions (lint, type-check, unit test, golden parity test)

**Exit criteria:**
- Golden tests pass: blob→order parity is exact against staging data
- Nonce allocator survives crash/restart with zero duplicates in test
- Signer rejects all v1 constraint violations
- Hard caps enforced in tests

---

## Phase 2: Three-Layer OMS + Heartbeat Manager (Days 15-28)

**Goal:** Order management with full Polymarket state coverage and fail-closed safety.

**Tasks:**
- [ ] **V2.1** Insert state machine:
```
CREATED → RISK_APPROVED → SIGNED → POSTING →
{ LIVE_RESTING | INSERT_MATCHED | INSERT_DELAYED | INSERT_UNMATCHED | INSERT_REJECTED | INSERT_UNKNOWN }
```
  - POSTING timeout: 2s standard → INSERT_UNKNOWN → query before retry
  - INSERT_DELAYED: sports 1-second matching delay state
  - INSERT_UNMATCHED: order not matched during delay window

- [ ] **V2.2** Trade settlement state machine:
```
INSERT_MATCHED → MATCHED_PENDING_CHAIN →
{ MINED → CONFIRMED | RETRYING → CONFIRMED | RETRYING → FAILED }
```

- [ ] **V2.3** Session/heartbeat state machine:
```
HEALTHY → DEGRADED → HEARTBEAT_LOST → CANCEL_EXPECTED → RECONCILED
```
  - Heartbeat manager: maintain `heartbeat_id` as session state
  - On heartbeat loss: Polymarket auto-cancels resting orders
  - System confirms cancellation, enters CANCEL_EXPECTED, reconciles

- [ ] **V2.4** Breaker state machine:
```
NORMAL → DEGRADED → CANCEL_ONLY → HALT
```
  - DEGRADED: feed stale, mapping stale, shadow lag
  - CANCEL_ONLY: shadow divergence, heartbeat loss, 503 cancel-only, repeated 425
  - HALT: signer mismatch, unknown exposure, repeated failed reconciliation
  - Primary kill path: stop heartbeats → cancel-all → cancel-only mode (self-protecting, no human required)

- [ ] **V2.5** Venue failure handling:
  - HTTP 425 (matching engine restart): queue requests, retry after ~90s
  - HTTP 503 cancel-only: allow cancels, block new orders
  - HTTP 503 disabled: full halt, page human
  - User WS loss: cancel-only until reconciled
  - Market WS loss: degrade feed freshness, widen haircuts

- [ ] **V2.6** Market + User WebSocket adapters with reconnection engine
- [ ] **V2.7** Sports WebSocket adapter (game state, auto-cancel at game start)

**Exit criteria:**
- All 3 state machines tested with every documented Polymarket status
- Heartbeat fail-closed: stopping heartbeat → all orders cancel → system enters CANCEL_EXPECTED
- Venue failure drills pass: 425, 503 cancel-only, 503 disabled, WS loss
- Breaker state machine correctly transitions for all trigger conditions

---

## Phase 3: EPL Reference Price + Mapping Registry (Days 29-42)

**Goal:** Sharp reference prices for EPL, deterministic event mapping, historical backfill.

**Tasks:**
- [ ] **V3.1** The Odds API V4 integration ($59/month, 100K plan)
- [ ] **V3.2** Verify Pinnacle availability for EPL on the 100K plan. If unavailable, switch to next-sharpest available book.
- [ ] **V3.3** Polling schedule driven by `source.last_update` timestamp, NOT fixed intervals:
  - T>6h: league-level discovery every 15min
  - 6h>T>60m: event-level every 120s
  - 60m>T>15m: event-level every 30s
  - T<=15m: no new entries (API-only stack). Manage cancels/replacements only.
- [ ] **V3.4** Mapping registry with state machine:
```
DISCOVERED → CANDIDATE → { AUTO_LOCKED | MANUAL_REVIEW | REJECTED } → ACTIVE → BROKEN → SETTLED
```
  - AUTO_LOCKED only if ALL: exact team match, sport+league match, unique candidate, commence_time delta ≤5min, approved market-type mapping
  - Otherwise: MANUAL_REVIEW or REJECTED
  - NO TRADING outside AUTO_LOCKED or MANUAL_LOCKED
  - Use Polymarket sports metadata + Odds API event fields
  - Canonical team dictionary for EPL (expand to other leagues later)

- [ ] **V3.5** Power normalization: bisection for alpha in [0.1, 2.0], nightly Brier minimization on settled EPL matches
- [ ] **V3.6** 3-way to 2-way mapping: `Yes(Home) = p_H`, `No(Home) = p_D + p_A` (draw always in No)
- [ ] **V3.7** Staleness driven by `source.last_update`, not poll frequency:
  - Haircuts: 30s=0.15/0.35pt, 2m=0.50/1.20pt, 5m=1.00/2.50pt (by T)
  - No-entry if haircut + queue haircut > 1.25pt edge floor
- [ ] **V3.8** Odds-shock filter: if reference price moves >150bps in 5 minutes, block new entries (replaces unimplementable "no unresolved lineup/injury shock")
- [ ] **V3.9** Historical backfill: 8-12 weeks of matched (bookmaker odds, Polymarket prices, match outcomes) for EPL
- [ ] **V3.10** Fallback: Pinnacle missing → next-sharpest book. All missing → widen edge +1pt, reduce size 50%. Stale beyond threshold → disable league.

**Exit criteria:**
- Live odds refreshing for EPL with <2min source age
- Mapping registry: zero false-positive AUTO_LOCK in manually audited sample of 50+ events
- Power normalization calibrated: Brier < market Brier on holdout EPL data
- Historical backfill complete (8+ weeks)

---

## Phase 4: Shadow Trading with Full Telemetry (Days 43-56)

**Goal:** Live-code shadow with execution telemetry. NOT "paper trading" -- this runs real code against real data.

**Tasks:**
- [ ] **V4.1** FLB signal generator: entry only when `edge_ex_reward_bps >= 75` AND `edge_total_bps >= 150` AND `source_age <= 120s` AND no odds-shock
- [ ] **V4.2** v1 sizing ladder (NOT a model):
  - 150-199 total bps: $5
  - 200-299 total bps: $10
  - 300+ total bps: $20
  - Then cap by: free balance, per-market cap, cluster cap, signer hard caps
- [ ] **V4.3** Shadow order placement: full pipeline (signal → intent → risk ticket → signed blob → mock submit) with counterfactual fill tracking
- [ ] **V4.4** Expanded telemetry schema per order:
  - `insert_status`, `trade_status`, `post_only`, `fee_rate_bps`, `fees_enabled`
  - `order_scoring`, `rewards_max_spread`, `rewards_min_size`, `reward_total_daily_rate`
  - `reference_last_update_ts`, `mapping_id`, `mapping_confidence`
  - `edge_ex_reward_bps`, `edge_total_bps`
  - `venue_book_hash`, `heartbeat_epoch`, `maker_or_taker_actual`
  - Fill telemetry: depth_ahead interval, competition_density, mid_move_post_fill
- [ ] **V4.5** PnL attribution separation: track as SEPARATE lines:
  - `alpha_ex_reward` — pure directional edge after fees and haircuts
  - `maker_rebates_realized` — from taker-fee-funded rebate pool
  - `liquidity_rewards_realized` — from per-market reward configs
  - REFUSE to underwrite the strategy on blended economics
- [ ] **V4.6** Daily reconciliation: internal vs venue positions
- [ ] **V4.7** Dashboard: Grafana for positions, PnL by attribution line, fill rate, staleness, feed health, mapping status
- [ ] **V4.8** Telegram alerts + kill switch

**Exit criteria (gates that replace the v1 plan's weak metrics):**
- `edge_ex_reward` positive over shadow period (alpha without reward subsidy)
- Zero accidental taker inserts (all orders `post_only=true`)
- Zero false-positive mappings
- Fill rate measured by segment with empirical lower bounds
- Invariant breach count = 0 (no risk limit violations, no stale-ref trades, no broken-mapping trades)
- Decision replay bit-for-bit reproducible from raw logs

---

## Phase 5: Safety Hardening & Drills (Days 57-70)

**Goal:** Independent risk verification and failure drills BEFORE first live capital.

**Tasks:**
- [ ] **V5.1** Shadow risk calculator (minimal, exposure-only):
  - Separate process, reads same fill/order stream
  - Computes market exposure, cluster exposure, pending-as-if-filled
  - Divergence > 10bps NAV or > $25 → CANCEL_ONLY + page
- [ ] **V5.2** Heartbeat fail-closed drill:
  - Deliberately stop heartbeat
  - Verify all resting orders cancel within venue liveness window
  - Verify internal state converges (no orphaned exposure)
- [ ] **V5.3** Venue failure drills:
  - 425 restart: queue and retry
  - 503 cancel-only: allow cancels, block new orders
  - 503 disabled: full halt
  - User WS loss: cancel-only until reconciled
  - Delayed/unmatched inserts: handle gracefully
- [ ] **V5.4** Start-time shift handling: if game start changes, update GTD expirations and no-trade windows
- [ ] **V5.5** Rollback drill: deploy bad version → rollback → verify no orphaned orders or lost state
- [ ] **V5.6** Minimal stress test (3 shocks minimum):
  - Feed goes stale for 30s → system stops new entries, allows cancels
  - Spread blows out 4x → system widens haircuts or pauses
  - Venue restart (425 for 90s) → system queues and recovers
- [ ] **V5.7** Settlement replay: validate directional edge over historical EPL data (8-12 weeks). Split this EXPLICITLY from execution calibration (fill/toxicity learned only from shadow telemetry, not replay).

**Exit criteria (MUST-PROVE-BEFORE-LIVE checklist):**
- [ ] Order-boundary parity: zero unexplained rejects on staging
- [ ] Nonce/idempotency: disconnect/retry test = zero duplicates
- [ ] Heartbeat fail-closed: confirmed working
- [ ] Venue failure drills: all pass with safe degradation
- [ ] Mapping accuracy: zero false-positives in audited sample
- [ ] Start-time shift: GTD expirations update correctly
- [ ] Directional edge ex-reward: positive in settlement replay
- [ ] Fill floor: empirical lower bound by segment above net-EV floor
- [ ] Accidental taker rate: ZERO
- [ ] Reward attribution: can report alpha, rebates, rewards separately per day per market
- [ ] Shadow risk divergence: primary and shadow stay within threshold
- [ ] Rollback drill: completed without orphans

---

## Phase 6: Tiny Live (Days 71-98, ~Weeks 11-14)

**Goal:** First live capital ($500-$1,000) on EPL only. Go/no-go based on Phase 5 checklist, not hope.

**Tasks:**
- [ ] **V6.1** Live deployment to eu-west-1
- [ ] **V6.2** Pilot risk limits: 2% NAV/market, 6% NAV/cluster, -3% soft daily, -5% hard daily, -12% total drawdown
- [ ] **V6.3** Sizing: v1 ladder ($5/$10/$20 by edge bucket), capped by balance/market/cluster/signer caps
- [ ] **V6.4** All safety systems active: shadow verifier, heartbeat manager, breaker state machine, venue failure handlers
- [ ] **V6.5** Monitor: `edge_ex_reward` daily, fill rate by segment, accidental taker count (must stay ZERO), mapping error count, invariant breach count

**Exit criteria (NOT win rate or raw PnL):**
- `edge_ex_reward` positive over 30+ trading days
- Fill rate above empirical floor from Phase 4
- Zero accidental taker inserts
- Zero invariant breaches
- Zero false-positive mappings
- Manual interventions <3/week
- Shadow risk divergence: zero real divergences (false-positive rate calibrated)

---

## Phase 7: Stabilize & Expand (Weeks 15-24)

**Goal:** 60 days stable live on EPL, then consider second league and capital scaling.

**Tasks:**
- [ ] **V7.1** Run EPL for 60 continuous days with zero safety breaches
- [ ] **V7.2** Capital scaling decision: $10k only if 60d Sortino ≥1.75, DD ≤6%, ≥500 fills, gap ≤15%, no Sev-1 incidents 45d
- [ ] **V7.3** Second league activation (Serie A): full shadow validation (2 weeks, 8 matchdays, 150 opportunities, edge >1.5pt, 90% CI >1.25pt)
- [ ] **V7.4** Reward pool monitoring: query `/rewards/markets/current` hourly, alert on >25% drops
- [ ] **V7.5** Key rotation drill (Gnosis Safe 10-step procedure)
- [ ] **V7.6** De-scale triggers automated: 20d Sortino<0, DD>4%, venue-trust fire, shadow divergence, slippage>1.5x 3d → cut 50%

**Exit criteria:**
- 60 days stable live with zero safety breaches
- Capital scaled to $10k+ (or explicit decision not to)
- Second league in shadow or active
- Key rotation drill completed

---

## Phase 8: Multi-Strategy & Research Lab (Weeks 25-40)

**Goal:** Only after 60 days stable live: add strategies, build autoresearch lab.

**Tasks:**
- [ ] **V8.1** Latency/oracle arb sleeve (ring-fenced, separate wallet, separate accounting)
- [ ] **V8.2** Weather/econ structured-data sleeve (NOAA/NWS/FRED)
- [ ] **V8.3** Settlement replay engine (full, not just directional)
- [ ] **V8.4** Adversarial fill simulator (queue-position optimism, ghost liquidity, selective toxicity)
- [ ] **V8.5** Autoresearch lab: MutationBrief → variant generation → replay → shadow → tiny live promotion
- [ ] **V8.6** Knowledge accumulation DB (experiments, run_metrics, findings, artifacts)
- [ ] **V8.7** Full 3-account AWS deployment (trade-prod, research-prod, shared-control)
- [ ] **V8.8** Capital scaling to $50-150k (only if Phase 7 scaling criteria met AND 90d Sortino ≥2.0)

---

## Architecture (Preserved from v1)

The target architecture remains the 3-account AWS topology with deterministic trading core and one-way research lab. But the implementation sequence is now:

1. **Prove venue contract** (Phase 0) -- Can we even post orders?
2. **Build the execution boundary** (Phase 1-2) -- Signer, OMS, safety
3. **Add the signal** (Phase 3-4) -- Reference prices, FLB, shadow telemetry
4. **Prove safety** (Phase 5) -- Drills, verification, must-prove checklist
5. **Deploy tiny capital** (Phase 6) -- $500-$1K, strict constraints
6. **Earn the right to scale** (Phase 7) -- 60 days stable before anything expands
7. **Only then: multi-strategy and research** (Phase 8) -- Autoresearch, additional sleeves

The 3-account AWS topology, SQS proposal queue, Firecracker sandboxing, and full autoresearch lab are Phase 8 deliverables, not Phase 0. For Phases 0-7, a single VPS in eu-west-1 with careful process isolation is sufficient.

## What Was Cut from v1 (Deferred, Not Deleted)

| Item | Deferred To | Reason |
|------|-------------|--------|
| RTDS adapter | Phase 8 | Irrelevant to EPL FLB |
| Latency/oracle arb sleeve | Phase 8 | Requires proven execution stack first |
| In-memory hot wallet (0.5% NAV) | Phase 8 | Too risky before execution is proven |
| Second+ leagues for live | Phase 7 | One league until 60 days stable |
| Multi-strategy interaction logic | Phase 8 | Only matters with 2+ live sleeves |
| Firecracker/ECS research sandboxing | Phase 8 | Simple process isolation for Phases 0-7 |
| SQS proposal queue governance | Phase 8 | No research plane until Phase 8 |
| LLM guardrails on hot path | Phase 8 | No LLM in hot path for v1 |
| Shin cross-check | Phase 8 | Power normalization sufficient for v1 |
| Full 10-shock stress lab | Phase 8 | 3-shock minimum for v1 |
| Aurora/ECS/Fargate complexity | Phase 8 | SQLite/Postgres on single VPS for v1 |
| 3-account AWS Organizations | Phase 8 | Single account with strict IAM for v1 |
| 12-agent CIO with weighted logit pooling | Phase 8 | Identity transform for v1 (1 signal source) |

## Success Metrics

| Metric | Phase 4 (Shadow) | Phase 6 (Tiny Live) | Phase 7 (Stable) |
|--------|------------------|---------------------|-------------------|
| edge_ex_reward (daily) | positive | positive | positive 30/30 days |
| Accidental taker count | 0 | 0 | 0 |
| Invariant breaches | 0 | 0 | 0 |
| Fill rate (0.55-0.75) | measured | >13% floor | >15% target |
| False-positive mappings | 0 | 0 | 0 |
| Shadow risk divergence | <10bps | <10bps | <10bps |
| Manual interventions/week | n/a | <3 | <1 |
| Sortino (60d) | n/a | >1.0 | >1.75 |

## Timeline Summary

| Phase | Days | Weeks | Goal |
|-------|------|-------|------|
| 0: Venue Contract | 1-5 | 1 | Prove orders work on staging |
| 1: Schemas & Signer | 6-14 | 2 | v1-safe blob, risk ticket, nonce service |
| 2: OMS + Safety | 15-28 | 3-4 | 3-layer OMS, heartbeat, breaker |
| 3: Reference Prices | 29-42 | 5-6 | EPL odds, mapping registry, backfill |
| 4: Shadow Trading | 43-56 | 7-8 | Full telemetry, PnL attribution |
| 5: Safety Drills | 57-70 | 9-10 | Must-prove-before-live checklist |
| 6: Tiny Live | 71-98 | 11-14 | $500-$1K real capital |
| 7: Stabilize | 99-168 | 15-24 | 60 days stable, scaling criteria |
| 8: Expand | 169-280 | 25-40 | Multi-strategy, autoresearch lab |

**Realistic for solo builder:** Tiny live at ~Week 11. Stable at ~Week 24. Full system at ~Week 40.
