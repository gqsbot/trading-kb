---
title: Polymarket Quant Trading System — Executive Overview
source: manual
date: 2026-05-04
type: report
origin: generated
author: project advisor (post-coord handoff)
audience: stakeholder review
covers: 2026-04-12 → 2026-05-04 (~3 weeks of build)
---

# Polymarket Quant Trading System — Executive Overview

## TL;DR

You've built a deterministic, multi-phase autonomous trading system targeting [Polymarket](https://polymarket.com) (a sports-prediction market venue). The system enters trades based on a quantitative thesis (**Favorite-Longshot Bias** in EPL match outcomes), places maker-only limit orders, and runs a self-protecting safety architecture (heartbeat → kill switch → manual override).

**Status:** code-complete on 11 of 12 Phase 4 slices. The system is in **shadow trading** mode (counterfactual fills against real venue book snapshots — no real money at risk yet).

**Three operational gates separate today's state from Phase 6 (live capital):**

1. **V4.10 wallet provisioning rewrite** — code merged, but the v2 venue migration on 2026-04-28 swapped the collateral token (USDC.e → pUSD) and our provisioning script approved the wrong one. ~2-4h dev rewrite.
2. **V4.10 POLY_1271 deposit-wallet adoption** — *discovered 2026-05-05*. Even with collateral correct, v2 venue rejects EOA-as-`maker` and requires a Polymarket-issued **deposit wallet** (signature type 3, not 0). Our pinned SDK `@polymarket/clob-client-v2@1.0.2` lacks this API; **1.0.3 is required**. ~1-2 dev days + ops to deploy deposit wallet via gasless relayer + acquire Polymarket Builder API credential + transfer pUSD into deposit wallet.
3. **V4.11 WebSocket drivers** — just kicked off. ~8 dev days + 2-week shadow run.

**Realistic timeline to live capital:** ~5-7 weeks if both shadow runs go clean and the V4.10 maker-identity rewrite lands smoothly.

---

## What you've built — in one diagram

```mermaid
flowchart TB
    subgraph "Reference Price Layer (Phase 3)"
        OddsAPI[The Odds API V4]
        Mapping[Mapping Registry<br/>EPL team dictionary]
        OddsAPI --> Mapping
    end

    subgraph "Trading Core (Phases 1+2)"
        Signal[FLB Signal Generator<br/>4-clause AND entry]
        Sizer[Sizing Ladder<br/>$5/$10/$20 + 8-step caps]
        Signer[Signer<br/>EIP-712 + hard caps]
        OMS[3-layer OMS<br/>insert/settlement/breaker]
        Reconnect[WS ReconnectionEngine<br/>state machine]
    end

    subgraph "Shadow Trading (Phase 4)"
        Placer[Counterfactual Placer<br/>real book snapshots]
        Telemetry[(DecisionRecord<br/>SQLite + WAL)]
        PnL[3-line PnL Aggregator<br/>alpha / rebates / rewards]
        Reconciler[Daily Reconciliation<br/>internal vs venue]
        Rewards[Live rebates/rewards<br/>fetchers]
    end

    subgraph "Operator Surface (V4.9)"
        Bot[Telegram Bot<br/>/kill_switch HALT]
        Alerts[Breaker alerts<br/>Daily PnL]
    end

    subgraph "Live Venue (Polymarket v2)"
        Venue[CLOB v2<br/>EIP-712 v2 protocol]
        Chain[(Polygon CTF<br/>ConditionalTokens ERC-1155)]
    end

    Mapping --> Signal
    Signal --> Sizer
    Sizer --> Signer
    Signer --> OMS
    OMS --> Placer
    Placer -.shadow.-> Venue
    Placer --> Telemetry
    Telemetry --> PnL
    Telemetry --> Reconciler
    Reconciler -.read-only.-> Chain
    Rewards --> Signal
    OMS --> Bot
    Bot --> OMS

    style Venue fill:#fff3cd
    style Chain fill:#fff3cd
    style Placer fill:#d1ecf1
    style Bot fill:#d4edda
```

**Reading the diagram:**
- **Yellow boxes** = the live external surface (Polymarket + Polygon chain). The system reads from it but in Phase 4 doesn't write money to it.
- **Blue box** = counterfactual placer (the bridge between deterministic core and shadow vs live). Today this fills orders against real book snapshots without sending real money. Flipping a switch (Phase 6) routes the same flow to real `postOrder` calls.
- **Green box** = the operator's panic button: `/kill_switch HALT` triggers the breaker, which cancels all open orders.

---

## Phase status — at a glance

| Phase | Slice | Status | What it built |
|---|---|---|---|
| **Phase 0** | Smoke validation | ✅ SHIPPED | Live-API parity, EIP-712 signing, heartbeat auto-cancel verified |
| **Phase 1** | Signer + caps | ✅ SHIPPED | Hard caps (0.25% NAV/order, 7% total open), nonce allocator, key rotation drill |
| **Phase 2** | OMS + breaker + WS engine | ✅ SHIPPED | 3 state machines, primary kill path, retry policies, shadow risk verifier |
| **Phase 3** | Reference price | ✅ SHIPPED | EPL odds ingestion, AUTO_LOCK matching, staleness/odds-shock filters |
| **Phase 4 V4.0** | Service composition | ✅ SHIPPED | `bootService()`, breaker.onStateChange → cancelAll wiring |
| **Phase 4 V4.1** | FLB signal generator | ✅ SHIPPED | 4-clause AND entry condition, plan-locked rule |
| **Phase 4 V4.2** | Sizing ladder | ✅ SHIPPED | Plan-locked $5/$10/$20 ladder, 8-step cap cascade |
| **Phase 4 V4.3** | Counterfactual placement | ✅ SHIPPED | Branded stub venue, deterministic fills against real books |
| **Phase 4 V4.4** | Telemetry | ✅ SHIPPED | DecisionRecord schema (audit trail for every decision) |
| **Phase 4 V4.5** | PnL attribution | ✅ SHIPPED | 3-line PnL (alpha / rebates / rewards — never blended) |
| **Phase 4 V4.6** | Daily reconciliation | ✅ SHIPPED | Internal vs venue position drift detection |
| **Phase 4 V4.7** | Live rebates/rewards | ✅ SHIPPED | Real `/rebates/current` + `/rewards/markets/current` plumbed |
| **Phase 4 V4.8** | CI hardening | ✅ SHIPPED | gitleaks + coverage gate (91/87/89/93) + npm audit + Dependabot |
| **Phase 4 V4.9** | Operator surface | ✅ SHIPPED | Telegram alerts + `/kill_switch HALT` command |
| **Phase 4 V4.10** | SDK v2 migration | ⚠️ **CODE MERGED, OPS BLOCKED ×2** | (a) wallet provisioning approved wrong token; (b) v2 requires POLY_1271 deposit wallet, not EOA |
| **Phase 4 V4.11** | WebSocket drivers | 🛠️ **IN FLIGHT** | Real-time user + market channel; ~8 dev days |
| **Phase 5** | Settlement replay | ⏸️ Pending | Replay logged orders for verification (deterministic) |
| **Phase 6** | Live capital | ⏸️ Pending | Real money on the wire |

---

## Three operational gates between today and live capital

### Gate 1: V4.10 wallet provisioning rewrite (~2–4 hours of dev)

The v2 SDK migration is code-complete and 1709/1709 tests pass. But the venue migrated their collateral system on 2026-04-28 (USDC.e → pUSD) and our wallet-provisioning script approved the wrong token. **The 2-4h rewrite is well-scoped** (research doc identifies exact 7-step on-chain sequence: wrap USDC.e → pUSD via CollateralOnramp, then approve pUSD on each spender, then `setApprovalForAll` on ConditionalTokens).

### Gate 2: V4.10 POLY_1271 deposit-wallet adoption (~1-2 dev days + ops) — *discovered 2026-05-05*

Even with collateral correct, v2 venue rejects EOA-as-`maker` orders with `"maker address not allowed, please use the deposit wallet flow"`. The administrative gate at the venue API layer requires a **Polymarket-issued deposit wallet** as both `maker` AND `signer`, with the EOA signing an EIP-712 wrapper validated via the wallet's EIP-1271 callback. v2 introduces a new signature type: **`POLY_1271 = 3`** (distinct from v1's `POLY_PROXY = 1` and `POLY_GNOSIS_SAFE = 2`).

**Components needed:**
- SDK bump: `@polymarket/clob-client-v2@1.0.2 → 1.0.3` (Dependabot PR #47 is now critical, not optional — 1.0.3 added the deposit-wallet API)
- Code: switch signer/poster path to use deposit wallet's `walletAddress` as `maker` field, EOA as authorized signer
- Ops: deploy deposit wallet via Polymarket gasless relayer (`relayer-v2.polymarket.com`), acquire **Polymarket Builder API credential** (separate from L2 CLOB API key, via [polymarket.com/settings?tab=builder](https://polymarket.com/settings?tab=builder)), transfer pUSD funds from EOA to the deposit wallet

After Gate 1 + Gate 2 both clear, a 1-week shadow-run clock starts (Phase E).

### Gate 3: V4.11 WebSocket drivers (~8 dev days + 2-week shadow run)

Real-time market data and order events. The v2 SDK has **zero WebSocket surface** — drivers are being built on raw `ws@8.x`. Just kicked off this week. Two-week shadow run is longer than V4.10's because the state-machine surface is bigger.

---

## Risk dashboard

| Risk | Severity | Status | Mitigation |
|---|---|---|---|
| **V4.10 maker-identity gap (POLY_1271)** | High (blocks Phase 6) | Active investigation | Bump SDK to 1.0.3 + adopt deposit-wallet flow; ~1-2 dev days |
| **VPS Cloudflare 403 on `/auth/api-key`** from staging IP | High (operational) | Active | API-key persistence layer (cache the triple, don't re-derive each run) |
| **V4.10 wallet wrong-token approval** (USDC.e ≠ pUSD) | High (blocks shadow run) | Active investigation | Rewrite script per `V410-VENUE-ACCOUNTING-INVESTIGATION.md` (HIGH confidence) |
| **`postOrder` arg-swap silent foot-gun** in v2 SDK | Closed | Mitigated | Options-bag wrapper + wire-body unit test; codex caught it pre-merge |
| **`ExposureTracker` O(N)** under live capital | Medium (Phase 6 prereq) | Tracked | Phase 4.x must-fix before live trading |
| **Coord-process drift** during multi-agent parallel work | Closed | Mitigated | Worktree-per-slice rule documented; param-order audit memory; gitleaks-history-allowlist memory |

---

## Six engineering decisions worth highlighting

1. **Plan-locked rules.** Five "do not silently relax" invariants (FLB 4-clause AND entry, sizing ladder, 3-line PnL non-blended, counterfactual fills against real book, no real money in Phase 4). Encoded in code AND in `CLAUDE.md`. Reviewers refuse PRs that violate them.

2. **Multi-agent + cross-model code review pipeline.** Every slice runs through 5 Claude reviewers (kieran-typescript, security-sentinel, architecture-strategist, data-integrity-guardian, julik-frontend-races) plus Codex (cross-model independent review). **Codex has caught real production-failure ship-blockers in 3 of the last 4 slices** by reading SDK source the Claude reviewers don't dig into.

3. **Three-layer safety architecture.** Self-protecting kill path that doesn't need a human: heartbeat stops → orders cancel → breaker enters cancel-only mode. Plus a separate-process shadow risk verifier that cross-checks the primary's exposure. Plus signer hard caps that are IMMUTABLE at runtime.

4. **Counterfactual shadow trading.** Phase 4 simulates fills against the REAL live order book snapshots — not a synthetic book. That means the alpha numbers Phase 6 promotes/rejects on are the same alpha you'd see live, just without capital at risk.

5. **Branch protection + admin-bypass break-glass.** Master requires PR + 1 approval + 5 CI gates. Coord uses admin bypass for doc-only PRs (cuts friction without losing automation). Code PRs always go through full review.

6. **Compounding institutional knowledge via memory files.** 6 durable feedback memories on coord/impl role boundary, reviewer set, SDK param-order audit, parallel worktrees, gitleaks history scan, V4.4 QA gate — these load automatically into every future session, so each lesson learned is cheap to remember.

---

## Bottom line

The system is **functionally complete** modulo V4.11 WebSocket drivers (~8 dev days) and V4.10's two-part remediation (~2-3 days dev + ~1 hour ops). The shadow runs total 3 weeks of wall-clock observation. **Realistic Phase 6 readiness: ~5-7 weeks from today** assuming clean shadow runs and no further venue-side surprises.

The single biggest pattern of risk is **venue-side change we haven't tracked.** V4.10 found the v2 protocol bump correctly, but missed two things: the collateral swap (Gate 1) AND the maker-identity gate (Gate 2). Future v2-class migrations should explicitly audit the venue's deployment/migration docs end-to-end, not just the SDK source.
