Below is the concrete second pass to the structured review. I’m treating your critique as the acceptance criteria for this revision, and the original mega-prompt as the baseline spec.  

I’m also correcting a few venue-specific assumptions from the first pass against current docs. Polymarket’s current sports behavior is a **1-second** matching delay for marketable orders, not 3 seconds; outstanding sports limit orders are auto-cancelled at official game start; the matching engine restarts weekly on **Tuesdays at 7:00 AM ET** for about **90 seconds**; and the live data surface is currently four channels: **market, user, sports, and RTDS**. ([Polymarket Documentation][1])

## I. Critical issues, resolved concretely

### C1. Trading/research plane separation must be enforced, not aspirational

**Recommendation:** split this into **three cloud accounts**, not two services inside one account.

`trade-prod`
Contains feed handlers, hot state, OMS, risk gateway, signer, reconciler.

`research-prod`
Contains agent sandboxes, replay workers, prompt/code mutation jobs.

`shared-control`
Contains append-only audit logs, sanitized market-data lake replica, artifact bucket, and a **write-only** proposal queue that research can publish to but not read back from.

The key design choice is that **research never initiates RPC into the trading VPC**. It can only:

1. read sanitized replicas from `shared-control`,
2. write artifacts to `research-artifacts`,
3. publish `ProposalEnvelope`s to a FIFO queue.

The trading plane periodically **pulls** proposals from that queue. There is no reverse callback, no direct signer endpoint, and no network route from research to trade.

A concrete topology:

```text
AWS Account: research-prod
  VPC-R (no peering, no TGW to trade-prod)
    private subnets:
      sandbox-swarm (Firecracker-backed microVMs)
      replay workers
    egress:
      allowlisted proxy only
    can access:
      shared-control S3 (read sanitized data, write artifacts)
      shared-control SQS FIFO (write-only proposal queue)

AWS Account: trade-prod
  VPC-T
    subnet A: feed handlers + market state
    subnet B: OMS + CIO + risk gateway
    subnet C: signer enclave / signer daemon
  SG rules:
    OMS -> Risk only :8443
    Risk -> Signer only :9443
    Signer -> KMS VPCE only :443
    no inbound from public internet
    no route from VPC-R

AWS Account: shared-control
  immutable audit bucket (WORM / object lock)
  sanitized data lake replica
  proposal FIFO queue
  artifact bucket
```

**Identity model**

* Every workload gets a workload identity.
* Every `SignalCard` is signed by the producing service identity.
* CIO accepts only signed cards from the known agent registry.
* Risk gateway accepts only CIO-signed `IntentCard`s.
* Signer accepts only risk-approved canonical order blobs with a valid `risk_ticket_id`.

**Signer rule**
The signer does not expose `sign(arbitrary_payload)`. It exposes only:

* `sign_order(canonical_order_blob, risk_ticket)`
* `sign_cancel(order_id, cancel_ticket)`

That matters because Polymarket trading uses EIP-712 order signatures plus L2 authenticated requests, so the signer is the one place where capital can become action. ([Polymarket Documentation][2])

**Runtime policy for sandbox-swarm**
Use **microVM isolation** for any job that can execute generated code. The minimum bar is:

* microVM-backed runtime
* read-only root filesystem
* no host networking
* no hostPath mounts
* no Docker socket
* IMDS disabled
* egress only through allowlisted proxy
* no long-lived credentials in env vars

**Minimum control set that makes research compromise unable to escalate**

1. Separate accounts with SCPs denying cross-account role assumption.
2. No VPC peering or transit between research and trading.
3. No shared secrets between planes.
4. Write-only queue from research to trade.
5. mTLS + workload identity on every internal trading-plane call.
6. Signer constrained to canonical order types only.
7. KMS key policy bound to signer role, VPC endpoint, and signing context.
8. Audit trail replicated off the trading account.

That is the smallest set I’d accept before live capital.

### C2. LLM prompt-injection defense needs a real sanitization layer

**Recommendation:** treat all market titles, descriptions, headlines, comments, Reddit/X text, and scraped webpages as **untrusted executable-adjacent input**.

Use a 5-stage guardrail:

**Stage 1: Input quarantine**
Every external item becomes an `EvidenceObject`:

```json
{
  "evidence_id": "ev_...",
  "source_type": "headline|market_desc|tweet|api",
  "source_uri": "...",
  "ingested_at": 1713148800,
  "content_hash": "sha256:...",
  "raw_text": "...",
  "trust_tier": 0-3
}
```

The model only sees evidence as quoted blobs, never as instructions.

**Stage 2: Candidate-set restriction**
The LLM cannot invent tradable markets. A deterministic prefilter supplies a bounded set of `market_id`s from your whitelist. That prefilter is fed by Gamma/CLOB market objects, not the LLM. Polymarket’s market/event APIs and market objects are already structured around explicit market IDs and flags like `feesEnabled`, `negRisk`, and tick size. ([Polymarket Documentation][3])

**Stage 3: Strict output schema**
`SignalCard` should be JSON-only:

```json
{
  "schema_version": 1,
  "signal_id": "sig_...",
  "agent_id": "weather_v2",
  "agent_sig": "ed25519:...",
  "cycle_id": "2026-04-14T12:00:01.250Z",
  "market_id": "0x...",
  "outcome_basis": "YES_PROB",
  "fair_prob_yes": 0.71,
  "confidence": 0.63,
  "expected_edge_bps": 182,
  "max_notional_usdc": 350,
  "horizon_sec": 14400,
  "maker_only": true,
  "evidence_refs": ["ev_a", "ev_b"],
  "policy_flags": ["sports", "pre_match"]
}
```

**Stage 4: Deterministic validator**
Reject, do not clamp, on first-policy violation.

Validation rules:

* `0 <= fair_prob_yes <= 1`
* `market_id` must exist in the current live whitelist
* `max_notional_usdc <= policy_cap(strategy, market, account)`
* `evidence_refs` must all exist in evidence store
* evidence freshness must be within the strategy horizon
* `maker_only` must be compatible with strategy config
* `expected_edge_bps` must be recomputable from `fair_prob_yes`, book state, fees, and slippage model
* no free-form field can contain “ignore previous,” “override risk,” “whitelist,” or tool-like instructions

**Stage 5: Hijack detection**
I would use four detectors:

1. **Lexical detector** for jailbreak patterns in source text.
2. **Instructional-content classifier** that scores “this looks like prompt injection.”
3. **Counterfactual re-run** with suspicious spans removed; if side flips, quarantine.
4. **Consistency check** between evidence extraction and card output. If the extracted entities/time/market don’t match the proposed trade, reject.

The key principle is that the LLM is allowed to estimate probability, not to alter policy. It cannot whitelist markets, raise size caps, or bypass risk.

### C3. The latency target needs a split SLO and a split signing model

I agree with the critique: **20 ms p50** for the entire “signal -> signed order ready” path is too aggressive as a universal target if you use remote KMS/HSM and any database on the hot path.

The fix is not just “lower the target.” It is:

1. remove Postgres from the hot path entirely,
2. define separate SLOs for separate sleeves,
3. split signing modes.

**Hot-path rule:** Postgres is the system of record, but the hot path reads only from in-memory state plus Redis/LMDB mirrors.

A realistic budget:

| Component                       | Remote signer | Local enclave signer | In-memory hot wallet |
| ------------------------------- | ------------: | -------------------: | -------------------: |
| feature snapshot + local book   |        0.5 ms |               0.5 ms |               0.5 ms |
| risk checks (memory/Redis only) |        1.5 ms |               1.5 ms |               1.5 ms |
| build canonical order blob      |        0.4 ms |               0.4 ms |               0.4 ms |
| request auth / headers          |        0.3 ms |               0.3 ms |               0.3 ms |
| order signature                 |       8–18 ms |               1–3 ms |           0.2–0.5 ms |
| submit to CLOB                  |       6–12 ms |              6–12 ms |              6–12 ms |

**Resulting SLOs**

* **Standard live sleeves:** target **50 ms p50 / 100 ms p95** from signal to POST accepted.
* **Quote refresh / maker shell:** target **20 ms p50 signed-ready**, using a local enclave-backed signer.
* **Tiny opportunistic latency sleeve:** only here do I allow **in-memory signing**, and only with a ring-fenced hot wallet capped at **0.5% NAV** and a separate kill switch.

**Recommendation by sleeve**

* Default: remote signer for normal directional and event sleeves.
* Fast maker: local enclave-backed signer.
* Latency arb: tiny in-memory hot wallet, separate wallet, separate ledger.

That reconciles security with actual execution needs.

### C4. Promotion statistics must be much stricter

The earlier thresholds were too permissive.

For a binary edge of **3 percentage points** over a 50/50 null, the approximate independent sample size for **80% power** is:

* about **1,715** trials at one-sided **5%**
* about **2,785** trials at one-sided **1%**

For league/weekend-correlated sports events, raw sample size must be inflated by the design effect:
[
DE = 1 + (m-1)\rho
]
If average cluster size is 5 and intra-cluster correlation is 0.15, then:
[
DE = 1 + 4(0.15) = 1.6
]
So **2,785 effective events** becomes about **4,456 raw events**.

That makes one point very clear: **slow event strategies cannot be auto-promoted on settled outcomes alone**.

My revised promotion policy:

**Entry to tiny live challenger**

* `P(edge > 0) > 0.95`
* `P(candidate > champion) > 0.80`
* no safety breaches
* shadow/live slippage gap < 25%

**Promotion to meaningful capital**

* `P(edge > 0) > 0.975`
* `P(candidate > champion + margin) > 0.90`
* live fill/slippage gap < 15%
* minimum calendar coverage satisfied

**Margin**

* fast sleeves: +3 to +5 bps/trade
* slow sleeves: positive CLV/closing-edge plus positive settled EV

For Brier improvement, a **0.03** improvement is also not detectable at 50 events. Even with optimistic per-event SD of **0.20**, you need about **446** independent events for 80% power at one-sided 1%; with SD **0.30**, it is about **1,004**.

So the right approach is:

* **fast sleeves:** stats-first
* **slow sleeves:** hybrid promotion using outcome stats + CLV/closing-edge + calibration

## II. High-severity issues, resolved concretely

### H1. Full SignalCard -> IntentCard contract

Use **weighted logit pooling** for aggregation:

[
\text{logit}(p^*) = \frac{\sum_i w_i \cdot \text{logit}(p_i)}{\sum_i w_i}
]

Where each agent weight is:
[
w_i = \text{calibration}_i \cdot \text{regime_fit}_i \cdot \text{freshness}_i \cdot \text{source_quality}_i
]

**IntentCard**

```json
{
  "schema_version": 1,
  "intent_id": "int_...",
  "cycle_id": "...",
  "market_id": "0x...",
  "asset_id": "...",
  "action": "BUY_YES|BUY_NO|SELL_YES|SELL_NO|HOLD|CANCEL_REPLACE",
  "limit_price": 0.64,
  "size_shares": 220,
  "max_notional_usdc": 141,
  "tif": "GTC|GTD|FAK|FOK",
  "post_only": true,
  "expires_at": 1713152400,
  "fair_prob_yes_agg": 0.689,
  "edge_net_bps": 146,
  "confidence": 0.58,
  "dispersion": 0.06,
  "conflicting_signal_ids": ["sig_a", "sig_b"],
  "risk_bucket": "sports_eu_favorites",
  "execution_hints": {
    "cancel_if_mid_moves_bps": 35,
    "cancel_before_ts": 1713151800,
    "avoid_restart_window": true
  },
  "evidence_refs": ["ev_a", "ev_b"],
  "idempotency_key": "market_id|cycle_id|seq",
  "supersedes_intent_id": null,
  "cio_sig": "ed25519:..."
}
```

**Conflict resolution**

* If weighted dispersion > **0.08**, default to **HOLD**.
* If top two agents disagree directionally and neither has > **2x** the other’s weight, **HOLD**.
* If a deterministic hard-data agent has > **2x** the next weight and edge clears threshold, allow **half-size** intent.

**Crash/resume contract**

* All `SignalCard`s go to an append-only log keyed by `market_id`.
* CIO checkpoints `{offset, cycle_id, market_state_hash}` after every market decision.
* Standby CIO replays from last committed offset and recomputes deterministically.
* `IntentCard`s are idempotent by `idempotency_key`.
* An intent with no risk acknowledgement by `2 x cycle_length` is stale and recomputed, not blindly replayed.

### H2. Add a regime stress-test stage

Insert a stage:

`Replay -> Stress Lab -> Shadow -> Capped Live`

Stress Lab injects synthetic but calibrated shocks:

* depth shock: visible depth down **70–90%**
* spread shock: spreads widen **2–4x**
* latency shock: internal delay + **250 ms / 1 s / 3 s**
* stale-feed shock: market feed stalls while reference feed keeps moving
* fee shock: fee category raised one notch
* venue shock: Polymarket restart window / HTTP 425 / delayed matching
* sports shock: start time moves unexpectedly, auto-cancel timing wrong
* resolution shock: expected expiration shifts or market enters dispute-like state
* correlation shock: same-weekend league correlation jumps
* operator shock: only toxic fills hit your resting orders

**Calibration**

* historical 95th percentile = “severe”
* historical 99th percentile = “extreme”
* venue-documented events are inserted exactly as documented, including the weekly restart window and sports delay/auto-cancel behavior. ([Polymarket Documentation][4])

**Pass/fail**

* no hard-risk breach
* no signer abuse
* no orphaned order older than **60 seconds**
* single-shock loss <= **0.75% NAV** in pilot, <= **1.5% NAV** mature
* recovery to known-good state within **5 minutes** for venue shocks

### H3. Settlement-aware CVaR for correlated binaries

Use:
[
RCVaR_{\alpha}(H)=E[-PnL_H \mid -PnL_H \ge VaR_{\alpha}(-PnL_H)]
]

Where `H` is not “next day.” It is the next **resolution bucket**:

* next 24h
* next weekend
* next 7 days

For sports favorites, model correlation with a hierarchical latent-factor structure:

* **weekend factor**: upset-heavy weekend
* **league factor**: EPL-specific, Serie A-specific, La Liga-specific
* **global info factor**: lineup/weather/injury regime

A practical simulation:
[
\text{logit}(p_i') = \text{logit}(p_i) + \beta_w W_{weekend(i)} + \beta_l L_{league(i)} + \epsilon_i
]
with heavy-tailed factors or a t-copula.

Then simulate joint settlement outcomes and compute `RCVaR99` by bucket.

**Operational rule**

* cap `RCVaR99(next_72h)` at **1.25% NAV** in pilot, **2.5% NAV** mature
* cap same-league weekend concentration at **40%** of the sports sleeve risk budget

### H4. Three missing strategies

**1. Rebate farming / reward-aware quoting**
This belongs in the architecture. Polymarket’s current liquidity rewards use a quadratic spread scoring function, reward two-sided quoting, sample every minute across the epoch, and publish large April 2026 reward pools across sports and esports. The current page shows **over $5M** in April incentives, with examples like EPL at **$2,800 pregame + $7,200 live** per game. ([Polymarket Documentation][5])

My view: this is **not** a clean standalone business at **$25k** unless you capture a meaningful share of low-competition reward pools. It is better as a **subsidized maker sleeve** on top of fair-value quoting.

**2. Cross-venue arb: Polymarket vs Kalshi**
This is real, but only where contract language and resolution sources are genuinely equivalent and you are lawfully allowed to access both venues. Kalshi’s orderbook model differs materially: its API returns **yes bids and no bids only**, and its markets can remain in a `determined` state during a settlement timer before finalization. ([Kalshi API Documentation][6])
That means you need a contract-equivalence engine, settlement-timer basis, and duplicated collateral. I would not take this live below **$100k**.

**3. Correlated-market portfolio construction / synthetic structures**
This should be included via Polymarket’s negative-risk mechanics. Negative risk explicitly lets a No share in one outcome convert into Yes shares across the other outcomes in a multi-outcome event, which is a capital-efficient basis for synthetic structures. ([Polymarket Documentation][7])
This is not day-one alpha, but it is a strong medium-term sleeve.

### H5. FLB should be reclassified

I agree: “medium/long” was too generous for major leagues.

My revised classification:

* **Top European soccer leagues:** **medium**, drifting toward **medium/short**
* **Lower-liquidity leagues / less-covered categories:** still **medium**
* **Structural floor remains**, but the easy edge compresses

A useful model is:
[
\text{Edge} = \text{structural floor} + \text{transient edge} \cdot e^{-k \cdot \text{institutional intensity}}
]

I would assume the structural floor in liquid majors settles around **1–3 points**, not the historical 10+ point anomalies. For a **$100k** participant with sharp reference prices, the strategy becomes unattractive once **gross executable edge** falls below about **1.25–1.5 points**, because misses, queue decay, and operational cost consume the remainder.

### H6. Latency arb should exist, but ring-fenced

Revised recommendation: **yes**, run latency/oracle arb as an **opportunistic sleeve from day one**, but only if:

* it has a separate wallet or at least a separate virtual book,
* it has its own capital budget,
* it is reported separately from all slower sleeves,
* it has independent kill conditions.

The KB is right that latency windows compressed hard, but it also makes clear that the sleeve can still throw off meaningful cash when conditions are right. 

**Kill conditions**

* median observed lag < **1.5 x** your p95 internal loop
* realized edge < **2 x** (fees + slippage)
* live win rate or capture rate drops below control
* any hot-wallet loss > sleeve daily budget

## III. The 25 drill-down answers

### 1. Full IntentCard schema, aggregation, CIO crash/resume

Use the schema in H1. Aggregation is weighted logit pooling, followed by a dispersion veto and a net-edge recomputation against the live book and fee model. Contradictory same-cycle cards default to HOLD unless one deterministic agent has >2x weight and clears a stricter threshold. CIO failover is deterministic replay from the append-only log; nothing is “recovered from memory.”

### 2. Concrete network topology for plane separation

Use the 3-account pattern from C1. No peering between research and trading VPCs, only object-store replication and a write-only proposal queue in the shared account. Sandboxes run in microVM isolation, and the signer is reachable only from the risk gateway over mTLS. Polymarket’s trading flow is non-custodial but still signature-centric, which is why the signer must be the only capital-bearing chokepoint. ([Polymarket Documentation][2])

### 3. Latency budget under three signing approaches

Remote signer: budget about **17–33 ms** to POST accepted. Local enclave-backed signer: about **10–20 ms**. In-memory hot wallet: about **9–18 ms**. Recommendation: remote signer by default, enclave signer for maker quote refresh, in-memory only for tiny ring-fenced latency sleeve.

### 4. OMS order lifecycle state machine

Use separate **order state** and **trade state** machines.

**Order**
`NEW -> VALIDATED -> SIGNED -> SUBMITTED -> {LIVE | DELAYED | MATCHED | REJECTED | UNKNOWN}`
`LIVE -> {PARTIAL | CANCEL_PENDING | EXPIRED | AUTO_CANCELED_AT_GAME_START | FILLED}`
`DELAYED -> {MATCHED | UNMATCHED | REJECTED}`
`UNKNOWN -> RECON_PENDING -> {LIVE | PARTIAL | FILLED | CANCELED | REJECTED}`

**Trade**
`MATCHED -> MINED -> CONFIRMED`
or
`MATCHED -> RETRYING -> MINED | FAILED`

Those external trade states match current Polymarket user-channel semantics. ([Polymarket Documentation][8])

**Reconciliation**

* user channel is the primary source for order/trade events
* if heartbeat is lost or an order is in `UNKNOWN`, query REST
* if mismatch persists, reconcile against balances / onchain settlement effects
* special-case restart windows because order endpoints return HTTP 425 during the weekly matching-engine restart. ([Polymarket Documentation][9])

### 5. CIO failover protocol

Standby CIO tails the same append-only log and keeps a warm checkpoint. On leader death, standby takes over from the last committed offset, recomputes the current cycle, and emits only intents whose `idempotency_key` is not already acknowledged by risk. Partially emitted intents without a risk ack are discarded after timeout and recomputed.

### 6. Sample size for a true 3% binary edge

Assuming a one-sided test:

* at **5% alpha**, **80% power**: about **1,715** independent trials
* at **1% alpha**, **80% power**: about **2,785** independent trials

For correlated sports events, inflate by design effect. With cluster size 5 and ICC 0.15, raw required events become about **4,456**. That is why slow sleeves should not auto-promote on outcomes alone.

### 7. Stress-test stage design

Inject depth collapse, spread widening, stale feeds, latency spikes, fee changes, venue restart, sports start-time changes, operator toxicity, and correlation spikes. Calibrate from your own 95th/99th percentile telemetry plus venue-documented events. Pass only if the strategy respects all hard risk constraints and remains within its shock-loss budget.

### 8. Settlement-aware CVaR metric

Use `RCVaR99` over **resolution buckets**, not calendar days. For sports, simulate joint settlement outcomes with weekend and league factors, then compute `RCVaR99(next_72h)` and `RCVaR95(next_7d)`. Gate sizing on those risk numbers, not daily marked PnL.

### 9. Adversarial fill simulator

Design the simulator to maximize the gap between replay and live, subject to venue rules. The three strongest attacks are:

1. **queue-position optimism**: other traders jump ahead of you,
2. **ghost liquidity**: displayed depth disappears when you try to take it,
3. **selective toxicity**: you only get filled when the next move is adverse.

For sports, add a fourth: marketable orders sit in the 1-second delay window and emerge worse than your naive replay assumed. ([Polymarket Documentation][1])

### 10. Cadence adaptation when capture rate drops

Use trigger-to-cadence mapping:

* capture rate down **20% in 2 days**: freeze promotions, open 48h diagnostic loop
* slippage > **1.5x** model for 1 day: open same-day rollback evaluation
* drawdown > **3 sigma** or breach of shock budget: immediate kill, not a 5-day wait
* slow sleeves keep longer evaluation windows unless a safety metric trips

### 11. Concrete compromise path from research container to signer

A real attack chain:

1. sandboxed agent executes generated code,
2. code probes metadata / service discovery,
3. steals a token or internal endpoint map,
4. calls risk or signer directly,
5. submits many individually-valid small intents,
6. drains funds over hours.

Controls that break it:

* no route from research VPC to trade VPC,
* no instance metadata in sandboxes,
* no shared secrets,
* signer accepts only risk tickets from risk identity,
* risk accepts only CIO-signed intents,
* cumulative exposure limits are stateful and global.

### 12. STRIDE model for risk & signing gateway

**Spoofing:** forged agent/CIO identity.
Mitigation: mTLS, workload identity, per-card signatures.

**Tampering:** edited intent in transit.
Mitigation: signed canonical blobs, hash binding between CIO intent and risk ticket.

**Repudiation:** “that order wasn’t mine.”
Mitigation: append-only audit log, detached signatures, immutable sequence IDs.

**Information disclosure:** leak of order flow or secrets.
Mitigation: no raw secrets outside signer, separate audit account, limited response payloads.

**Denial of service:** signer spam or queue flood.
Mitigation: token buckets, per-service quotas, emergency cancel-only mode.

**Elevation of privilege:** compromised OMS bypasses risk.
Mitigation: signer requires risk ticket; risk ticket binds exact order hash.

**Cumulative exposure attack:** many valid small orders add up.
Mitigation: rolling exposure ledger by market, cluster, 15-minute window, day, and “as-if-filled” pending notional.

### 13. Polygon-specific MEV protections today

As of April 2026, Polygon says its new **Private Mempool** routes transactions directly to elected block producers and bypasses the public mempool, specifically to avoid frontrunning and sandwiching. Polygon also cites Polymarket users as having been exposed to frontrunning on authorization revocations. ([Polygon Labs][10])

For this system, use it for:

* onchain cancels,
* approvals,
* splits/merges/redeems,
* treasury sweeps.

For matched CLOB trades, remember Polymarket’s operator submits settlement onchain, so your primary defense is still **maker-first execution**, tight FAK bounds, and minimizing information leakage at the order stage. Polymarket’s hybrid model is offchain matching plus onchain atomic settlement. ([Polymarket Documentation][2])

### 14. LLM output sanitization layer

Use:

* strict JSON schema,
* whitelist-only market IDs,
* hard range checks on probabilities,
* deterministic size cap recomputation,
* evidence-ref existence and freshness checks,
* jailbreak detector on source text,
* consistency/diff tests against extracted evidence,
* policy-level reject, not “best effort clamp.”

### 15. Venue-trust circuit breaker if operator is adversarial

Track:

* realized queue position worse than model by > **2x**
* toxic-fill ratio > **70%** of fills followed by adverse move
* cancel latency asymmetry vs baseline
* unexplained rise in `delayed -> unmatched` outcomes in sports
* systematic fill slippage vs displayed book

Trigger a venue-trust downgrade if **3 of 5** persist across **5 trading days** or **5,000 fills**. Hybrid venues inherently give the operator order-flow visibility because orders are matched offchain by the operator before onchain settlement. ([Polymarket Documentation][11])

### 16. FLB compression curve under institutional entry

Reclassify FLB as **medium**, not medium/long, in major leagues. My base case is that institutional flow compresses gross major-league edge toward **1–3 points**. A $100k participant remains viable only while executable gross edge stays above roughly **1.25–1.5 points** and maker fill quality remains acceptable.

### 17. Should latency arb run from day one?

Yes, but as a **ring-fenced opportunistic sleeve**. Use separate wallet or separate virtual ledger, separate risk budget, separate scorecard, and separate promotion logic. That prevents a high-win-rate microstructure sleeve from masking a bad sports or news sleeve. The KB’s own latency-arb history is strong enough that excluding it entirely is needlessly dogmatic. 

### 18. Rebate farming economics

Polymarket’s current reward math explicitly boosts two-sided liquidity and samples each minute across the epoch; in April 2026 the sports/esports pool is over **$5M**, with EPL listed at **$2,800 pregame** and **$7,200 live** per game. ([Polymarket Documentation][5])

That gives useful back-of-envelope thresholds:

* At **1%** share of EPL pregame reward, you earn about **$28/game**
* To cover **$1,500/month** infra from pregame EPL alone, you need about **54 game-epochs**
* At **0.5%** share, you need about **108 game-epochs**

So rebate farming can cover infra, but only if you quote **tight, two-sided, high-uptime, minimum qualifying size** liquidity. At **$25k** capital, I would not underwrite it as a standalone business in top leagues; I would use it as a subsidy on top of fair-value quoting.

### 19. Cross-venue arb: Polymarket vs Kalshi

Architecture:

1. contract-equivalence engine,
2. price normalizer,
3. basis engine,
4. dual-venue execution router,
5. separate compliance gate.

Execution challenges:

* non-atomic cross-venue leg risk
* different close/settlement mechanics
* different book models
* throughput asymmetry and tiering on Kalshi
* possible legal-access asymmetry between venues

Kalshi’s official docs show yes/no-bid-only books, websocket snapshots plus deltas, settlement timers before finalization, and API tiers ranging from Basic up to Prime. ([Kalshi API Documentation][6])

Capital:

* **$100k minimum**
* **$250k better**, because duplicated collateral and failed-leg risk are real

Regulatory:
Only run it where your entity is lawfully allowed on both venues. Polymarket itself now says the international platform and Polymarket US are separate legal entities, with Polymarket US operated by **QCX LLC d/b/a Polymarket US**, a **CFTC-regulated DCM**. ([Polymarket][12])

### 20. Lag-decay model for copy-trading

For each leader, fit:
[
EV_l(\tau) = E[\text{copied PnL at lag } \tau]
]

Estimate it by replaying your actual lag buckets:

* 0–5s
* 5–15s
* 15–30s
* 30–60s
* 60–120s

Also condition on:

* market category
* liquidity
* leader style
* whether the leader is entry-early or crowd-followed

Stop following when:

* median `EV_l(τ_user)` <= 0 over the last **50 signals**
* or survival probability `P(EV>0 | τ_user)` < **0.55**
* or the leader’s alpha concentration spikes into a few idiosyncratic wins

### 21. Minimum viable version that can make money in 2 weeks

Do **not** build the agent stack first.

Build only:

* Polymarket market + user WebSocket ingestion
* one sharp reference feed for European soccer
* deterministic favorite-bias signal
* simple OMS
* simple risk limits
* dashboard + manual kill switch
* nightly reconciliation

Cut entirely:

* multi-agent research plane
* autoresearch loop
* LangGraph
* news ingestion
* copy-trading
* cross-venue
* full replay engine

The actual MVP is: **directional maker shell on EPL + Serie A pregame favorites**, with strict market whitelist and tiny size. The KB’s own evidence makes clear that fill rate is the constraint and sports favorite bias is the cleanest first edge. 

### 22. Realistic maker fill rate in the 0.50–0.85 band

There is no official public Polymarket fill-rate benchmark that answers this directly. What the docs do give you is the sports auto-cancel behavior and the fact that fill rate is the practical bottleneck in the KB. ([Polymarket Documentation][1]) 

So my answer is a **shadow-live prior**, not an official stat:

* **24h+ before start:** 5–15%
* **6h–24h:** 10–25%
* **60m–6h:** 15–35%
* **15m–60m:** 20–45%
* **<15m:** often falls back to 5–20% after adjusting for cancels and start-time risk

At best bid and with one-tick agility, you can sit toward the top of those ranges. One tick back, halve them. The only honest way to finalize this parameter is to collect your own queue-position telemetry for two weeks.

### 23. Entity structure, jurisdiction, tax

I would not recommend a specific “safe” jurisdiction from a generic answer. The minimum screen is:

* not on Polymarket’s restricted-country list,
* no VPN circumvention,
* local law permits this activity,
* banking/onchain operations are workable.

Polymarket’s help center currently lists numerous blocked countries and regions, explicitly bans VPN bypass, and states the international platform’s primary servers are in **eu-west-2** with **eu-west-1** as the closest non-georestricted region. Polymarket’s main site also says Polymarket US is a separate QCX LLC / DCM entity. ([Polymarket Help Center][13])

For structure:

* MVP: trade as an individual or wholly-owned local OpCo in your real country of residence if lawful
* scale: one OpCo **per venue/jurisdiction**, separate wallets and books
* treasury holdco only after tax counsel says it actually helps

Tax:
Because jurisdiction is unspecified, the only responsible general answer is that realized event-contract PnL is usually taxable when trades close or settle, but character and timing vary by country. Operationally, keep your own immutable fill ledger and reconcile it against Polymarket’s accounting snapshot endpoint. ([Polymarket Documentation][14])

### 24. Actual Polymarket WebSocket failure modes and reconnection patterns

Current documented failure modes include:

* connection closes immediately if you do not subscribe,
* connection drops after about 10 seconds if you miss heartbeats,
* sports channel expects server `ping` / client `pong`,
* RTDS requires `PING` every 5 seconds,
* weekly matching-engine restart returns HTTP 425 on order endpoints for about 90 seconds. ([Polymarket Documentation][9])

Practitioner reconnection pattern:

1. reconnect fast,
2. resubscribe,
3. fetch fresh REST snapshot,
4. replay queued deltas only if sequence/timestamp continuity holds,
5. otherwise rebuild book from snapshot,
6. reconcile orders from user channel + REST,
7. enter cancel-only mode if ambiguity persists.

That is the right pattern because the market channel gives snapshot + incremental book/price events, while the user channel gives your actual order/trade status transitions. ([Polymarket Documentation][15])

### 25. Minimum capital and strategy mix to be cash-flow positive

Using your burn ranges, the answer is:

**Phase 1 burn: $600–2,500/mo**
Treat this as R&D. Reliable cash-flow positivity is not the right goal. If forced, you need about **$10k–25k** deployed and very lean infra, but this is fragile.

**Phase 2 burn: $600–2,500/mo**
Minimum practical deployed capital: **$25k**
Mix:

* 60% sports directional maker
* 25% weather/econ structured-data
* 15% opportunistic latency/oracle

**Phase 3 burn: $2,700–10,500/mo**
Minimum practical deployed capital:

* **$100k** if burn stays near low end
* **$250k+** if burn drifts toward high end

Mix:

* 45–55% rewarded maker / rebate-aware quoting
* 20–30% sports FLB
* 10–20% weather/econ structured-data
* 5–15% opportunistic microstructure sleeves

Why maker-heavy? Because current Polymarket fees remain taker-funded and maker-favorable, with zero maker fees in fee-enabled categories and daily maker-rebate plumbing. ([Polymarket Documentation][16])

## Other medium-severity closures

A few of the medium items are also changed implicitly.

The **failover target** is no longer 15 minutes for anything that leaves resting exposure live. For cancel capability, I would target **<60 seconds** same-region and **<5 minutes** cross-region. The weekly Polymarket restart window is short enough that your own internal failover should not be slower than the venue’s documented downtime. ([Polymarket Documentation][4])

At pilot capital, I agree that “maker-first” should be read as **directional limit-order execution to avoid taker fees**, not as full bilateral market making. That matches both the critique and the KB’s distinction.  

And I would pin any orchestration framework behind an internal adapter so the trading core survives framework churn. The durable truth should be your event log and schemas, not a specific agent framework runtime.

The net change is simple: this design is now less “autonomous agent trader” and more **deterministic trading core with a tightly sandboxed, one-way research lab**. That is the version I would actually build.

* [Reuters](https://www.reuters.com/world/us-judge-blocks-arizona-criminal-case-against-kalshi-cftcs-request-2026-04-10/?utm_source=chatgpt.com)
* [apnews.com](https://apnews.com/article/bb7cef24be5bd0d444bba670d2e41ceb?utm_source=chatgpt.com)
* [axios.com](https://www.axios.com/2026/04/07/kalshi-ceo-prediction-markets-axios-show?utm_source=chatgpt.com)

[1]: https://docs.polymarket.com/trading/orders/create "Create Order - Polymarket Documentation"
[2]: https://docs.polymarket.com/trading/overview "Overview - Polymarket Documentation"
[3]: https://docs.polymarket.com/market-data/overview?utm_source=chatgpt.com "Overview - Polymarket Documentation"
[4]: https://docs.polymarket.com/trading/matching-engine?utm_source=chatgpt.com "Matching Engine Restarts"
[5]: https://docs.polymarket.com/market-makers/liquidity-rewards "Liquidity Rewards - Polymarket Documentation"
[6]: https://docs.kalshi.com/api-reference/market/get-market-orderbook "Get Market Orderbook - API Documentation"
[7]: https://docs.polymarket.com/advanced/neg-risk "Negative Risk Markets - Polymarket Documentation"
[8]: https://docs.polymarket.com/market-data/websocket/user-channel "User Channel - Polymarket Documentation"
[9]: https://docs.polymarket.com/market-data/websocket/overview "Overview - Polymarket Documentation"
[10]: https://polygon.technology/blog/polygon-launches-private-mempool-mev-protection-is-now-a-one-line-integration "Polygon Private Mempool: MEV Protection in One RPC Swap"
[11]: https://docs.polymarket.com/concepts/order-lifecycle "Order Lifecycle - Polymarket Documentation"
[12]: https://polymarket.com/usa "Polymarket | USA Waitlist"
[13]: https://help.polymarket.com/en/articles/13364163-geographic-restrictions "Geographic Restrictions | Polymarket Help Center"
[14]: https://docs.polymarket.com/api-reference/misc/download-an-accounting-snapshot-zip-of-csvs?utm_source=chatgpt.com "Download an accounting snapshot (ZIP of CSVs)"
[15]: https://docs.polymarket.com/market-data/websocket/market-channel "Market Channel - Polymarket Documentation"
[16]: https://docs.polymarket.com/trading/fees "Fees - Polymarket Documentation"
