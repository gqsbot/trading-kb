---
title: Polymarket Quant Trading System — Engineering Deep Dive
source: manual
date: 2026-05-04
type: report
origin: generated
author: project advisor (post-coord handoff)
audience: technical review (engineers, infra, sec)
covers: 2026-04-12 → 2026-05-04 (~3 weeks of build)
---

# Polymarket Quant Trading System — Engineering Deep Dive

## 1. System architecture

### 1.1 High-level data flow

```mermaid
sequenceDiagram
    participant Odds as The Odds API
    participant Reg as Mapping Registry
    participant SG as SignalGenerator (V4.1)
    participant Sz as Sizer (V4.2)
    participant Sg as Signer (Phase 1)
    participant OMS as Order Manager (Phase 2)
    participant Pl as Placer (V4.3)
    participant Tel as TelemetryStore (V4.4)
    participant V as Polymarket v2 CLOB
    participant Ch as Polygon Chain

    loop Every poll cycle (V3.3 cadence)
        Odds->>Reg: fetch EPL odds
        Reg->>Reg: AUTO_LOCK predicate
        Reg->>SG: trade-allowed mappings
    end

    SG->>SG: apply 4-clause AND entry
    SG->>Sz: Signal { fair_prob, edge_ex_reward_bps, ... }
    Sz->>Sz: 8-step cap cascade
    Sz->>Sg: SizedOrder { notional, cap_reason }
    Sg->>Sg: validate hard caps + reserve
    Sg->>OMS: signed VenueOrder

    alt Phase 4 (shadow)
        OMS->>Pl: place
        Pl->>V: GET orderbook (real)
        V-->>Pl: book snapshot
        Pl->>Pl: simulateFill (counterfactual)
        Pl->>Tel: append DecisionRecord
    else Phase 6 (live, future)
        OMS->>V: postOrder (real)
        V->>Ch: settle
        Ch-->>OMS: events via WS (V4.11)
        OMS->>Tel: append DecisionRecord
    end

    Tel->>Tel: post-fill enrichment (+5s/+30s)
```

### 1.2 The 3-layer order schema

A non-obvious design choice that pays compound interest across phases. Updated to reflect V4.10 v2 reshape:

```typescript
// Layer 1: signed v2 EIP-712 fields (11 fields after V4.10) + wire-only fields
type VenueOrder = {
  // EIP-712 signed (11 fields):
  salt: bigint;
  maker: Address;        // V4.10: deposit wallet under POLY_1271, NOT EOA
  signer: Address;       // EOA (validated via EIP-1271 isValidSignature)
  tokenId: string;       // uint256 too large for Number
  makerAmount: string;
  takerAmount: string;
  side: "BUY" | "SELL";
  signatureType: 0 | 1 | 2 | 3;  // V4.10 added 3 = POLY_1271
  timestamp: bigint;     // V4.10: NEW, replaces v1 nonce
  metadata: string;      // V4.10: NEW, bytes32 (default BYTES32_ZERO)
  builder: string;       // V4.10: NEW, bytes32 (default BYTES32_ZERO)

  // Wire-only (NOT in EIP-712 hash, but venue requires for GTD):
  expiration: string;    // still on the wire

  // Removed in v2 (V4.10):
  // taker, nonce, feeRateBps — gone end-to-end
}

// Layer 2: posted with order but NOT signed
type SubmitEnvelope = {
  orderType: "GTD";
  postOnly: true;        // INVARIANT, never false
  owner: string;
  tickSize: number;
}

// Layer 3: internal telemetry only, never crosses the wire
type StrategyContext = {
  signal: Signal;        // FLB inputs at decision time
  sizedOrder: SizedOrder;// cap cascade trace
  decisionId: string;
  decided_at_ms: number;
}
```

**Why this matters:** The signer can never accidentally omit a layer-1 field (they'd fail to sign). The OMS can never accidentally include a layer-3 field in a venue call (it's a different type). The audit trail (V4.4) reads layer-3 directly. **Three concerns, three types, zero crosstalk.**

### 1.3 The breaker state machine (Phase 2)

```
┌────────┐   trigger      ┌──────────┐    repeated triggers     ┌─────────────┐
│ NORMAL ├───────────────►│ DEGRADED ├─────────────────────────►│ CANCEL_ONLY │
└────────┘                └──────────┘                           └──────┬──────┘
                                                                        │
                                                                        ▼
                                                              ┌─────────────────┐
                                                              │     HALT        │
                                                              │ (sticky, manual │
                                                              │  reset only)    │
                                                              └─────────────────┘
```

**Trigger sources (any can promote):**
- HTTP 425 from venue (matching engine restart) — exponential backoff, escalates after N retries
- HTTP 503 cancel-only — direct → CANCEL_ONLY
- HTTP 503 disabled — direct → HALT
- Heartbeat timeout (>15s) → CANCEL_EXPECTED (not breaker-controlled but related)
- Shadow risk verifier drift > 10 bps NAV / >$25 abs → CANCEL_ONLY
- Operator `/kill_switch HALT` (V4.9) → HALT

**Wired to primary kill path (V4.0):** `breaker.onStateChange(state => { if state >= CANCEL_ONLY: heartbeat.stop(); oms.cancelAll() })`. Three-layer try/catch defense around it (Breaker.notify + boot subscriber + emitTransition) so an exception in any layer doesn't strand exposure.

### 1.4 The 3-line PnL contract (V4.5)

Plan-locked: never blend these into a single number.

```typescript
type PnLReport = {
  alpha_ex_reward: AlphaLine;            // pure directional edge net of fees + haircut
  maker_rebates_realized: RewardLine;    // from /rebates/current (post-trade)
  liquidity_rewards_realized: RewardLine;// from /rewards/markets/current
}

type AlphaLine = {
  total_usdc: number;
  by_fixture: ReadonlyMap<string, number>;
  by_cap_reason: ReadonlyMap<CapReason, number>;
  by_cluster: ReadonlyMap<string, number>;
  realized_minus_modeled_bps: number | null;  // null ≠ 0; load-bearing
}
```

**Why null ≠ 0 is load-bearing:** `null` means "we don't yet know what we earned" (V4.7 plumbed real fetchers). `0` means "we earned nothing." Plenty of finance tools silently coerce — V4.5 refuses. Phase 6 promotes/rejects on `alpha_ex_reward.total_usdc` ALONE; rebates and rewards are subsidies, not edge.

---

## 2. Code metrics

| Metric | Value |
|---|---|
| **Production TypeScript files** | 75 |
| **Test files (vitest)** | 66 |
| **Total lines of TypeScript** | ~54,000 |
| **Tests passing on master** | 1,709/1,709 |
| **Coverage (statements / branches / functions / lines)** | 93.24 / 88.26 / 90.85 / 94.54 |
| **Coverage floor enforced in CI** | 91 / 87 / 89 / 93 |
| **CI workflow check count** | 5 (audit, scan, coverage, check (20), check (22)) |
| **Average CI runtime per PR** | ~1m 30s |
| **Branch protection** | Required: PR + 1 approval + linear history + 5 named checks; admin bypass enabled-but-unused |
| **`as any` casts at SDK boundary** | 0 |
| **Dependencies on ethers** | 0 (viem-only) |

---

## 3. Process: how this gets built

### 3.1 Per-slice cadence

```
                                        ┌─ /codex review (cross-model, narrow scope)
                                        │     │
                                        │     ▼
                                        │  Findings (often shape mismatches)
                                        │     │
[Coord drafts handoff prompt]           │     │
       │                                │     ▼
       ▼                                │  Fix commit
[Impl agent: /ce:work]                  │
       │                                │
       ▼                                │
[Multi-agent /ce:review (5 reviewers)]──┘
       │
       ▼
[Convergent + single-reviewer fixes in fix commit]
       │
       ▼
[CI green on 5 gates] ──► [User merges (impl) or coord self-merges (docs)]
       │
       ▼
[Coord SHIPPED paperwork: CLAUDE.md status row + HANDOFF.md retitle + memory updates]
```

### 3.2 Multi-agent review attribution

Looking at the last 4 slices:

| Slice | Claude reviewers caught | Codex caught |
|---|---|---|
| V4.5 PnL | 5 convergent + 2 single-reviewer | (run pre-codex-norm) |
| V4.6 reconciliation | 5 convergent + 6 single-reviewer | (run pre-codex-norm) |
| V4.7 rewards plumbing | 5 convergent + 1 single-reviewer | **2 production-failure ship-blockers** (parser shape mismatch + missing pagination) |
| V4.8 CI hardening | 2 P1 + 8 P2 | **3 narrow-scope ship-blockers** (untracked vitest.config.ts, missing coverage.include, AKIA-self-trigger in verification doc) |
| V4.10 SDK v2 | 5-reviewer convergent caught `client.raw.postOrder` bypass | param-order audit was Codex-prompted |

**Codex narrow-scope role is now load-bearing for shape-heavy slices.** Documented in feedback memory.

### 3.3 Coord/impl role boundary

```
COORD                              IMPL (per slice)
─────────────────────              ────────────────────────────────
- HANDOFF.md prompt drafting   ──► - /ce:work execution
- CLAUDE.md status updates         - /ce:review (5 Claude reviewers)
- PHASE-HISTORY.md archive         - /codex review
- Memory file maintenance          - Fix-commit findings
- PR review (description level)    - PR open with full review fingerprint
- Coord-only PRs: --admin merge ─► - Impl-side PRs: user merges
- Memory: process learnings        - Memory: project-runtime knowledge
```

**The boundary is policed by 6 feedback memories** that load every coord session. Each compounding lesson is recorded once and applied automatically thereafter.

### 3.4 Parallel slice infrastructure

When ≥2 impl agents run concurrently (current state: V4.10 in shadow + V4.11 in dev), each gets its own git worktree:

```
~/projects/polymarket_quant/             master      coord home
~/projects/polymarket_quant-v4.10/       v4.10       impl home (shadow-running)
~/projects/polymarket_quant-v4.11/       v4.11       impl home (dev)
```

Sharing a worktree = the V4.5/V4.10 mishap pattern: untracked files travel with the tree (not the branch), branch switches affect what files other sessions see, coord commits land on whatever's checked out. Worktrees eliminate all three failure modes.

---

## 4. Critical engineering decisions worth understanding

### 4.1 Why hard-cut to v2 (not hybrid v1+v2)

V4.10 planning research found v2 SDK auto-versions internally (`GET /version` + `_retryOnVersionUpdate` retries on `order_version_mismatch`). Maintaining a parallel v1 path in our code = ~50 LOC overhead for a vanishingly unlikely venue-rollback. **Hard-cut chosen; auto-versioning is sufficient defense-in-depth.**

**What this missed (V4.10 post-mortem in two parts):**

1. **Collateral swap (discovered 2026-05-04).** The 2026-04-28 venue migration swapped USDC.e → pUSD on-chain. Our wallet provisioning approved the wrong token. Diagnostic in `docs/V410-VENUE-ACCOUNTING-INVESTIGATION.md` (HIGH confidence). Fix: rewrite `scripts/approve-v2-allowances-viem.ts` → `scripts/provision-v2-wallet-viem.ts` (7-step on-chain sequence).

2. **Maker-identity gate (discovered 2026-05-05).** Even with collateral correct, v2 venue rejects `maker = EOA` orders. Required pattern: deposit wallet (Polymarket-issued, deployed via gasless relayer) as `maker`, EOA as `signer`, EIP-1271 signature validation. New signature type `POLY_1271 = 3`. **Our pinned SDK 1.0.2 lacks the deposit-wallet API; 1.0.3 added it.** Diagnostic in `docs/V410-MAKER-IDENTITY-INVESTIGATION.md`.

**Future v2-class migrations should explicitly audit venue deployment/migration docs end-to-end, not just SDK source.** The pattern: planning research correctly identifies the protocol bump but misses adjacent operational requirements (collateral swap, deposit-wallet flow).

### 4.2 Why counterfactual fills against real book snapshots

Phase 4 = shadow trading. We could have built a synthetic order book and simulated fills against that — much simpler. We didn't, because:

1. **Phase 5 settlement-replay needs determinism vs reality.** The fill simulator must match what Phase 6 will see when it actually posts.
2. **Real books expose real adverse selection.** Synthetic books don't move; real books do, and the FLB strategy's edge depends on getting maker fills before the book moves against us.
3. **`alpha_ex_reward` numbers must be promote-on-able.** If shadow alpha says +X bps and Phase 6 alpha says –Y bps, the shadow was a lie. Real-book counterfactual = same number.

### 4.3 Why `postOnly = true` is a structural invariant

Plan-locked rule #1 in CLAUDE.md `v1 Constraints`: "`postOnly = true` always (accidental taker = bug)."

The FLB strategy depends on **maker rebates + price improvement**. Taking liquidity (paying the spread + the taker fee) destroys the edge. A single accidental taker order can flip a strategy from profitable to unprofitable.

This is also why the V4.10 `postOrder` arg-swap was a P0 catch:
```
v1: postOrder(order, orderType, deferExec, postOnly)
v2: postOrder(order, orderType, postOnly,  deferExec)
```
Both args are `boolean`. TypeScript compiles a v1-call against v2-signature with no error. **Without explicit mitigation, every order would have shipped with `postOnly=false`.** Codex narrow-scope (reading both SDK sources side-by-side) caught it.

### 4.4 Why three-line PnL is plan-locked

```
Stakeholder asks: "What's the PnL?"
Wrong answer:    "+$340 net."   (blended; meaningless)
Right answer:    {alpha: +$15, rebates: +$280, rewards: +$45}
```

Maker rebates and liquidity rewards are venue-side subsidies. They can be cut at any time (and Polymarket has). If a stakeholder reads "+$340" and bets on Phase 6 going live, they're betting on alpha. If alpha is actually +$15, the strategy is roughly break-even and a 50-bps subsidy cut kills it.

**Plan-lock prevents the well-intentioned coercion.** The aggregator REFUSES to compute a blended number. Phase 6 promotes/rejects on `alpha_ex_reward` alone.

---

## 5. Lessons learned (encoded in feedback memories)

### 5.1 SDK migration param-order swap audit

**Trigger:** any SDK version bump.
**Rule:** explicitly audit every method whose signature differs between versions for adjacent same-type args (`boolean × boolean`, `number × number`, `string × string`) where TypeScript can't catch the swap. Wrap each call site in an options-bag pattern + add a wire-body unit test.
**Precedent:** V4.10 `postOrder`.

### 5.2 Venue migration full-stack audit (NEW — emerging from V4.10's two post-mortems)

**Trigger:** any vendor-side protocol/contract migration.
**Rule:** SDK source diff alone is INSUFFICIENT. Audit must cover (a) on-chain contracts (which addresses changed?), (b) collateral system (which token does the venue read?), (c) maker-identity model (EOA / proxy / Safe / 1271?), (d) authentication patterns (per-route gating?). The V4.10 plan correctly identified the EIP-712 protocol bump but missed three of these four dimensions.
**Precedent:** V4.10 collateral swap (USDC.e → pUSD) + maker-identity gate (EOA → POLY_1271).
*(Memory file pending — recommend creating after Gates 1+2 close.)*

### 5.3 Gitleaks scans history (not just current state)

**Trigger:** committing test fixtures (deliberate test secrets, sample tokens).
**Rule:** add to `.gitleaks.toml` allowlist BEFORE committing the literal anywhere. Gitleaks scans every commit's added content; redaction in a later commit doesn't clear historical findings.
**Precedent:** PR #37 AKIA literal carried into `COORD-TODO-ARCHIVE.md`.

### 5.4 Codex narrow-scope is load-bearing for shape-heavy slices

**Trigger:** any slice that ingests external API/SDK shapes.
**Rule:** Codex review is mandatory (not "nice to have"). Codex reads vendored dependency source; Claude reviewers don't dig into `node_modules` by default. Without codex, V4.7 ships broken parser, V4.8 ships missing coverage, V4.10 ships wrong arg order.

### 5.5 Git worktree per parallel slice

**Trigger:** ≥2 concurrent impl-agent sessions.
**Rule:** each gets its own worktree. Coord stays in main on master.
**Precedent:** V4.5 (coord commit landed on V4.5 dev branch); V4.9+V4.10 (untracked telegram dir visible from V4.10 worktree).

### 5.6 CLAUDE.md size optimization

**Trigger:** CLAUDE.md exceeds 200 lines.
**Rule:** move historical detail to plain-link reference docs. NOT `@path` imports — those load at session start regardless. Plain links load on-demand only.
**Precedent:** PR #37 cut CLAUDE.md from 528 lines to 182 lines.

### 5.7 Coord/impl role boundary (current policy)

- Impl: `/ce:work` + `/ce:review` + `/codex review` + fix commits.
- Coord: doc updates, prompt drafting, memory maintenance, PR review at description level (not line-level).
- Coord-only PRs: self-merge via `--admin`. Impl-side PRs: user merges.

---

## 6. The path to Phase 6 (live capital) — UPDATED 2026-05-05

```mermaid
gantt
    title Phase 6 readiness — realistic timeline (with V4.10 second blocker)
    dateFormat YYYY-MM-DD
    axisFormat %m-%d

    section V4.10 remediation
    Wallet provisioning rewrite    :crit, 2026-05-05, 1d
    SDK 1.0.2 → 1.0.3 + deposit-wallet adoption :crit, 2026-05-06, 2d
    Deploy deposit wallet + builder cred + pUSD transfer :crit, 2026-05-08, 1d
    Smoke 7/7 green = T0           :crit, 2026-05-09, 1d
    1-week shadow run              :crit, 2026-05-09, 7d

    section V4.11 (just kicked off)
    Phase A-F dev (~8 days)        :2026-05-04, 8d
    Multi-agent review + fixes     :2026-05-12, 2d
    2-week shadow run              :2026-05-14, 14d

    section Pre-Phase-6
    ExposureTracker O(N) fix       :2026-05-14, 2d
    V4.9 operator dry-runs         :2026-05-14, 2d
    Phase 5 settlement-replay      :2026-05-20, 5d

    section Phase 6
    Live capital readiness review  :milestone, 2026-05-31, 0d
```

**Critical-path items:**

1. **V4.10 Gate 1: wallet provisioning** — ~2-4h dev + on-chain TXs.
2. **V4.10 Gate 2: deposit-wallet adoption** — ~1-2 dev days (SDK bump 1.0.2→1.0.3, code switch to use deposit wallet as `maker`, EOA as `signer`) + ~1h ops (deploy deposit wallet, acquire builder credential, transfer pUSD).
3. **V4.10 1-week shadow-run clock** — starts after both gates close + smoke 7/7 green.
4. **V4.11 WebSocket drivers** — ~8 dev days + 2-week shadow run. Foundational for Phase 6 (real-time order events; without it, the OMS state machines have no live event feed).
5. **`ExposureTracker.prune()` O(N)** — pre-Phase-6 must-fix. Quick win.
6. **V4.9 operator dry-runs** — verify `/kill_switch HALT` triggers cancelAll, daily PnL renders correctly, allowlist enforced, token redaction works. ~1-2h ops time once Telegram bot provisioned.
7. **Phase 5 settlement-replay** — replay logged Phase 4 decisions and verify byte-equal outputs. Optional but valuable.

**Realistic Phase 6 readiness: 2026-05-31 ± 1 week** (assumes clean shadow runs; venue-side surprises could extend).

---

## 7. Open questions for advisor consultation

These are the calls I'd want a stakeholder to consider:

1. **Should V4.11 fold the smoke-driver hardening into Phase F?** Or is that a follow-up slice? The CF-403 issue revealed gaps in smoke harness error handling.

2. **Phase 5 settlement-replay — must-have or nice-to-have for Phase 6?** It's a strong determinism check, but Phase 6 doesn't strictly require it. Trade-off is ~5 dev days vs. confidence in replay-after-incident.

3. **What's the Phase 6 capital ceiling at start?** The signer caps are 0.25%/order, 7%/total. At what NAV does the ceiling start? Recommend: $1,000 NAV for first week (max $7 open), scale 2× weekly conditional on alpha > 0 + zero breaker trips.

4. **Multi-league expansion timing** — V3.x architecture is EPL-only. La Liga / Serie A / Ligue 1 expansion is currently gated on Odds API tier upgrade (20K → 100K plan). Worth doing pre-Phase-6 for cap utilization, or defer until live capital is proven?

5. **Gnosis Safe revisit** — V4.10 went EOA-only; Safe was deferred (Phase 1.5 issue with EIP-1271 incompatibility). Now that V4.10 is forced into POLY_1271 (deposit wallet, also EIP-1271-based), is the Safe path easier to revisit? Worth investigating in parallel with V4.10 Gate 2.

6. **V4.10 venue migration audit pattern as a memory** — emerging from the two post-mortems. Recommend creating `feedback_polymarket_quant_venue_migration_full_stack_audit.md` after Gates 1+2 close, documenting the four-dimension audit (contracts / collateral / maker-identity / auth) for future v2-class migrations.

---

**The system is in remarkably solid shape.** The engineering discipline (multi-agent review, plan-lock, deterministic core, audit trail, kill path) is the kind that pays off when real money goes on the wire. The two operational gates on V4.10 (wallet rewrite + deposit-wallet adoption) plus V4.11 dev/shadow are the genuine remaining work; everything else is polish.

The single biggest pattern of risk the V4.10 saga has revealed: **venue migrations are bigger than SDK source diffs.** Future cross-version migrations need a full-stack audit, not just code-level SDK comparison.
