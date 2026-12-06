---
title: "feat: Auto-Agentic Polymarket Trading System"
type: feat
status: active
date: 2026-04-13
deepened: 2026-04-14
origin: |
  - Auto-Agentic Polymarket Trading System.md (GPT-5.4 Pro first pass)
  - Auto-Agentic Polymarket Trading System Second Pass.md (GPT-5.4 Pro second pass)
  - Auto-Agentic Polymarket Trading System 3rd Pass.md (GPT-5.4 Pro third pass)
  - outputs/2026-04-13-critique-response-to-gpt54.md (Round 2 critique)
  - outputs/2026-04-13-critique-round3-to-gpt54.md (Round 3 critique)
  - outputs/2026-04-13-round3-assessment-of-3rd-pass.md (Final assessment)
---

# Auto-Agentic Polymarket Trading System

## Enhancement Summary

**Deepened on:** 2026-04-14
**Research agents used:** 7 (polymarket-api, cbor-eip712-crypto, websocket-resilience, sports-odds-reference, aws-security-multiacccount, autoresearch-patterns, typescript-trading-architecture)

### Key Improvements
1. **Concrete dependency tree specified** -- cborg for CBOR, ethers.js v6 for EIP-712, @noble/ed25519 for risk tickets, @noble/hashes for keccak256. All audited, TypeScript-native.
2. **WebSocket reconnection architecture fully patterned** -- `ws` library for primary feeds, exponential backoff with 10% jitter capped at 32s, multi-protocol heartbeat manager (RTDS: 5s PING, sports: server-ping/client-pong), gap detection via sequence tracking, REST snapshot recovery.
3. **AWS infrastructure codified in Terraform** -- complete VPC layouts, SCP policies (JSON), KMS key policies bound to VPC endpoints, SQS FIFO with Lambda-based rate limiting, Firecracker/ECS Fargate task definitions for research sandboxing.
4. **Fill rate optimization formalized** -- EV_attempt function, hazard model for queue-position estimation from aggregated books, concrete targets (20%+ in 0.55-0.75, 12%+ in 0.75-0.85), segment-aware optimization policy.
5. **Autoresearch cost model grounded** -- 96 replay runs/variant at $2.50-$10/variant depending on type, $728/month total compute + LLM. Spot instances at $0.02/hr for replay workers.
6. **Power normalization algorithm specified** -- bisection method in [0.1, 2.0] for alpha fitting, nightly Brier minimization, Shin cross-check offline.
7. **Incident response time-budgeted** -- alert→ack 2min, ack→disable 1min, disable→cancel-all 3min, cold sweep 15min, with Gnosis Safe 10-step key rotation.

### New Considerations Discovered
- CBOR canonical encoding requires explicit RFC 7049 §3.9 key ordering -- two implementations with different orderings produce different keccak256 hashes, silently breaking risk ticket binding
- `token_id` as decimal string in CBOR is awkward; prefer CBOR bignum tags or document canonical string format
- Polymarket's `clob-client` (TypeScript) and `py-clob-client` (Python) handle nonce management and fee fetching automatically; building on top of these saves weeks
- AWS KMS Ed25519 signing returns DER-encoded signatures requiring conversion to raw 64-byte format
- Spot instances for replay workers yield ~70% savings ($0.15 vs $0.50/hr for c6i.xlarge) but need interruption handling
- The Odds API credit math: ~50-60K credits/month for 4 leagues at the described polling schedule fits the 100K plan
- Polymarket API rate limit: 3,000 order requests per 10-minute window is the primary throughput constraint
- For order state reconciliation during disconnect, batch REST queries (positions + open orders endpoints) rather than per-order queries to stay within rate limits

## Overview

Build a deterministic trading core with a tightly sandboxed, one-way research lab for automated prediction market trading on Polymarket. The system follows an eval-first, maker-first architecture with two physically separated planes: a deterministic trading plane that owns data, risk, sizing, and execution; and a slower agentic research plane that proposes changes but never touches capital directly.

This plan synthesizes 3 rounds of iterative design review between Claude Code (reviewer) and GPT-5.4 Pro (designer), producing a 36-40 week implementation timeline for a solo builder.

**Key design decisions (from 3 rounds):**
- Two-plane separation enforced via 3 AWS accounts with no VPC peering (see origin: 2nd Pass C1)
- Split latency SLOs: 50ms standard, 20ms maker, in-memory for tiny latency sleeve (see origin: 2nd Pass C3)
- Canonical CBOR order blob with Ed25519 risk ticket binding (see origin: 3rd Pass Q2)
- Autoresearch via MutationBrief-driven variant generation at 45-55 variants/week (see origin: 3rd Pass Q6-Q10)
- Independent shadow risk calculator + signer hard caps for defense-in-depth (see origin: 3rd Pass Q11)
- The Odds API V4 as primary reference price source at $59/month (see origin: 3rd Pass Q1)
- FLB (favorite-longshot bias) on European football as first production strategy (see origin: 1st Pass §3.3)

## Problem Statement / Motivation

Polymarket processes $2B+ weekly volume with structural mispricings (favorites underpriced by 10-15% in historical data). Institutional firms (Jump Trading, DRW, SIG) have entered but structural edges persist in sports favorites, weather/econ data, and reward-subsidized market making. A solo builder with $10-25K initial capital can compete by:

1. Exploiting the favorite-longshot bias with sharp bookmaker reference prices
2. Collecting maker rebates (zero maker fees + $12M annual reward pool)
3. Running an autoresearch lab to discover and compound strategy improvements
4. Adding latency/oracle arbitrage as an opportunistic ring-fenced sleeve

**Why now:** Maker fees are zero, sports taker fees exist (creating a maker advantage), and the $5M+ monthly sports reward pool subsidizes quoting. The FLB edge (13.8% ROI on EPL per KB's RN1 analysis) persists because of Polymarket's independent 2-way pricing structure.

## Proposed Solution

### Architecture

```
┌─────────────────────────────────────┐
│ AWS Account: research-prod          │
│ VPC-R (no peering to trade-prod)    │
│   sandbox-swarm (Firecracker VMs)   │
│   replay workers                    │
│   autoresearch lab                  │
│ Can access: shared-control (read +  │
│   write proposals only)             │
└─────────────────────────────────────┘
          │ write-only proposals
          ▼
┌─────────────────────────────────────┐
│ AWS Account: shared-control         │
│   Proposal FIFO queue (bounded)     │
│   Sanitized data lake replica       │
│   Immutable audit bucket (WORM)     │
│   Artifact bucket                   │
└─────────────────────────────────────┘
          │ pull proposals
          ▼
┌─────────────────────────────────────┐
│ AWS Account: trade-prod (eu-west-1) │
│ VPC-T                               │
│   Subnet A: feed handlers + state   │
│   Subnet B: OMS + CIO + risk GW    │
│   Subnet C: signer enclave         │
│   Shadow risk (separate host)       │
│ SG: OMS→Risk :8443, Risk→Signer    │
│   :9443, Signer→KMS VPCE :443      │
└─────────────────────────────────────┘
          │
          ▼
    Polymarket CLOB (eu-west-2)
```

### Data Flow

```
External Feeds (Polymarket WS, The Odds API, Binance, NOAA)
    │
    ▼
Ingestion + Normalization → Hot State (Redis + LMDB) + Raw Lake (Parquet)
    │
    ▼
Strategy Engine (12 agents emit SignalCards as JSON)
    │
    ▼
CIO / Allocator (weighted logit pooling → IntentCards)
    │
    ▼
Risk Gateway (validates, issues Ed25519-signed RiskTicketV1)
    │
    ▼
Signer (validates blob hash + ticket, applies hard caps, signs EIP-712)
    │
    ▼
OMS (submits to Polymarket CLOB, tracks state machine)
    │
    ▼
Eval + Observability (nightly scorecards, weekly promotion board)
    │
    ▼
Autoresearch Lab (MutationBrief → variant generation → replay → shadow → promote)
```

### Implementation Phases

The 36-40 week timeline is organized into 10 phases. Each phase has concrete exit criteria.

---

#### Phase 0: Foundation (Weeks 1-4)

**Goal:** Canonical schemas, signer contract, CI/CD skeleton, local paper OMS.

**Tasks:**
- [ ] **P0.1** Choose technology stack (TypeScript recommended — Polymarket SDK is JS-native)
- [ ] **P0.2** Set up dev environment (Node.js 24, package manager, WSL or native, SQLite for dev)
- [ ] **P0.3** Define `CanonicalOrderBlobV1` CBOR schema with RFC 7049 §3.9 deterministic encoding
- [ ] **P0.4** Define `RiskTicketV1` Ed25519-signed schema
- [ ] **P0.5** Implement signer service skeleton with 7-point validation checklist
- [ ] **P0.6** Implement signer hard caps: 0.25% NAV/order, 1% NAV/15min, 2%/hr, 4%/day, 7% total open
- [ ] **P0.7** Define `SignalCard` and `IntentCard` JSON schemas (from 2nd Pass H1)
- [ ] **P0.8** Set up CI/CD pipeline (GitHub Actions: lint, type-check, unit test)
- [ ] **P0.9** Set up secrets management (.env with icacls on Windows, AWS Secrets Manager for prod)
- [ ] **P0.10** Provision Polygon wallet (Gnosis Safe, signature type 2) and fund with test MATIC
- [ ] **P0.11** Set up Polymarket CLOB API keys (dev/staging)
- [ ] **P0.12** OMS order lifecycle state machine: NEW→VALIDATED→SIGNED→SUBMITTED→{LIVE|DELAYED|MATCHED|REJECTED|UNKNOWN}, with SIGNED→SUBMITTED timeout (250ms fast, 2s standard → SUBMIT_UNKNOWN)

**Exit criteria:**
- Signer can sign a canonical blob against a risk ticket in local tests
- OMS state machine passes all transition tests including SUBMIT_UNKNOWN recovery
- CI pipeline runs on push
- Polymarket API key works for read-only operations

**Files:**
- `src/schemas/order-blob.ts` — CanonicalOrderBlobV1 CBOR definition
- `src/schemas/risk-ticket.ts` — RiskTicketV1
- `src/schemas/signal-card.ts` — SignalCard JSON schema
- `src/schemas/intent-card.ts` — IntentCard JSON schema
- `src/signer/index.ts` — Signer service with 7-point validation + hard caps
- `src/oms/state-machine.ts` — Order lifecycle state machine
- `src/oms/reconciler.ts` — Reconciliation against venue state
- `.github/workflows/ci.yml` — CI pipeline

**Research Insights (Phase 0):**

**Dependencies (pinned):**
```json
{
  "dependencies": {
    "cborg": "^5.0.0",
    "ethers": "^6.13.0",
    "@noble/ed25519": "^2.4.0",
    "@noble/hashes": "^2.2.0",
    "@polymarket/clob-client": "latest",
    "ws": "^8.16.0",
    "ioredis": "^5.3.0",
    "dotenv": "^16.4.0"
  },
  "devDependencies": {
    "typescript": "^5.4.0",
    "@types/node": "^20.0.0",
    "@types/ws": "^8.5.0"
  }
}
```

**CBOR Encoding -- Critical Detail:**
Use `cborg` with RFC 7049 §3.9 length-first deterministic encoding. Keys MUST be in lexicographic order. Two implementations with different key orderings produce different keccak256 hashes, silently breaking risk ticket binding. Add a unit test that verifies canonical encoding matches a known golden hash.

**EIP-712 Signing Pattern:**
```typescript
import { ethers } from 'ethers';
const domain = {
  name: 'Polymarket CLOB', version: '1',
  chainId: 137, verifyingContract: '0x...'
};
const types = {
  Order: [
    { name: 'maker', type: 'address' },
    { name: 'signer', type: 'address' },
    { name: 'taker', type: 'address' },
    { name: 'tokenId', type: 'uint256' },
    { name: 'makerAmount', type: 'uint256' },
    { name: 'takerAmount', type: 'uint256' },
    { name: 'side', type: 'uint8' },
    { name: 'expiration', type: 'uint64' },
    { name: 'nonce', type: 'uint256' },
    { name: 'feeRateBps', type: 'uint16' },
    { name: 'salt', type: 'uint256' },
    { name: 'signatureType', type: 'uint8' },
  ],
};
```

**Ed25519 for Risk Tickets:**
Use `@noble/ed25519` (5KB, audited by Cure53, 1.8K ops/sec -- sufficient for risk ticket signing). For production AWS KMS integration, note that KMS returns DER-encoded signatures requiring conversion to raw 64-byte Ed25519 format.

**tsconfig.json:**
```json
{
  "compilerOptions": {
    "target": "ES2022", "module": "ESNext",
    "moduleResolution": "node", "strict": true,
    "strictNullChecks": true, "noUnusedLocals": true,
    "noImplicitReturns": true, "esModuleInterop": true,
    "resolveJsonModule": true, "sourceMap": true
  }
}
```

**Polymarket API Rate Limit:** 3,000 order requests per 10-minute window. Design OMS to respect this as the primary throughput constraint.

---

#### Phase 1: Market Data Ingestion (Weeks 5-8)

**Goal:** Polymarket WebSocket ingestion with reconnect/repair, state store, heartbeat management.

**Tasks:**
- [ ] **P1.1** Market WebSocket adapter (books + trade events, subscribe on connect, repair from REST on gap)
- [ ] **P1.2** User WebSocket adapter (order/fill/trade status, ping/pong heartbeat)
- [ ] **P1.3** Sports WebSocket adapter (live game state, auto-cancel at game start)
- [ ] **P1.4** RTDS adapter (crypto/equity reference streams, 5s PING keepalive)
- [ ] **P1.5** Reconnection engine: fast reconnect → resubscribe → REST snapshot → replay queued deltas if sequence continuity → else rebuild book → reconcile orders → cancel-only if ambiguous
- [ ] **P1.6** HTTP 425 handling for weekly matching engine restart (~90 seconds)
- [ ] **P1.7** Hot state store (Redis for feature snapshots + LMDB for local book mirrors)
- [ ] **P1.8** Raw data lake writer (Parquet via object storage, 30-90 days hot retention)
- [ ] **P1.9** State accumulation during disconnect: local state machine per order, re-hydrate from single REST snapshot (positions + open orders), stay within rate limits

**Exit criteria:**
- 7-day feed uptime >99%
- No primary data gap >5 seconds
- Reconnection tested: disconnect simulation recovers within 10 seconds
- HTTP 425 restart window handled (retry after 90s)

**Files:**
- `src/feeds/polymarket-market-ws.ts`
- `src/feeds/polymarket-user-ws.ts`
- `src/feeds/polymarket-sports-ws.ts`
- `src/feeds/polymarket-rtds.ts`
- `src/feeds/reconnection-engine.ts`
- `src/state/hot-state.ts` — Redis + LMDB state store
- `src/state/raw-lake.ts` — Parquet writer

**Research Insights (Phase 1):**

**WebSocket Library:** Use `ws` (Node.js native, <1ms overhead). Not socket.io-client (5-10ms overhead, unnecessary for trading feeds). `ws` provides native backpressure handling critical for burst market data.

**Reconnection Pattern (concrete):**
```typescript
// Exponential backoff: min(1000 * 2^attempt, 32000) + 10% jitter
function getBackoffDelay(attempt: number): number {
  const base = Math.min(1000 * Math.pow(2, attempt), 32000);
  return base + Math.random() * base * 0.1;
}
// After 5 failed WS attempts, fall back to REST polling at 5s intervals
```

**Multi-Protocol Heartbeat:**
- RTDS: client sends PING every 5s, expects PONG
- Sports: server sends PING, client auto-responds PONG (ws library handles this)
- Market/User: JSON heartbeat payload every 30s
- Missing 3 consecutive heartbeats → reconnect

**State Recovery After Disconnect:**
- Polymarket gives aggregated books, not exact queue rank
- For gap detection: track sequence numbers per channel
- On gap: fetch REST snapshot (positions + open orders in one batch), rebuild book, apply queued deltas only if sequence continuity holds
- Rate-limit aware: batch reconciliation (5 orders at a time, 5s interval) to stay within 3,000 req/10min

**Event Loop Protection:**
```typescript
// Use setImmediate() to defer message processing to next event loop tick
ws.on('message', (data) => {
  setImmediate(() => processMessage(data));
});
// For CPU-intensive work (book reconstruction), use Worker Threads
```

**Connection Health Monitoring:**
Track per-channel: P50/P95/P99 latency, gap frequency, reconnection count, heartbeat freshness. Alert if P99 > 5000ms or >5 gaps in session.

---

#### Phase 2: Reference Price Pipeline (Weeks 9-12)

**Goal:** Sharp bookmaker reference prices, event mapping, historical backfill, odds conversion.

**Tasks:**
- [ ] **P2.1** Verify Pinnacle availability on The Odds API 100K plan for EPL, Serie A, La Liga, Ligue 1 (DAY ONE TASK — if unavailable, pivot to Betfair or alternative sharp book)
- [ ] **P2.2** The Odds API V4 integration ($59/month, 100K plan)
- [ ] **P2.3** Polling schedule by time-to-kickoff: T>6h every 15min, 6h>T>60m every 120s, 60m>T>15m every 30s, T<=15m no new entries (API-only)
- [ ] **P2.4** Event-ID mapping: 5-step join (Polymarket condition_id/slug/game_start vs odds eventId/home/away/commence_time, canonical team dictionary, 10min time delta tolerance)
- [ ] **P2.5** Canonical team dictionary for EPL, Serie A, La Liga, Ligue 1 (with transliteration handling)
- [ ] **P2.6** Mapping regression alerting: flag when >5% of target events fail the join
- [ ] **P2.7** Odds conversion: power normalization (fit α nightly by Brier on settled matches), 3-way to 2-way mapping (Yes(Home)=p_H, No(Home)=p_D+p_A)
- [ ] **P2.8** Shin probabilities as offline cross-check (if power norm and Shin diverge for a league, league stays in shadow)
- [ ] **P2.9** Staleness haircuts: 30s=0.15/0.35pt, 2min=0.50/1.20pt, 5min=1.00/2.50pt (by time-to-kickoff)
- [ ] **P2.10** Fallback: Pinnacle missing→Betfair within same response; both missing→widen edge +1pt, reduce size 50%; stale beyond threshold→disable league
- [ ] **P2.11** Historical data backfill: 8-12 weeks of matched (bookmaker odds, Polymarket prices, match outcomes) triples for replay validation
- [ ] **P2.12** Optional: Betfair Exchange API activation (£499 one-time) for last-60m-to-kickoff sharp reference

**Exit criteria:**
- Live odds refreshing for all 4 target leagues
- Event mapping success rate >95% on 2 weeks of historical data
- Odds conversion produces calibrated probabilities (Brier < market Brier on holdout)
- Historical backfill complete for 8+ weeks

**Files:**
- `src/reference/odds-api-client.ts` — The Odds API V4 wrapper
- `src/reference/event-mapper.ts` — 5-step Polymarket↔bookmaker join
- `src/reference/team-dictionary.ts` — Canonical team names
- `src/reference/odds-converter.ts` — Power normalization + 3-way→2-way
- `src/reference/staleness-policy.ts` — Haircut calculator
- `data/historical/` — Backfill data directory

**Research Insights (Phase 2):**

**The Odds API V4 Integration:**
- REST API, JSON response. Endpoint: `GET /v4/sports/{sport}/odds?regions=eu&markets=h2h&bookmakers=pinnacle`
- Credit consumption: 1 credit per market-region (live), 10x for historical
- At described polling schedule: ~50-60K credits/month fits 100K plan ($59/mo)
- Historical snapshots available from 2020, 5-minute intervals from Sep 2022

**Power Normalization Algorithm:**
```typescript
// Solve: q_H^α + q_D^α + q_A^α = 1 via bisection
function fitAlpha(qH: number, qD: number, qA: number): number {
  let lo = 0.1, hi = 2.0;
  for (let i = 0; i < 100; i++) {
    const mid = (lo + hi) / 2;
    const sum = Math.pow(qH, mid) + Math.pow(qD, mid) + Math.pow(qA, mid);
    if (sum > 1) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}
// Nightly: fit alpha per league by minimizing Brier on last 14 days of settled matches
// Cross-check: if power norm and Shin diverge >2% for a league, keep in shadow
```

**Event-ID Mapping Edge Cases:**
- Team name transliteration: "Internazionale" vs "Inter Milan" vs "Inter"
- Postponements: start_time shifts require re-mapping
- Same team in multiple competitions: use (league + team + time) composite key
- Recommended: build canonical team dictionary FIRST (100+ entries for 4 leagues), validate against 2 weeks of historical data before going live. Flag >5% join failure rate as mapping regression.

**3-Way to 2-Way Rule (critical):**
Never collapse to 2-way unless Polymarket contract explicitly excludes draws:
```
Yes(Home) = p_H
No(Home) = p_D + p_A  ← draw ALWAYS in No for standard match result markets
```

---

#### Phase 3: Paper Trading (Weeks 13-16)

**Goal:** Paper trading on one league (EPL), fill telemetry, dashboards, daily reconciliation.

**Tasks:**
- [ ] **P3.1** FLB signal generator: deterministic, entry only when bookmaker_implied - polymarket_price >= threshold (start at 0.04, tune via replay)
- [ ] **P3.2** Entry filters: price 0.50-0.85, spread <=0.05, side liquidity >= $5K, time to start > 15 minutes, no unresolved lineup/injury shock
- [ ] **P3.3** Simple risk limits: 2% NAV/market, 6% NAV/cluster, -3% soft daily stop, -5% hard daily kill, -12% total drawdown kill
- [ ] **P3.4** Paper ledger: simulated fills with counterfactual book tracking
- [ ] **P3.5** Fill telemetry per order: 20+ field schema (order_id, market_id, league, price, shares, placed_at, fill_at, time_to_event, mid_at_place, spread_at_place, depth_ahead interval estimate, competition_density, outcome, mid_move_post_fill)
- [ ] **P3.6** Fill rate segmentation: by time-to-event bucket, price bucket, spread bucket, competition density, reward eligibility
- [ ] **P3.7** Nightly reconciliation: internal vs venue position delta
- [ ] **P3.8** Dashboard: Grafana for positions, PnL, fill rate, staleness, feed health
- [ ] **P3.9** Manual kill switch endpoint (HTTP + Telegram bot)
- [ ] **P3.10** Telegram alerts on: stale feed, position mismatch, drawdown breach, fill rate collapse

**Exit criteria:**
- 200+ paper orders placed
- 50+ settled events tracked
- Win rate >60%
- Maker ratio >85%
- Fill rate measured and segmented
- Zero risk limit breaches
- Dashboard operational

**Files:**
- `src/strategies/flb/signal-generator.ts` — FLB signal with entry filters
- `src/strategies/flb/entry-filters.ts` — Price/spread/liquidity/time gates
- `src/risk/limits.ts` — Per-market, cluster, daily, drawdown limits
- `src/paper/ledger.ts` — Paper trading ledger
- `src/telemetry/fill-tracker.ts` — Per-order fill telemetry
- `src/telemetry/fill-segments.ts` — Fill rate segmentation
- `src/monitoring/dashboard-config.json` — Grafana dashboard
- `src/monitoring/telegram-bot.ts` — Kill switch + alerts

---

#### Phase 4: Replay & Stress Testing (Weeks 17-20)

**Goal:** Replay engine, adversarial fill simulator, stress lab bootstrap.

**Tasks:**
- [ ] **P4.1** Settlement replay engine: takes historical (bookmaker odds, Polymarket prices, outcomes) triples and computes what PnL would have been with actual thresholds and realistic fill assumptions
- [ ] **P4.2** Adversarial fill simulator with 4 attack vectors: queue-position optimism, ghost liquidity, selective toxicity, sports delay distortion
- [ ] **P4.3** Stress Lab with 10 synthetic shocks: depth collapse, spread widening, stale feeds, latency spikes, fee changes, venue restart, sports timing change, resolution shift, correlation spike, operator toxicity
- [ ] **P4.4** Stress calibration: 95th percentile = "severe", 99th = "extreme", venue-documented events inserted exactly
- [ ] **P4.5** Pass/fail: no hard-risk breach, single-shock loss ≤0.75% NAV pilot, recovery within 5 minutes
- [ ] **P4.6** Walk-forward validation: 30d train/7d validate/7d test rolling weekly for fast sleeves
- [ ] **P4.7** Replay infrastructure: 8-12 parallel workers (CPU-bound, 2-4 vCPU, 4-8GB RAM each)

**Exit criteria:**
- Replay reproduces paper-trading results within ±5%
- All 10 stress shocks pass pilot criteria
- Adversarial fill simulator quantifies replay-to-live gap per vector
- Walk-forward validation shows FLB edge persists across all windows

**Files:**
- `src/replay/settlement-replay.ts` — Historical PnL calculator
- `src/replay/adversarial-fills.ts` — 4 attack vector simulator
- `src/replay/stress-lab.ts` — 10 synthetic shocks
- `src/replay/walk-forward.ts` — Rolling validation
- `infra/replay-workers/` — Worker deployment config

**Research Insights (Phase 4):**

**Replay Infrastructure Cost:**
- Each replay run: ~20-30min on 2-4 vCPU worker
- 96 paired runs per variant × 50 variants/week = 4,800 runs/week
- AWS Spot c6i.xlarge: ~$0.15/hr (70% savings vs on-demand $0.50/hr)
- At $0.01 per 30-min run: $48/week replay compute ($192/month)
- Total per variant: parameter mutant $2.50, logic patch $6, from-scratch $10

**Adversarial Fill Simulator -- KB Validation:**
The KB's Paradigm hackathon data confirms the need for adversarial fills: retail arrives in bursts, arbitrageurs sweep before retail. The 5% floor at extreme prices is a documented exploit from Ryan Li's winning strategy. Simulate informed/retail ordering patterns, not just uniform random fills.

**Walk-Forward Anti-Overfitting (from KB):**
Ryan Li's key lesson: single-seed optimization yielded +$44 locally but varied +$34 to +$70 across seeds. Shifted to 4-seed minimum, ultimately 16-seed validation. The design's 4 fill seeds × 2 latency seeds is the minimum; consider 4 seeds for final promotion candidates.

**Deterministic Evaluation is the Bottleneck:**
Liu's key insight from KB: "Building a deterministic evaluator is harder engineering than the agent itself. Once eval works, scaling agents is infrastructure." Budget 4 weeks for this phase, not 2.

---

#### Phase 5: Shadow-Live FLB (Weeks 21-24)

**Goal:** Shadow-live FLB on one league with real market data, measuring realized vs paper gap.

**Tasks:**
- [ ] **P5.1** Shadow-live mode: exact live code routed to paper ledger beside real market evolution
- [ ] **P5.2** Measure paper/live gap: missed fills, queue-position error, stale data, post-signal decay
- [ ] **P5.3** League activation validation: 2 weeks shadow, 8 matchdays, 150 raw opportunities, edge >1.5pt point estimate, 90% lower CI >1.25pt
- [ ] **P5.4** Fill rate optimization loop: EV_attempt = P_fill × EV_filled - ToxicityCost - ReplaceCost - CarryCost
- [ ] **P5.5** Targets: 20%+ fill in 0.55-0.75 band, 12%+ in 0.75-0.85, toxic ratio <65%
- [ ] **P5.6** Settlement-aware CVaR: RCVaR99 over resolution buckets (24h, weekend, 7d)
- [ ] **P5.7** Anti-gaming checks: top 5 markets explain <60% gains, single day <35%, live slippage <1.5x replay

**Exit criteria:**
- Shadow/live slippage gap <25%
- League activation criteria met for EPL
- Fill rate meets minimum targets (13-15% absolute floor)
- No safety breaches

---

#### Phase 6: Tiny Live (Weeks 25-28)

**Goal:** Deploy with $500-1,000 and $1-5 order sizes on EPL.

**Tasks:**
- [ ] **P6.1** Live deployment to eu-west-1 with production signer (Gnosis Safe, signature type 2)
- [ ] **P6.2** Pilot risk limits: 2% NAV/market, 6% NAV/cluster, -3% soft daily, -5% hard daily, -12% total drawdown
- [ ] **P6.3** Real order submission through OMS → Risk Gateway → Signer → CLOB
- [ ] **P6.4** Reconciliation: user channel primary, REST fallback, onchain settlement check
- [ ] **P6.5** Venue-trust monitoring: fast-path 2-hour rolling window (85% toxic + 25pp above baseline → immediate stop)
- [ ] **P6.6** Category baselines: sports pregame 55% toxic, 1.2x queue degradation, 400ms cancel RTT p95
- [ ] **P6.7** Net EV tracking per order attempt (target: >$0.50 at 4pt edge / 15% fill)

**Exit criteria:**
- Live net PnL positive over 20 trading days
- Max drawdown <8%
- Manual interventions <3/week
- Maker ratio >80%
- Shadow/live slippage gap <25%

---

#### Phase 7: Multi-Strategy + Second League (Weeks 29-32)

**Goal:** Expand to second league, add reward monitoring, begin capital scaling.

**Tasks:**
- [ ] **P7.1** Second league activation (Serie A or La Liga) via shadow validation (Phase 5 process)
- [ ] **P7.2** Reward pool monitoring: query `/rewards/markets/current` hourly, diff against 7-day EMA
- [ ] **P7.3** Reward adjustment rules: down >25% for 24h → cut 25% capital; down >50% → cut 50% + require standalone profitability
- [ ] **P7.4** Latency/oracle arb sleeve: ring-fenced, separate wallet (0.5% NAV in-memory hot wallet), separate accounting, 4 kill conditions
- [ ] **P7.5** Capital scaling state machine: $10k→$50k requires 60d Sortino≥1.75, DD≤6%, ≥500 fills, gap≤15%, RCVaR99≤1.25% NAV, no Sev-1 45d
- [ ] **P7.6** De-scale triggers: 20d Sortino<0, DD>4%, venue-trust fires, shadow divergence, slippage>1.5x 3d → cut 50%
- [ ] **P7.7** Strategy interaction handling: FLB↔maker market-level lock (directional request → maker pulls opposite-side → post → resume after cool-down)

**Exit criteria:**
- Two leagues active with positive alpha
- Reward monitoring operational
- Capital scaling criteria defined and automated
- Latency sleeve running ring-fenced

**Research Insights (Phase 6):**

**Gnosis Safe (Signature Type 2) Setup:**
Use `signatureType: 2` from day one. This lets the funded proxy address stay constant while owner keys rotate. The `maker` field = Safe address, `signer` field = current authorized key. Polymarket explicitly supports this pattern.

**Fee Dynamics:**
- Maker fees: 0% across all categories
- Sports taker: ~$0.75 on $50 trade value (1.5% effective)
- Formula: `fee = baseRate × min(price, 1-price) × size`
- The `min(price, 1-price)` caps effective rate at ~1.56% at p=0.50, approaching 0 at extremes
- MUST fetch `feeRateBps` dynamically before every order signing

**CTF (Conditional Token Framework) Mechanics:**
- P(YES) + P(NO) = $1.00 enforced at smart contract level
- Minting: $1 USDC → 1 YES + 1 NO token pair
- Merging: 1 YES + 1 NO → $1 USDC released
- NegRisk markets: NO share in one outcome converts to YES across other outcomes (capital-efficient)

---

#### Phase 8: Security Hardening & Operational Maturity (Weeks 33-36)

**Goal:** Shadow risk verifier, incident drills, key rotation, failover testing.

**Tasks:**
- [ ] **P8.1** Shadow risk calculator: separate host/account, subscribes to user channel + books + balances, recomputes market/cluster/pending exposure independently
- [ ] **P8.2** Divergence triggers: >10bps NAV or $100 → cancel-only + page
- [ ] **P8.3** Incident response playbook: alert→ack 2min, ack→disable 1min, disable→cancel-all 3min, on-chain cancel 10min, cold sweep 15min
- [ ] **P8.4** KMS key rotation drill (Gnosis Safe 10-step procedure): generate → add owner → derive L2 creds → cancel-only → drain → canary → switch → resume → remove old → destroy
- [ ] **P8.5** Failover test: kill primary, verify standby CIO takes over from last committed offset using dual-log (ProcessedSignalLog + DecisionLog)
- [ ] **P8.6** Proposal queue admission controls: per-agent 6/min burst 12, global 60/min burst 120, daily 5,000, schema validation, dedupe, depth policy (>10x 30d median → freeze + page)
- [ ] **P8.7** LLM guardrail deployment: stages 1-4 on hot path for fast sleeves, full 5-stage for news/social, stage 5 async audit for structured-data sleeves

**Exit criteria:**
- Shadow risk verifier running for 14+ days with no divergence false positives
- Key rotation drill completed successfully
- Failover test: standby takes over within 60 seconds
- Incident playbook tested via tabletop exercise

**Research Insights (Phase 8):**

**Terraform SCP Policy (research→trade denial):**
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "DenyAssumeRoleInTradeProd",
      "Effect": "Deny",
      "Action": ["sts:AssumeRole", "sts:AssumeRoleWithWebIdentity"],
      "Resource": "arn:aws:iam::TRADE_PROD_ACCOUNT:role/*"
    },
    {
      "Sid": "DenyVPCPeering",
      "Effect": "Deny",
      "Action": ["ec2:CreateVpcPeeringConnection", "ec2:AcceptVpcPeeringConnection"],
      "Resource": "*"
    },
    {
      "Sid": "DenyTransitGateway",
      "Effect": "Deny",
      "Action": ["ec2:CreateTransitGateway*", "ec2:AttachTransitGateway*"],
      "Resource": "*"
    }
  ]
}
```

**KMS Key Policy -- VPC Endpoint Binding:**
Signer role can only call `kms:Sign` via the KMS VPC endpoint in the signer subnet. Key policy condition: `"aws:SourceVpce": "vpce-xxx"`. This prevents any process outside the signer enclave subnet from using the signing key, even if they obtain the IAM role credentials.

**AWS KMS Signing Latency:** 8-18ms per remote sign operation. This fits within the 50ms p50 SLO for standard sleeves. For the 20ms maker SLO, use a local enclave-backed signer (1-3ms).

**SQS FIFO Rate Limiting (via Lambda validator):**
- DynamoDB table tracks per-agent request counts with TTL
- Lambda invoked on SQS message receipt, checks rate limits before forwarding
- Dedupe key: `sha256(strategy_id|parent_commit|mutation_type|normalized_patch)`
- Queue depth alarm: CloudWatch metric >5000 messages → page on-call

**Cost Optimization:**
- Spot instances for replay workers: c6i.xlarge at $0.15/hr (~70% savings)
- Aurora Serverless v2 for risk ledger: scales to 0.5 ACU off-hours
- S3 Intelligent-Tiering for data lake: auto-archive after 90 days
- Phase 5-6 total: $859-1,459/month including compute + data + LLM

---

#### Phase 9: Autoresearch Lab (Weeks 37-40)

**Goal:** Offline autoresearch lab operational, tiny live challengers only.

**Tasks:**
- [ ] **P9.1** Nightly scorecard generator: emits MutationBrief JSON per strategy (failure_mode, metrics_delta, dead_end_refs, allowed_mutation_scope)
- [ ] **P9.2** Variant generation pipeline: 60% parameter mutations (YAML config engine), 25% logic patches (LLM + brief + dead ends), 15% from-scratch (spec + benchmark only)
- [ ] **P9.3** Knowledge accumulation DB: 4 tables (experiments, run_metrics, findings, artifacts)
- [ ] **P9.4** Eval pipeline per variant: branch → 96 paired replay runs → stats gate (P>0.80) → stress lab (4/10 shocks) → shadow (7-28d) → tiny live (14-28d)
- [ ] **P9.5** Hybrid promotion decision tree: coverage_ok AND predictive_ok AND outcome_strong → PROMOTE; predictive_strong AND outcome_medium → TINY_LIVE_ONLY; else EXTEND_SHADOW or REJECT
- [ ] **P9.6** Dead-end registry: findings table with fingerprint + context_tags, queryable by strategy + metric
- [ ] **P9.7** Throughput target: 45-55 variants/week at $500/month LLM budget, ~2-3 replay improvements/week, ~1 genuine live improvement every 4-8 weeks
- [ ] **P9.8** Cash-adjusted excess log growth: `excess_log_growth = log(NAV_t/NAV_0) - r_cash × idle_capital_fraction × T`

**Exit criteria:**
- Autoresearch lab generates and evaluates 50+ variants per week
- Knowledge DB accumulating findings (dead ends + improvements)
- At least 1 promoted variant survives shadow without hurting benchmark
- Nightly scorecards publishing correctly

**Research Insights (Phase 9):**

**Knowledge DB Schema (PostgreSQL):**
```sql
CREATE TABLE experiments (
  experiment_id UUID PRIMARY KEY,
  strategy_id VARCHAR(64),
  parent_commit VARCHAR(40),
  mutation_type VARCHAR(32), -- param|logic_patch|from_scratch
  hypothesis TEXT,
  variant_commit VARCHAR(40),
  verdict VARCHAR(32),
  created_at TIMESTAMP
);

CREATE TABLE run_metrics (
  experiment_id UUID REFERENCES experiments,
  dataset_slice VARCHAR(64),
  metric_name VARCHAR(64),
  metric_value FLOAT,
  seed INTEGER,
  stress_profile VARCHAR(64)
);

CREATE TABLE findings (
  finding_id UUID PRIMARY KEY,
  strategy_id VARCHAR(64),
  fingerprint VARCHAR(64), -- dedup hash
  context_tags JSONB,
  before_metric FLOAT,
  after_metric FLOAT,
  explanation TEXT,
  confidence FLOAT,
  dead_end_bool BOOLEAN
);

CREATE TABLE artifacts (
  experiment_id UUID REFERENCES experiments,
  replay_report_uri VARCHAR(512),
  shadow_report_uri VARCHAR(512),
  diff_uri VARCHAR(512),
  trace_uri VARCHAR(512)
);
```

**KB-Validated Operational Patterns:**
- ATLAS: 54 prompt modifications attempted, 16 survived (30%), 37 reverted. Darwinian weights (0.3-2.5) with top quartile ×1.05/day, bottom ×0.95/day.
- Ryan Li: 1,039 variants, 5% hit rate, 17 genuine improvements, 3 compounding breakthroughs. Largest gain from fresh-start agent ignoring incumbent code.
- Mimir: 2,400+ agent loops, 60 parallel eval tasks per generation. First 3 hours of hackathon spent building eval pipeline (the real bottleneck).
- All five ATLAS cohorts independently discovered: cap conviction, use VIX as regime filter, hard position limits, never override risk management. Nobody programmed caution.

**From-Scratch Variant Generation:**
The KB's strongest finding: the single largest breakthrough (+$25→+$44) came from a fresh agent that received ONLY the challenge rules, benchmark suite, and dead-end summary -- NOT the incumbent code. For the 15% from-scratch budget, the agent must NOT see current strategy implementation.

**Cost Model Validation:**
- 28 param mutants/week × $2.50 = $70
- 12 logic patches/week × $6 = $72
- 4 from-scratch/week × $10 = $40
- Total: $182/week ($728/month) for compute + LLM
- At 5% hit rate: ~1 genuine live improvement every 4-8 weeks
- 20 weeks to match 1,000-variant hackathon scale

---

## Alternative Approaches Considered

1. **Full agent-first design** — Start with LangGraph orchestration and 25 agents. Rejected: the 3rd pass correctly concludes "deterministic trading core with a tightly sandboxed, one-way research lab" is the buildable version. Agent complexity comes after the core works.

2. **Multi-venue from day one** — Polymarket + Kalshi simultaneously. Rejected: cross-venue arb requires $100-250K capital, contract-equivalence engine, duplicated collateral. Deferred to $150K+ capital stage.

3. **Python-first** — Faster prototyping. Rejected: Polymarket's official client libraries split JS/Python, and the CLOB API is most naturally consumed from TypeScript. Python remains viable for the replay/research plane.

4. **Latency arb as first strategy** — Higher peak returns. Rejected: 12s→2.7s compression trend means the edge is compressing. FLB has structural persistence tied to Polymarket's pricing mechanism.

## System-Wide Impact

### Interaction Graph

- FLB signal triggers → CIO weighted logit pooling → IntentCard → Risk Gateway validation → Signer EIP-712 → OMS submission → Polymarket CLOB
- Fill notification (user WS) → OMS state update → fill telemetry → nightly scorecard → autoresearch MutationBrief
- Autoresearch variant → replay workers → stats gate → promotion board → live CIO config update
- FLB directional trade can self-adverse-select the maker sleeve's resting orders → market-level lock required

### Error & Failure Propagation

- WebSocket disconnect → reconnection engine → REST snapshot → cancel-only if ambiguous
- Signer timeout (250ms/2s) → SUBMIT_UNKNOWN → query venue → resolve before retry
- Risk Gateway compromise → shadow calculator detects divergence → cancel-only + page
- Reference price stale → staleness haircut → if haircut consumes edge floor → no-trade

### State Lifecycle Risks

- CIO crash mid-cycle → dual log (ProcessedSignalLog + DecisionLog), stale intents re-decided under new cycle_id
- Order in SIGNED→SUBMITTED → timeout → SUBMIT_UNKNOWN → may exist on venue → query before any retry to prevent double-submission
- Proposal queue flood → bounded queue (5000 hard), rate limits, dedupe, freeze from-scratch agents

### API Surface Parity

- All agent signals via SignalCard JSON → single schema
- All risk approvals via RiskTicketV1 → single Ed25519-signed schema
- All orders via CanonicalOrderBlobV1 → single CBOR schema → EIP-712 venue-facing

## Acceptance Criteria

### Functional Requirements

- [ ] Live PnL positive over 60+ days on at least one strategy
- [ ] Maker ratio >80% across all live trades
- [ ] Fill rate ≥13% absolute floor in target price bands
- [ ] Autoresearch lab producing 45+ variants/week
- [ ] Shadow risk calculator running with <10bps NAV divergence tolerance
- [ ] All 10 stress shocks passing pilot criteria
- [ ] Capital scaling from $10K to $50K achieved via automated criteria

### Non-Functional Requirements

- [ ] Feed uptime >99% over 30 days
- [ ] Cancel capability <60 seconds same-region
- [ ] Signer hard caps enforced and immutable at runtime
- [ ] Key rotation completable without fund loss
- [ ] Incident response: alert to cancel-all <6 minutes

### Quality Gates

- [ ] CI pipeline passes on every push (lint, type-check, unit tests)
- [ ] Integration tests against mock CLOB cover all OMS state transitions
- [ ] Replay engine reproduces paper-trading results within ±5%
- [ ] All security controls verified via tabletop exercise

## Success Metrics

| Metric | Phase 3 (Paper) | Phase 6 (Live) | Phase 9 (Mature) |
|--------|-----------------|----------------|-------------------|
| Win rate | >60% | >58% | >55% |
| Fill rate (0.55-0.75) | measured | >15% | >20% |
| Net Sortino (60d) | n/a | >1.0 | >1.75 |
| Max drawdown | <10% | <8% | <6% |
| Maker ratio | >85% | >80% | >80% |
| Autoresearch variants/week | n/a | n/a | 45-55 |
| Feed uptime | >99% | >99.5% | >99.9% |

## Dependencies & Prerequisites

### External Dependencies

| Dependency | Purpose | Cost | Risk |
|-----------|---------|------|------|
| Polymarket CLOB API | Trading venue | Free (API keys) | Rate limits, rule changes |
| The Odds API V4 | Reference prices | $59/month | Pinnacle availability, latency |
| AWS (3 accounts) | Infrastructure | $300-1,200/month Phase 1-2, $1,500-5,000 Phase 3+ | Cost scaling |
| Polygon RPC | Blockchain settlement | Free tier or $20-50/month | Block times, gas spikes |
| LLM API (Claude/GPT) | Autoresearch | $500/month budget | API changes, cost changes |

### Pre-Week-1 Checklist

- [ ] Verify Pinnacle on The Odds API 100K plan for 4 target leagues
- [ ] Choose TypeScript as primary language (commit day 1)
- [ ] Set up WSL or native Node.js 24 environment
- [ ] Provision Polygon wallet (Gnosis Safe) and fund with MATIC
- [ ] Apply for Polymarket CLOB API keys
- [ ] Set up AWS accounts (trade-prod, research-prod, shared-control)

## Risk Analysis & Mitigation

| Risk | Probability | Impact | Mitigation |
|------|------------|--------|------------|
| FLB edge compresses to <1.25pt | Medium | High | Shadow-live measures real edge before capital; automatic shutdown below floor |
| Pinnacle unavailable on The Odds API | Low | High | Verify day 1; fallback to Betfair or alternative sharp book |
| Polymarket changes fee structure | Low | High | Fee-rate fetch is dynamic; eval benchmark suite runs on any fee change |
| WebSocket reliability issues | Medium | Medium | 4-channel redundancy, reconnection engine, cancel-only mode |
| Solo builder timeline slippage | High | Medium | 20% buffer (40→48 weeks); MVP at 20 weeks for paper trading |
| LLM API cost inflation | Low | Low | Budget ceiling with graceful degradation to fewer variants |
| Key compromise | Very Low | Critical | Gnosis Safe + KMS + rotation drills + signer hard caps |

## Resource Requirements

### Infrastructure (Monthly)

| Phase | Compute | Data | LLM | Total |
|-------|---------|------|-----|-------|
| 0-2 (dev) | $50-100 | $59 | $0 | $109-159 |
| 3-4 (paper) | $300-600 | $59 | $100 | $459-759 |
| 5-6 (tiny live) | $600-1,200 | $59 | $200 | $859-1,459 |
| 7-9 (multi-strategy) | $1,500-3,000 | $159 | $500 | $2,159-3,659 |

### Capital Requirements

| Phase | Deployed | Purpose |
|-------|----------|---------|
| 0-4 | $0 | Paper trading only |
| 5-6 | $500-1,000 | Tiny live, $1-5 order sizes |
| 7 | $10,000-25,000 | Serious single-strategy |
| 8-9 | $50,000-150,000 | Multi-strategy (only if scaling criteria met) |

## Future Considerations

- **Weather/econ strategies** (Phase 7+): NOAA/NWS/FRED APIs, structured-data edges less crowded than sports
- **Cross-venue arbitrage** (Phase 9+, $100K+): Polymarket vs Kalshi, requires contract-equivalence engine
- **Correlated-market portfolios**: Negative-risk mechanics for synthetic structures, medium-term sleeve
- **Full bilateral market making**: Requires Rust engine, $50-150K inventory — only after mastering directional maker
- **Copy-trading overlay**: Signal input with lag-decay model, not blind execution — feature on top of existing architecture

## Documentation Plan

- `ARCHITECTURE.md` — System overview, data flow, component interactions
- `RUNBOOK.md` — Top 5 operational failures with step-by-step resolution
- `DEPLOYMENT.md` — CI/CD pipeline, deployment procedure, rollback
- `SECURITY.md` — Threat model, key rotation, incident response
- `STRATEGIES.md` — Per-sleeve documentation (entry criteria, kill conditions, interaction constraints)

## Infrastructure Directory Structure

```
infrastructure/
├── 00-organizations/
│   └── main.tf          # AWS Organizations, OUs, SCPs, accounts
├── trade-prod/
│   ├── vpc.tf           # VPC-T, 3 subnets, security groups
│   ├── kms.tf           # KMS key, VPC endpoint binding
│   ├── iam.tf           # Signer role, risk gateway role
│   ├── ecs.tf           # ECS cluster for signer enclave
│   ├── database.tf      # Aurora Serverless v2 for risk ledger
│   ├── secrets.tf       # Secrets Manager for API keys
│   └── monitoring.tf    # CloudWatch alarms, dashboards
├── research-prod/
│   ├── vpc.tf           # VPC-R (no peering to trade-prod)
│   ├── ecs.tf           # Firecracker/Fargate for sandbox-swarm
│   ├── spot.tf          # Spot instances for replay workers
│   └── iam.tf           # Write-only SQS policy
└── shared-control/
    ├── sqs.tf           # Proposal FIFO queue + DLQ
    ├── s3.tf            # Audit bucket (WORM), data lake, artifacts
    ├── lambda.tf        # Proposal validator + rate limiter
    └── iam.tf           # Cross-account roles
```

## Sources & References

### Origin Documents

- **First pass:** [Auto-Agentic Polymarket Trading System.md](../../Auto-Agentic%20Polymarket%20Trading%20System.md) — 8-section design covering architecture, eval, strategies, data, agentic infra, skills, launch plan, critical topics
- **Second pass:** [Auto-Agentic Polymarket Trading System Second Pass.md](../../Auto-Agentic%20Polymarket%20Trading%20System%20Second%20Pass.md) — Addressed 4 critical + 6 high issues, answered 25 drill-down questions
- **Third pass:** [Auto-Agentic Polymarket Trading System 3rd Pass.md](../../Auto-Agentic%20Polymarket%20Trading%20System%203rd%20Pass.md) — Canonical order blob, autoresearch system, risk verification, reference pipeline, revised timeline
- **Round 2 critique:** [outputs/2026-04-13-critique-response-to-gpt54.md](../../outputs/2026-04-13-critique-response-to-gpt54.md)
- **Round 3 critique:** [outputs/2026-04-13-critique-round3-to-gpt54.md](../../outputs/2026-04-13-critique-round3-to-gpt54.md)
- **Final assessment:** [outputs/2026-04-13-round3-assessment-of-3rd-pass.md](../../outputs/2026-04-13-round3-assessment-of-3rd-pass.md)

### KB Wiki Articles

- [wiki/autoresearch-and-ai-agents.md](../../wiki/autoresearch-and-ai-agents.md) — ATLAS, Paradigm hackathon, Mimir, autoresearch methodology
- [wiki/polymarket-trading-strategies.md](../../wiki/polymarket-trading-strategies.md) — RN1 case study ($5.1M FLB), two viable maker paths, fill rate bottleneck
- [wiki/latency-arbitrage-bots.md](../../wiki/latency-arbitrage-bots.md) — 0x8dxd ($313→$2.38M), 4 bot types, edge compression
- [wiki/competitive-landscape-market-evolution.md](../../wiki/competitive-landscape-market-evolution.md) — Jump/DRW/SIG entry, profitability decay
- [wiki/arbitrage-detection-mathematical-foundations.md](../../wiki/arbitrage-detection-mathematical-foundations.md) — $39.7M extracted, Frank-Wolfe algorithm
- [wiki/data-infrastructure-production-systems.md](../../wiki/data-infrastructure-production-systems.md) — WebSocket feeds, production architecture

### External References

- [Polymarket Documentation](https://docs.polymarket.com/) — CLOB API, fees, order lifecycle, matching engine
- [The Odds API V4](https://the-odds-api.com/) — Sports odds aggregation, historical data
- [Polymarket Liquidity Rewards](https://docs.polymarket.com/market-makers/liquidity-rewards) — Quadratic spread scoring, reward pools
- [Polygon Private Mempool](https://polygon.technology/blog/polygon-launches-private-mempool-mev-protection-is-now-a-one-line-integration) — MEV protection
