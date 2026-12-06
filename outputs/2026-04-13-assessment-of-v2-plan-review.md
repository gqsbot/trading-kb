## Executive verdict

Compared with the earlier implementation document and the handoff context, v2 is a real improvement: venue verification is now Phase 0, scope is cut to EPL-only, and most safety work is moved ahead of live capital. That is the right correction.   

My blunt judgment: **this plan is now safe to begin implementing through Phase 0-2, but it is still not fully closed for safe live deployment on paper**. The remaining problem is no longer broad architecture. It is the exact venue boundary. Polymarket’s current docs and official client sources still show that the real signed order primitive includes fields such as `salt`, `makerAmount`, `takerAmount`, `expiration`, `nonce`, `feeRateBps`, `side`, and `signatureType`, while the submit layer separately carries `orderType`, `postOnly`, and owner/API-key context. V2 narrows that gap, but it does not fully close it yet. ([Polymarket Documentation][1])

There is also one important contradiction still sitting in the rollout: **Phase 4 is a mock-submit shadow phase, but the plan asks it to produce empirical fill floors and “actual” execution telemetry. It cannot.** That either needs a dust-size live execution-canary before Phase 6, or the pre-live checklist must stop pretending it has empirical execution proof. 

## 1) Scorecard: the 8 original blockers

1. **CanonicalOrderBlobV1 — Partially Resolved.**
   The v1-safe subset is a big improvement, but it is still not a venue-exact contract. Current official material still shows a signed order with `salt`, `maker`, `signer`, `taker`, `tokenId`, `makerAmount`, `takerAmount`, `expiration`, `nonce`, `feeRateBps`, `side`, and `signatureType`, and the client/source also treats `orderType`, `postOnly`, and `owner` as submit-envelope concerns. Your blob still omits `salt`, omits the actual signed amount fields or their exact derivation rules, and mixes signable fields with submit/telemetry context.  ([Polymarket Documentation][1])

2. **Maker / signer / API-key / funder boundary — Partially Resolved.**
   Moving this to Phase 0 was exactly right. But the specific Safe-mode hypothesis in V0.2 should be treated as a hypothesis, not as truth. Current docs explicitly document maker/API-key mismatch errors and signer/API-key mismatch errors, while auth/quickstart also tie successful L2 auth to the correct `signatureType` and `funder`. This is better documented than the v2 memo claims, but Safe-mode behavior still has to be proven on staging.  ([Polymarket Documentation][2])

3. **Nonce and idempotency — Resolved.**
   Persistent nonce leases, crash recovery, and retry reuse of the same nonce/idempotency key is the right fix. Current docs expose custom `nonce` support and explicit `invalid nonce` failures, so this now maps to real venue behavior.  ([Polymarket Documentation][3])

4. **OMS state machine completeness — Resolved.**
   Splitting insert state, trade-settlement state, and session/heartbeat state fixes the original design hole. The current docs clearly separate accepted insert statuses (`live`, `matched`, `delayed`, `unmatched`), trade statuses (`MATCHED`, `MINED`, `CONFIRMED`, `RETRYING`, `FAILED`), and heartbeat-driven order cancellation. Keep this structure. Minor patch: treat “rejected” as a submit error, not as an insert status.  ([Polymarket Documentation][4])

5. **Event mapping contract — Partially Resolved.**
   The registry and “no trading outside locked mappings” fix the core control weakness. But the venue-verification note saying there is no `/teams` endpoint is now simply wrong: current docs expose `GET /teams` with `name`, `league`, `abbreviation`, and `alias`, and also expose `GET /sports/market-types`. That means the implementation inputs are still underspecified in the current plan text.  ([Polymarket Documentation][5])

6. **Replay design vs execution claims — Partially Resolved.**
   Conceptually, this is much better: the plan now separates settlement replay from execution calibration. But the rollout still claims empirical fill-floor evidence before live capital while using mock-submit shadowing. That is still not a real execution proof. This blocker is smaller than before, but it is not fully dead. 

7. **Economics model conflating alpha, rebates, and rewards — Resolved.**
   Separating `alpha_ex_reward`, `maker_rebates_realized`, and `liquidity_rewards_realized` is the correct fix. Current docs also expose separate reward-scoring, reward-configuration, and rebate surfaces, so the accounting model now matches the venue more closely.  ([Polymarket Documentation][6])

8. **Sizing missing — Resolved.**
   The fixed $5/$10/$20 ladder is crude, but for v1 that is a feature, not a bug. It is deterministic, testable, and unambiguous. 

## 2) Scorecard: the 7 high-severity weaknesses

1. **Mandatory safety work sequenced too late — Partially Resolved.**
   Most of this is now fixed. Good. But key rotation / API-credential recovery is still too late at Phase 7. Given the auth model, that belongs before live capital.  ([Polymarket Documentation][7])

2. **Rate-limit model stale / wrong bottleneck — Resolved.**
   The docs now clearly show `POST /order` at 3,500 / 10s burst and 36,000 / 10 min sustained, with Cloudflare throttling delays rather than hard rejections. V2 correctly stops treating throughput as the main bottleneck.  ([Polymarket Documentation][8])

3. **Maker-first not enforced by construction — Resolved.**
   Locking v1 to `postOnly=true` and GTD-only closes the original loophole. Current docs explicitly say post-only works only with GTC/GTD and is rejected if it would cross.  ([Polymarket Documentation][9])

4. **Polling/staleness plan optimistic relative to source cadence — Partially Resolved.**
   Driving staleness from `last_update` is the right fix. But if you stay on an API-only featured-markets stack, polling every 30 seconds from T-60m to T-15m is still likely redundant because The Odds API’s featured pre-match markets are updated at 60 seconds, while 30-second cadence applies to betting exchanges. This is now a cost/efficiency issue, not a correctness issue.  ([The Odds API][10])

5. **Weak phase gates — Resolved.**
   Replacing win rate / short PnL gates with `edge_ex_reward`, invariant breaches, accidental takers, mapping errors, and fill floors is the right move. 

6. **Incident model relied on human on-call — Resolved.**
   The breaker + heartbeat-loss kill path is the correct default. Current docs explicitly document heartbeat auto-cancel and cancel-only / disabled venue modes.  ([Polymarket Documentation][3])

7. **Dependency plan added avoidable integration risk — Partially Resolved.**
   Good: v2 removed the bad `ethers` v6 assumption. Not fully fixed: the public Polymarket docs still tell users to install `ethers@5`, while the current package repo shows `viem` as a production dependency and `ethers` only as a dev dependency. So “viem only” is not yet the obviously correct public-integration choice; it still needs Phase 0 proof.  ([Polymarket Documentation][11])

## 3) Must-prove-before-live checklist: good, but not complete

The current 12-point checklist is directionally good, but it is **not complete**, and one part of it is internally inconsistent. 

What is still missing:

1. **A negative-path reject matrix.**
   You currently emphasize positive-path proof. Before live capital, you also need deliberate bad-case tests for: crossed post-only, invalid tick size, stale/incorrect `feeRateBps`, expired GTD, duplicate nonce, maker mismatch, signer mismatch, bad/expired heartbeat ID, insufficient allowance, and insufficient balance. Current docs enumerate these failure modes explicitly. ([Polymarket Documentation][12])

2. **Credential recovery / key-rotation drill before live.**
   This is the biggest missing checklist item. Current auth docs explicitly tie successful L2 use to the right `signatureType` and `funder`, and quickstart explicitly tells users to re-derive API creds if that binding is wrong. Do one credential recovery drill before capital. ([Polymarket Documentation][7])

3. **Partial-fill and reserve-release reconciliation.**
   Your state machines exist, but the checklist should explicitly prove that partial fills, delayed-to-unmatched transitions, and open-order reserve release reconcile correctly against venue state. Current order and trade objects separate those surfaces. ([Polymarket Documentation][13])

4. **Allowance / balance invalidation drill.**
   Current docs say orders are continuously monitored for balances, allowances, and onchain cancellations. You need a fail-safe test where allowance or balance becomes insufficient after orders exist. ([Polymarket Documentation][9])

5. **Clock-sync / timestamp guard.**
   You are using GTD expirations with a 60-second security threshold, and authenticated requests use timestamps. Current docs also expose `GET /time` specifically for server-time sync. This belongs in the checklist. ([Polymarket Documentation][3])

6. **Onchain/manual cancel fallback drill.**
   The order docs explicitly state users can cancel onchain independently if trust issues arise. You do not need this on every day-one dashboard, but you should prove it once before live capital. ([Polymarket Documentation][9])

7. **Resolve the “empirical fill floor before live” contradiction.**
   Right now your checklist demands empirical fill floors before first live capital, but your shadow phase uses mock submits. That cannot produce empirical fill evidence. Either remove “empirical” from the pre-live gate, or add a dust-size live execution-canary phase before strategic live deployment. 

## 4) CanonicalOrderBlobV1: now close, but still not venue-exact

My answer here is: **it is now codeable as a strategy-control schema, but not yet fully codeable as the final venue contract**. 

The fields still wrong or missing are:

1. **`salt` is missing.**
   The current official signed-order structure still includes `salt`, and the official client code treats it as part of the serialized signed order. Without it, you do not have a complete signable-order contract. ([Polymarket Documentation][1])

2. **`makerAmount` and `takerAmount` are missing.**
   Your blob carries `price_ticks` and `shares_e6`, but the signed primitive that actually goes to venue uses amount fields. That is fine only if you fully specify the side-specific derivation and rounding rules. Right now you do not. ([Polymarket Documentation][1])

3. **The schema mixes three layers that should be distinct.**
   You currently mix:
   the signable venue order,
   the submit envelope (`orderType`, `postOnly`, owner/API-key context),
   and telemetry / decision context.
   That makes parity testing and ticket binding fuzzier than they should be. The official client/source keeps these layers separate. ([GitHub][14])

4. **`owner` / API-key binding is missing from the contract.**
   Current response and client surfaces explicitly track `owner` as API-key identity. Given the error-code constraints around maker/signer/API-key matching, the L2 identity used for submission should be bound either in the blob or in an immutable signer config with explicit hash coverage. ([Polymarket Documentation][15])

5. **`nonce: number` is the wrong TypeScript type.**
   The official order fields are `uint256` in the signed primitive. In TypeScript, using JS `number` for anything that might grow past `2^53-1` is a trap. Use `string` or `bigint` for all fields that enter the signed order. ([GitHub][14])

6. **`condition_id` and `market_id` need one source of truth.**
   If both remain, define whether they are aliases or genuinely different identifiers. Right now they create ambiguity for hashing and telemetry joins. Current docs treat condition ID as the key market identifier. ([Polymarket Documentation][16])

7. **`funder_address` should probably not be freely mutable per order in v1.**
   Since v1 is locking one wallet mode, funder should be an immutable wallet-mode parameter, not business logic data passed in every order blob. This reduces the attack surface and removes one class of accidental rejects. ([Polymarket Documentation][17])

The clean fix is to split the schema into three nested objects:

* `venue_order`: the exact EIP-712 signable fields
* `submit_envelope`: `order_type`, `post_only`, and API-key submission identity
* `strategy_context`: mapping, reference age, book snapshot hash, etc.

Until you do that, `CanonicalOrderBlobV1` is still half business object and half venue object.

## 5) Phase sequencing: mostly right now, but still with a few bad edges

**Yes, “prove venue contract first” is the correct sequencing.** That is the single best improvement in v2. 

The remaining out-of-order parts are:

1. **Key rotation / credential recovery is still too late.**
   Move at least one simplified credential-recovery and API-key re-derive drill into Phase 5. It should not wait for Phase 7.  ([Polymarket Documentation][7])

2. **The execution-canary gap is still unresolved.**
   You cannot ask a mock-submit shadow phase to prove empirical fill floors. Either add a dust-size live execution-canary before Phase 6, or change the gate language. 

3. **Sports WebSocket is early for this MVP.**
   For EPL-only, pre-match-only, no-new-entry inside 15 minutes, the sports WS adapter is useful but not essential before shadow. It is scope that can move later if Phase 0-2 slips. Current docs do expose a sports WS channel, but that does not make it day-one-critical for this specific sleeve.  ([Polymarket Documentation][18])

4. **425 handling should be exponential backoff, not “retry after ~90s.”**
   Current docs say weekly restarts are typically about 90 seconds, but the recommendation is still exponential backoff starting at 1-2 seconds and resuming when success returns.  ([Polymarket Documentation][19])

5. **Your 2-second `POSTING` timeout is likely too tight under Cloudflare throttling.**
   Current rate-limit docs explicitly say requests may be delayed/queued rather than rejected. A hard 2-second cutoff will create avoidable `INSERT_UNKNOWN` states. Make this adaptive to observed p95/p99 post latency.  ([Polymarket Documentation][8])

6. **Replay should start as soon as backfill exists.**
   Waiting until Phase 5 to formalize settlement replay is later than necessary. Once Phase 3 backfill is ready, run the first directional sanity checks immediately. 

## 6) New gaps introduced or exposed by v2

1. **The venue-verification memo still contains current-fact mistakes.**
   As of current docs, heartbeat timeout is documented as 10 seconds with a 5-second buffer, `/teams` exists, and `/rebates/current` exists. Those are not small misses; they directly affect mapping, safety, and economics instrumentation.  ([Polymarket Documentation][3])

2. **The single-VPS scope cut weakens shadow-risk independence.**
   Logic independence is better than nothing, but same-host “independence” is not operational independence. For first live capital, I would strongly prefer the shadow verifier on a second tiny instance, not the same box. 

3. **The plan now risks coding to transitive deps instead of the public SDK surface.**
   The package repo shows `viem` in production deps, but the current official docs still show `ethers@5` installation and `Wallet` examples. That means your safest v1 move is: use the public interface that passes staging, not the dependency tree you infer from package internals. ([Polymarket Documentation][11])

4. **Phase 4 telemetry names overclaim reality.**
   In a mock-submit shadow phase, `insert_status`, `trade_status`, `order_scoring`, and `maker_or_taker_actual` are not “actual.” Current venue APIs expose those for real orders and real trades. In shadow, they should be renamed `predicted_*` or `counterfactual_*`.  ([Polymarket Documentation][6])

5. **Safe mode is being frozen slightly too early.**
   Current docs do describe `GNOSIS_SAFE` as the common proxy-wallet mode, but that is not a substitute for a staging proof that it is the lowest-friction v1 path for this system. Freeze the wallet mode after the Phase 0 truth table, not before it.  ([Polymarket Documentation][17])

6. **Time synchronization is still missing as an explicit control-plane concern.**
   That matters now because GTD expirations have a one-minute threshold and authenticated requests carry timestamps. The docs even expose a server-time endpoint specifically for synchronization. ([Polymarket Documentation][3])

## 7) Overall readiness

**Is this plan now safe to begin implementing? Yes — with a narrow reading.**
I would greenlight implementation of **Phase 0 immediately** and I would not force another full design rewrite first. The plan has converged enough to start. 

**Is it safe to assume the design is now closed for live deployment? No.**
Two things still have to be settled before I would trust capital:

1. the **exact venue boundary** — signed order fields, submit envelope, API-key identity, and wallet/funder/signer truth table;
2. the **execution-proof contradiction** — you cannot claim empirical fill-floor evidence from mock-submit shadowing.  ([GitHub][14])

The single most important remaining risk is still the first one: **the exact venue contract at the signer/post boundary**. If that layer is even slightly wrong, nothing above it matters. The close second is the plan still overstating what shadow can prove about live execution.

My practical recommendation is simple: **start now, but stop calling the venue boundary “verified” until Phase 0 produces three concrete artifacts:**

* a wallet-mode truth table,
* a signed-order parity pack,
* and a negative-case reject matrix.

[1]: https://docs.polymarket.com/trading/fees "Fees - Polymarket Documentation"
[2]: https://docs.polymarket.com/resources/error-codes "Error Codes - Polymarket Documentation"
[3]: https://docs.polymarket.com/trading/orders/create "Create Order - Polymarket Documentation"
[4]: https://docs.polymarket.com/concepts/order-lifecycle?utm_source=chatgpt.com "Order Lifecycle"
[5]: https://docs.polymarket.com/api-reference/sports/list-teams "List teams - Polymarket Documentation"
[6]: https://docs.polymarket.com/api-reference/trade/get-order-scoring-status "Get order scoring status - Polymarket Documentation"
[7]: https://docs.polymarket.com/trading/quickstart "Quickstart - Polymarket Documentation"
[8]: https://docs.polymarket.com/api-reference/rate-limits?utm_source=chatgpt.com "Rate Limits"
[9]: https://docs.polymarket.com/trading/orders/overview?utm_source=chatgpt.com "Overview - Polymarket Documentation"
[10]: https://the-odds-api.com/sports-odds-data/update-intervals.html?utm_source=chatgpt.com "Odds API Update Interval"
[11]: https://docs.polymarket.com/api-reference/clients-sdks "Clients & SDKs - Polymarket Documentation"
[12]: https://docs.polymarket.com/resources/error-codes?utm_source=chatgpt.com "Error Codes"
[13]: https://docs.polymarket.com/trading/clients/l2?utm_source=chatgpt.com "L2 Methods"
[14]: https://github.com/Polymarket/rs-clob-client/blob/main/src/clob/types/mod.rs "rs-clob-client/src/clob/types/mod.rs at main · Polymarket/rs-clob-client · GitHub"
[15]: https://docs.polymarket.com/trading/clients/l2 "L2 Methods - Polymarket Documentation"
[16]: https://docs.polymarket.com/concepts/markets-events?utm_source=chatgpt.com "Markets & Events"
[17]: https://docs.polymarket.com/api-reference/authentication "Authentication - Polymarket Documentation"
[18]: https://docs.polymarket.com/market-data/websocket/overview?utm_source=chatgpt.com "Overview - Polymarket Documentation"
[19]: https://docs.polymarket.com/trading/matching-engine?utm_source=chatgpt.com "Matching Engine Restarts"
