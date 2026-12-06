# Auto-Agentic Polymarket Trading System Design

The right design for April 2026 is **eval-first, maker-first, and split into two planes**: a deterministic trading plane that owns data, risk, sizing, and execution; and a slower agentic research plane that proposes changes but never touches capital directly. That matches the KB’s picture of a market where weekly volume is above $2B, institutions have entered, and pure latency edges have compressed from roughly 12 seconds to 2.7 seconds, while current official docs show a fee and incentive structure that strongly rewards makers and adds venue-specific operational quirks such as sports-market delays and auto-cancellations.  ([Polymarket Documentation][1])

## 1. System Architecture Overview

### 1.1 High-level system diagram

```text
                  ┌─────────────────────────────────────────────┐
                  │             External Inputs                 │
                  │ Polymarket WS / RTDS / Gamma / Data API    │
                  │ Binance / Coinbase / Chainlink / Pyth      │
                  │ NOAA / NWS / FRED / BLS / PandaScore       │
                  │ News / X / RSS / Reddit / Discord          │
                  └─────────────────────────────────────────────┘
                                      │
                                      ▼
                     ┌─────────────────────────────────┐
                     │ Ingestion + Normalization Layer │
                     │ feed adapters, schema mapping,  │
                     │ dedupe, clock sync, QA checks   │
                     └─────────────────────────────────┘
                           │                  │
                           │                  └──────────────► Raw Data Lake
                           ▼                                  (Parquet/Object Store)
              ┌──────────────────────────┐
              │ Hot Feature / State Layer│
              │ Redis + TSDB + Postgres  │
              │ books, trades, features, │
              │ positions, fees, limits  │
              └──────────────────────────┘
                           │
                           ▼
         ┌─────────────────────────────────────────────────────┐
         │                 Strategy Engine                     │
         │ sports bias | weather/data edge | news | copy-trade│
         │ maker | latency/oracle | multi-condition arb       │
         └─────────────────────────────────────────────────────┘
                           │   structured SignalCards
                           ▼
              ┌───────────────────────────────────┐
              │ Portfolio / CIO / Allocator       │
              │ sizing, diversification, priority │
              └───────────────────────────────────┘
                           │   IntentCards
                           ▼
            ┌─────────────────────────────────────────┐
            │ Risk & Signing Gateway                  │
            │ caps, whitelists, collars, fee checks, │
            │ stale-feed checks, circuit breakers    │
            └─────────────────────────────────────────┘
                           │
                           ▼
               ┌────────────────────────────┐
               │ OMS / Router / Reconciler  │
               │ CLOB adapter + relayer     │
               └────────────────────────────┘
                           │
                           ▼
                     Polymarket CLOB
                           │
                           ▼
                fills / positions / settlements
                           │
                           ▼
       ┌───────────────────────────────────────────────────────┐
       │ Eval + Observability + Research Plane                │
       │ live scorecards | replay | A/B tests | trace grading │
       │ prompt/code variants | promote/revert | KB updates   │
       └───────────────────────────────────────────────────────┘
                           ▲
                           └──────── feedback to strategy configs
```

**Recommendation:** keep the trading plane and research plane physically and logically separate. Agents can write research notes, parameter proposals, and sandboxed code diffs, but only the deterministic execution stack can generate signed orders. **Reasoning:** the KB shows edge decay and the need for strong evaluation, while current Polymarket docs show a hybrid model where orders are created offchain, matched by an operator, and settled onchain; that makes reconciliation, safety checks, and fee-aware execution infrastructure more important than “smart” live prompting. **Confidence:** HIGH.  ([Polymarket Documentation][2])

### 1.2 Core subsystems

**Data ingestion layer. Recommendation:** build event-driven adapters around Polymarket’s market WebSocket, user WebSocket, sports WebSocket, and RTDS, then normalize all inputs into a canonical schema: `market`, `instrument`, `book`, `trade`, `signal`, `position`, `decision`, `risk_event`. Use WebSocket as the primary source; use REST only for snapshots, repair, and discovery. **Reasoning:** Polymarket’s official docs expose four real-time channels and high but finite rate limits, so polling is both less reliable and less latency-efficient than subscribing and repairing gaps. **Confidence:** HIGH. ([Polymarket Documentation][3])

**Strategy engine. Recommendation:** implement strategy modules as pure functions over normalized state that emit structured `SignalCards`, not free-form text. Each card should include `market_id`, `side`, `fair_prob`, `expected_edge`, `confidence`, `horizon`, `max_size`, `cancel_conditions`, and `evidence_refs`. **Reasoning:** structured signals make evaluation, A/B testing, attribution, and replay possible. They also let you use LLMs upstream for research without letting them own the hot path. **Confidence:** HIGH. 

**Execution engine. Recommendation:** build an OMS/risk router that treats every trade as a fee-aware limit order workflow. Always fetch `feeRateBps` dynamically before signing, because Polymarket’s docs explicitly warn not to hardcode fee rates. Add sports-specific behavior: marketable sports orders face a 3-second delay, and outstanding sports limit orders are canceled at official game start. **Reasoning:** the execution engine is where most “paper alpha” dies. Current docs make it clear that fees, delays, and market-specific behaviors are first-order execution variables. **Confidence:** HIGH. ([Polymarket Documentation][1])

**Evaluation engine. Recommendation:** make eval an always-on subsystem, not a weekly report. It should score trades, decisions, strategies, agents, and entire portfolio states continuously, then publish nightly scorecards and weekly promotion/revert decisions. **Reasoning:** the KB’s autoresearch and ATLAS sections are right that the eval is the real optimizer; if it is noisy or gamable, the whole system drifts. **Confidence:** HIGH. 

**Autoresearch loop. Recommendation:** keep the loop offline-first: replay, shadow-live, then capital-capped live challenge. Every candidate change should live on its own git branch with artifacts attached: backtest metrics, shadow metrics, live delta, and a one-page decision memo. **Reasoning:** Ryan Li’s and Mimir’s results in the KB point to high experimental throughput, but also to a low hit rate and the importance of not forgetting dead ends. **Confidence:** HIGH. 

**Monitoring and observability. Recommendation:** separate three dashboards: market/venue health, portfolio/risk health, and agent/eval health. Treat stale feeds, rising slippage, growing simulation-live gaps, and signer anomalies as page-worthy events. **Reasoning:** most catastrophic failures in an autonomous trading system are operational before they are intellectual. **Confidence:** HIGH.

### 1.3 Deployment topology

**Recommendation:** deploy the international-venue execution stack in **eu-west-1** as primary, with warm standby in **eu-central-1** or another nearby EU region. Keep the research plane anywhere cost-effective, but not on the signer host. **Reasoning:** Polymarket’s own help center says the international platform’s primary servers are in `eu-west-2` and that the closest non-georestricted region is `eu-west-1`; that is unusually actionable placement guidance. **Confidence:** HIGH. ([Polymarket Help Center][4])

**Recommended topology:**

* `exec-a` in eu-west-1: feed handlers, hot state, risk gateway, OMS, reconciler.
* `db-a` in eu-west-1: Postgres/Timescale primary.
* `obs-a` in eu-west-1: logs, metrics, traces.
* `standby-b` in eu-central-1: replicated DB, passive feed handlers, ready OMS.
* `research-cpu` anywhere cheap: replay workers, LLM orchestration, report generation.
* `sandbox-swarm`: ephemeral containers for candidate variants, no access to keys.

**Latency targets:** for fast sleeves, keep internal `signal -> risk -> signed order payload` under **20 ms p50** and **75 ms p95**. For medium-speed news or structured-data strategies, **250-1000 ms** is acceptable. For autoresearch and replay, minutes are fine. The KB’s point still holds: because chain settlement imposes a floor, the main advantage comes from shaving userland delay and avoiding unnecessary round trips. **Confidence:** MEDIUM. 

**Rough infrastructure cost:** phase 0-2 can run on **$300-$1,200/month** of cloud compute and storage if you stay VM-first; phase 3 with standby, better observability, and replay workers is more like **$1,500-$5,000/month**, excluding premium data and LLM usage. **Confidence:** LOW.

## 2. Eval System Design

### 2.1 What to measure

**Recommendation:** do **not** optimize plain Sharpe alone. Use a hierarchy:

1. **Hard safety constraints**: zero key/signing violations, zero limit breaches, zero unauthorized venues, stale-feed guard respected.
2. **Primary optimization target**: expected **log NAV growth**, sized with **fractional Kelly**.
3. **Promotion metric**: **net Sortino** over a window matched to the strategy horizon.
4. **Supporting metrics**: drawdown, fill rate, calibration, capital efficiency, and operational reliability. **Confidence:** HIGH. 

**Reasoning:** Sharpe is useful, and ATLAS shows it can drive prompt evolution, but Polymarket strategies mix very different time horizons and payoff profiles. A market maker, a sports favorite bias strategy, and a CPI-release strategy should not all be compared on one naked Sharpe number. Log growth aligns with compounding; Sortino is better for deployment gating; hard constraints stop the optimizer from “winning” by taking hidden tail risk. **Confidence:** HIGH.  ([GitHub][5])

**Primary metric stack by strategy class:**

* **Fast microstructure sleeves**: net edge/trade, capture rate, realized slippage, fill probability, daily log growth.
* **Resolution-based probability sleeves**: Brier score delta vs market, calibration slope, expected value captured, settled ROI, log growth.
* **Portfolio level**: 30-day log growth, 60-day Sortino, 90-day max drawdown, concentration, correlation to category beta.

**Anti-gaming metrics. Recommendation:** track at least six:

* train/holdout gap,
* paper/live gap,
* PnL concentration by day and by market,
* strategy complexity growth,
* unexplained rise in turnover,
* benchmark-relative alpha after fees.
  Set veto rules: reject any candidate where top 5 markets explain **>60%** of gains, a single day explains **>35%**, or live slippage is **>1.5x** the replay assumption over the evaluation window. **Confidence:** HIGH.

### 2.2 How to measure

**Recommendation:** use a three-stage eval pipeline: **replay -> shadow live -> capped live**. No candidate should go straight from a backtest to meaningful capital. **Confidence:** HIGH.

**Replay.** Build full order-book replay, not candle replay. The engine should reconstitute books from Polymarket snapshots/deltas, inject observed latency distributions, model queue position, apply the current fee schedule, and simulate sports-specific rules like the 3-second delay and game-start order cancellation. Since Polymarket says all trades are limit-order based and fee rates must be fetched dynamically, your replay engine needs those details baked in. **Confidence:** HIGH. ([Polymarket Documentation][2])

**Shadow live.** Run the exact live code, but route intents to a paper ledger. Store counterfactual fills beside real market evolution. This is where you measure the paper/live gap: missed fills, queue-position error, stale data, and post-signal decay. **Confidence:** HIGH.

**Capped live.** Route only **5-10%** of the strategy’s intended capital to the challenger. For low-frequency event strategies, assign entire event families to champion or challenger to avoid contamination. For high-frequency sleeves, alternate time blocks or mirrored sub-budgets. **Confidence:** HIGH.

**Walk-forward validation. Recommendation:** make splits regime-aware and strategy-specific.

* Fast sleeves: **30d train / 7d validate / 7d test**, rolling weekly.
* Sports/weather/event strategies: **180d train / 30d validate / 30d test**, rolling biweekly.
* Macro release strategies: leave-one-release-out and leave-one-regime-out.
* Cross-market arbitrage: split by market family, not by random rows.
  **Reasoning:** random cross-validation leaks future market structure. **Confidence:** HIGH. 

**Statistical significance. Recommendation:** require different minimum samples by strategy:

* fast sleeves: **200 paper trades** and **100 live trades** or **20 live trading days**,
* sports/weather/event sleeves: **50 resolved markets** minimum,
* copy-trading: **100 followed entries** with lag simulation,
* combinatorial arb: **30 executable opportunities** with full pre-trade simulation.
  Use a **block bootstrap by market-day/event-day** and promote only if `P(candidate > control) > 0.80` and `P(candidate > benchmark) > 0.65`. **Confidence:** HIGH.

### 2.3 The eval loop

**Recommendation:** run eval at three cadences:

* **real time:** trade and system health,
* **nightly:** strategy scorecards,
* **weekly:** promotion/revert decisions.
  Use ATLAS-style short cycles only for fast sleeves; use slower cycles for slower strategies. **Confidence:** HIGH. 

**Trigger thresholds I would use:**

* 20-day net Sortino below **0** for two consecutive windows,
* realized slippage above **1.5x** model assumption for three days,
* Brier score worsens by **>10%** vs control over 50 resolutions,
* live capture rate falls below **60%** of detected opportunities,
* benchmark-relative alpha is non-positive over the minimum sample.

**Is ATLAS’s 5-day modification loop optimal?** Not as a universal rule. It is good for fast sleeves where you can observe many independent decisions in 5 days. It is too short for sports favorites, weather, or macro-event strategies that settle slower. My recommendation is:

* **5 trading days** for market making, latency, and oracle sleeves,
* **14 days** for news and structured-data sleeves,
* **28 days** for resolution-based category strategies.
  Keep the git commit/revert pattern exactly. **Confidence:** HIGH.  ([GitHub][5])

**[RESEARCH] Agent-behavior eval. Recommendation:** score traces, not just PnL. OpenAI’s current agent-eval tooling explicitly supports trace grading over tool calls, routing, and workflow behavior, which is ideal for catching bad research-loop changes before they hit the book. **Confidence:** HIGH. ([OpenAI Developers][6])

### 2.4 Benchmarks

**Recommendation:** benchmark against five things, in this order:

1. **last stable production version**,
2. **category-matched passive benchmark**,
3. **simple maker shell or simple latency arb floor**,
4. **market-implied baseline** for calibration,
5. **cash benchmark** from onchain USDC yield.
   **Confidence:** HIGH.

**Passive benchmark.** For sports bias, use a basket of favorites filtered only by league and liquidity. For weather/econ, use market price itself or a simple structured-data threshold model. For market making, use a passive midpoint quoting shell. **Confidence:** HIGH.

**Latency-arb floor.** Maintain one deliberately simple crypto arb bot using direct reference prices and fixed thresholds. If your “intelligent” crypto sleeve cannot beat that floor net of fees and slippage, it is adding negative value. The KB is explicit that a dumb arb bot is the minimum viable benchmark. **Confidence:** HIGH. 

**Cash benchmark.** Use a rolling onchain USDC yield benchmark. As one current reference point, the Aave USDC reserve page I checked showed a **2.33% supply APY**; do not hardcode that number, ingest it daily. **Confidence:** MEDIUM. ([Aave][7])

## 3. Strategy Universe

### 3.1 Latency arbitrage

**Recommendation:** keep latency arbitrage as an **opportunistic sleeve**, not the core business. Treat it as a decaying edge that is only worth pursuing if you already have the low-latency stack. **Confidence:** HIGH. 

**Implementation:** use direct Binance and Coinbase WebSockets as primary reference feeds, and Polymarket RTDS crypto feeds as a validator/fallback. RTDS currently exposes crypto prices sourced from Binance and Chainlink, and Polymarket explicitly advertises Chainlink support for 15-minute crypto markets. **Confidence:** HIGH. ([Polymarket Documentation][8])

**Capital and infra:** plan for **$25k minimum working capital**, **$100k preferred**, and a Rust or Go execution service. Under **$10k**, the fixed engineering and opportunity-cost burden are hard to justify unless this is research. **Confidence:** MEDIUM.

**Win rate and viability horizon:** the KB’s **85-98%** win-rate range is useful as history, but do not underwrite a business on 98%. Given the 12s -> 2.7s compression trend, I would assume **6-12 months** of remaining viability for a non-institutional independent team unless you are consistently inside the fastest latency tier. **Confidence:** MEDIUM. 

**Autoresearch fit:** tune thresholds, market filters, liquidity minimums, and time-to-expiry rules. Do **not** put an LLM in the sub-second execution path. **Confidence:** HIGH.

### 3.2 Oracle arbitrage

**Recommendation:** run oracle arb only where settlement reference timing is crisp and you can validate source mapping. It is a better sleeve than latency arb for smaller teams because it is less pure-speed dependent. **Confidence:** HIGH. 

**Implementation:** monitor Chainlink or other settlement-linked feeds, map them to specific Polymarket markets, and enter only when the discrepancy exceeds a fee- and slippage-adjusted threshold. Chainlink’s current Data Streams documentation emphasizes sub-second data for latency-sensitive use cases and near-real-time retrieval with verification. **Confidence:** HIGH. ([Chainlink Documentation][9])

**Capital and infra:** **$10k-$50k** is enough to matter here if you are selective. Use stricter market whitelists than for latency arb. **Confidence:** MEDIUM.

**Moat:** symbol mapping, settlement-source discipline, and avoiding false positives matter more than being the absolute fastest. **Confidence:** HIGH.

### 3.3 Favorite-longshot bias exploitation

**Recommendation:** this should be the **first production strategy**. It is the cleanest intersection of structural edge, manageable infrastructure, current fee economics, and autoresearch potential. **Confidence:** HIGH. 

**Implementation plan:** start with EPL, La Liga, Serie A, and Ligue 1. Trade only favorites in the **0.50-0.85** price band. Require:

* reference probability from Pinnacle or another sharp bookmaker,
* `bookmaker_implied - polymarket_price >= 0.04`,
* spread `<= 0.05`,
* side liquidity `>= $5k`,
* time to official start `> 15 minutes`,
* no unresolved lineup/injury shock.
  Place maker bids only; cancel aggressively as game start approaches. The KB’s RN1 case study makes the structural case; current docs make the sports execution case. **Confidence:** HIGH.  ([Polymarket Documentation][10])

**Why now:** makers pay **zero** fees, sports taker fees still exist, and sports marketable orders have a 3-second delay. On a 100-share trade at 50¢, current sports taker fees are **$0.75 on $50 of trade value**, so maker-first implementation is not a nicety; it is core edge preservation. **Confidence:** HIGH. ([Polymarket Documentation][1])

**Capital:** start live with **$2k-$10k**; scale to **$25k-$100k** once the edge survives 100+ settled events. **Confidence:** MEDIUM.

**Autoresearch fit:** excellent. The loop can expand leagues, learn edge thresholds, separate pre-match from late-book behavior, and refine cancel rules around start-time uncertainty. **Confidence:** HIGH.

### 3.4 Multi-condition arbitrage

**Recommendation:** do not make this an early priority. Build it as a research program that can become a sleeve later. **Confidence:** HIGH. 

**Reasoning:** the KB shows the mathematics are real and the historical extracted dollars were large overall, but the profit mix was dominated by simple single-condition and rebalancing opportunities, while live combinatorial execution had only a **45%** success rate. That is a bad place to start an autonomous agent program. **Confidence:** HIGH. 

**Implementation:** use a two-stage system:

* candidate generation via rule engine plus LLM dependency detection,
* exact ranking via Frank-Wolfe/Bregman projection with pre-trade fill simulation.
  Use the KB’s alpha-extraction rule of **0.9** and a minimum guaranteed profit floor of **$0.05 per dollar** before live routing. **Confidence:** HIGH. 

**Capital:** **$100k+** to research meaningfully; **$250k+** if you want the engineering to pay for itself; **$500k+** if you want to resemble the historical top extractor profile. **Confidence:** MEDIUM. 

### 3.5 News-driven trading

**Recommendation:** launch news trading only on **scheduled, timestamped information** first: CPI, jobs, Fed, official filings, weather alerts, lineups, earnings, and other releases with clean clocks. **Confidence:** HIGH. 

**Why:** scheduled news is easier to evaluate, easier to replay, and less likely to be ruined by vague source timing. Official APIs exist for BLS, FRED, NOAA/NWS, and PandaScore-style structured sports feeds, which makes this category much more testable than “general headline trading.” **Confidence:** HIGH. ([Bureau of Labor Statistics][11])

**Capital:** **$10k-$50k** is enough if you keep turnover low and focus on high-confidence events. **Confidence:** MEDIUM.

**Autoresearch fit:** strong for prompt evolution and source weighting, but only if post-trade review is tied back to exact timestamps, not vague narratives. **Confidence:** HIGH.

### 3.6 Market making

**Recommendation:** separate this into two businesses:

* **bilateral HF market making**, which needs real infrastructure and real capital,
* **directional maker**, which is viable much sooner.
  Start with directional maker. **Confidence:** HIGH. 

**Current economics [RESEARCH]:** maker fees are zero, daily maker rebates are funded by taker fees, and Polymarket is currently running a sports/esports liquidity rewards program that distributes rewards daily and is advertised as **over $5M** in April 2026. That makes sports maker flow especially attractive if you can quote consistently near fair. **Confidence:** HIGH. ([Polymarket Documentation][1])

**Capital:** for bilateral HF MM, I would not bother below **$50k-$150k** of working inventory. For directional maker, **$10k-$50k** can already matter. **Confidence:** MEDIUM.

**Autoresearch fit:** quote placement, skew, inventory pressure, and reward scoring are ideal for evolutionary tuning. **Confidence:** HIGH.

### 3.7 Weather and other domain-specific edges

**Recommendation:** make weather and economics the second wave after sports favorites. They are public-data, structured-data, and less institutionally crowded than crypto. **Confidence:** HIGH. 

**Weather implementation:** use NWS/NOAA forecast APIs for short-horizon markets, store each forecast update with ingestion timestamp, and enter only when model-implied probability exceeds market by **>= 15 points** and liquidity is adequate. For extreme mispricings, keep a stricter rule like the KB’s “price below 0.15 on near-certain bins.” **Confidence:** HIGH.  ([National Weather Service][12])

**Other domains with similar shape:** economics via BLS/FRED, esports via PandaScore, and finance/equity-linked markets via RTDS/Pyth. Polymarket RTDS now also offers equity prices sourced from Pyth, with the docs currently advertising the first 30 days free and then $99/month. **Confidence:** HIGH. ([Bureau of Labor Statistics][11])

**Capital:** **$2k-$20k** to start. **Confidence:** MEDIUM.

### 3.8 Copy-trading with smart automation

**Recommendation:** use copy-trading as a **signal overlay**, not a standalone strategy. Follow proven humans only when your lag-adjusted simulator says their edge survives your delay. **Confidence:** HIGH. 

**Leader selection rule:** require at least **6 months** of history, **300+ predictions** or significant realized volume, domain specialization, no single-event dependence, and positive alpha after a **30-120 second lag simulation**. Skip any leader whose top 10 trades explain more than **40%** of realized PnL. **Confidence:** MEDIUM.

**Execution rule:** do not mirror exits. Mirror entry only if the price has moved less than **3 points** since the leader filled; otherwise skip or fade. Set your own TP/stop. This matches the KB’s “we care about the entry” logic. **Confidence:** HIGH. 

## 4. Data Collection and Telemetry

### 4.1 Real-time market data

**Recommendation:** ingest all Polymarket book/trade events event-by-event, not at a sampled interval, then derive 100 ms, 1 s, and 1 min features downstream. **Confidence:** HIGH. ([Polymarket Documentation][3])

**Use this source stack:**

* Polymarket **market WS** for books and trade events,
* Polymarket **user WS** for order/fill activity,
* Polymarket **sports WS** for live game state,
* Polymarket **RTDS** for crypto/equity/reference streams,
* direct Binance/Coinbase/Chainlink/Pyth connections for redundancy.
  RTDS requires a `PING` every 5 seconds to stay alive. **Confidence:** HIGH. ([Polymarket Documentation][3])

**Retention:** keep **30-90 days** of raw deltas hot, **12-24 months** cold, and derived feature bars indefinitely. **Confidence:** HIGH.

**Storage format:** protobuf or msgpack on ingress, Parquet in the lake. **Confidence:** HIGH.

### 4.2 News and social data

**Recommendation:** store news as an event graph, not a text dump. Each item should carry `source`, `published_at`, `ingested_at`, `entities`, `market_candidates`, `confidence`, `revision_count`, and `official_confirmation_status`. **Confidence:** HIGH.

**Priority source order:**

1. official government or primary data feeds,
2. premium wire,
3. structured domain APIs,
4. curated social lists,
5. broad social scraping.
   This order minimizes hallucinated event timing and makes replay honest. **Confidence:** HIGH.

### 4.3 On-chain data

**Recommendation:** index Polygon events for fills, splits, merges, redeems, settlements, and wallet flows into a separate warehouse keyed by wallet and market. **Confidence:** HIGH. 

**Use cases:** whale tracking, maker/taker fingerprinting, settlement audits, capital-flow clustering, copy-trading lag studies, and postmortem analysis of hidden concentration. **Confidence:** HIGH.

### 4.4 Internal telemetry

**Recommendation:** every trade should generate three records:

* a **DecisionRecord**,
* an **ExecutionRecord**,
* an **OutcomeRecord**.
  Do not settle for a single fill log. **Confidence:** HIGH.

**Fields to store every time:** timestamp, strategy, prompt/model version, market state hash, evidence bundle, fair probability, expected edge, planned size, allowed size, final filled size, slippage, fees, maker/taker role, exit reason, realized PnL, and post-trade eval verdict. **Confidence:** HIGH.

**Agent telemetry:** store per-agent win rate, log growth contribution, prompt version, weight, failure clusters, and change history. This is straight from the KB’s strongest lessons: agents improve only if you can tell which ones are actually helping. **Confidence:** HIGH. 

### 4.5 Eval and training data

**Recommendation:** store structured decision traces, not unrestricted free-form “reasoning traces.” Keep the evidence, tool calls, outputs, risk checks, and final action. **Confidence:** HIGH.

**Reasoning:** you need reproducibility and auditability without turning the system into an unbounded dump of low-signal text. Sample full traces only for:

* biggest winners,
* biggest losers,
* all rejected-risk events,
* all promoted/reverted variants.
  **Confidence:** HIGH.

### 4.6 Storage architecture

**Recommendation:** use this stack:

* **Postgres/TimescaleDB** for positions, orders, features, and experiments,
* **Redis** for hot state and low-latency fanout,
* **object storage + Parquet** for raw lake and replay,
* **DuckDB** for research and replay analytics,
* **Grafana + OTEL-compatible logs/traces** for ops.
  **Confidence:** HIGH.

**Estimated monthly footprint:** targeted category coverage is roughly **100-400 GB/month** early; full multi-category raw books plus traces can become **1-3 TB/month**. **Confidence:** LOW.

## 5. Agentic Engineering Infrastructure

### 5.1 Build vs buy analysis [RESEARCH]

| Framework                                                             | Best use in this system                                               | Verdict                                                             |
| --------------------------------------------------------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------------- |
| ATLAS                                                                 | conceptual template for Darwinian prompt evolution and regime cohorts | **Borrow ideas, not the whole stack**                               |
| LangGraph                                                             | deterministic orchestration, checkpoints, pause/resume, durable state | **Best orchestration core**                                         |
| OpenAI Agents SDK                                                     | tracing, handoffs, evals, trace grading                               | **Best eval/agent observability layer**                             |
| AgentKit                                                              | onchain wallet/action tooling                                         | **Use only for wallet/action surfaces**                             |
| CrewAI                                                                | structured enterprise flows with crews inside flows                   | **Fine for offline research pipelines**                             |
| AutoGen / MAF                                                         | Microsoft ecosystem multi-agent apps                                  | **Avoid AutoGen for greenfield; MAF only if already in that stack** |
| OpenClaw                                                              | local-first personal agent runtime                                    | **Not a trading core**                                              |
| Polymarket/agents, agent-skills, Polysteer, ProbablyProfit, PredictOS | useful reference repos and prototyping ideas                          | **Reference, don’t trust as production core**                       |

**Recommendation:** build the production system as **custom core + LangGraph + trace/eval layer**, with optional AgentKit-style wallet tools where helpful. Do not anchor the trading core on OpenClaw, AutoGen, or a community bot framework. **Confidence:** HIGH. ([LangChain Docs][13])

**Reasoning:** LangGraph’s checkpointing and durable execution model is unusually well-matched to replayable, idempotent finance workflows. OpenAI’s current guidance also explicitly recommends maximizing a single capable agent with good tools before adding multi-agent complexity, and its current eval/trace stack is strong. CrewAI’s own docs say to start with a Flow in production and invoke a Crew only for a specific autonomous step, which is the right pattern for research tasks, not the live trading hot path. AutoGen’s own GitHub now says it is in maintenance mode and points new users to Microsoft Agent Framework. **Confidence:** HIGH. ([OpenAI][14])

**Claude Code / Codex / Cursor harness lesson [RESEARCH]:** the common 2026 pattern is plan -> execute -> verify in isolated sandboxes or worktrees, with hooks, permissions, traces, and resumable/background execution. That is exactly how the autoresearch lab should be built: ephemeral branch-per-variant sandboxes, reproducible mounts, mandatory tests, and no access to production secrets. **Confidence:** HIGH. ([Cursor][15])

### 5.2 Agent architecture

**Recommendation:** start with **12 agents**, not 25. Use a manager pattern with one CIO/allocator and structured handoffs. Expand only when failure analysis proves specialization is needed. **Confidence:** HIGH. ([OpenAI][14])

**My 12-agent design:**

1. Venue Health
2. Regime Detector
3. Sports Structural Bias
4. Weather/Data Edge
5. Macro Release
6. News Triage
7. Copy-Trade Scorer
8. Market Maker
9. Latency/Oracle Specialist
10. Dependency/Arb Quant
11. CRO / Adversarial Risk
12. CIO / Allocator

**Communication rule:** all non-CIO agents emit JSON `SignalCards`; only the CIO can emit `IntentCards`; only the risk gateway can emit executable orders. **Confidence:** HIGH.

### 5.3 Autoresearch loop implementation

**Recommendation:** use three candidate streams:

* **70%** directed improvements,
* **15%** random perturbations,
* **15%** from-scratch rewrites.
  The from-scratch bucket exists because the KB’s strongest single breakthrough came from ignoring the incumbent code entirely. **Confidence:** HIGH. 

**Worst-agent selection:** do not use raw rolling Sharpe for every agent. Use a class-aware score: for fast agents, net edge and live capture matter more; for event agents, Brier and settled ROI matter more; for risk agents, prevented-loss attribution and false-positive burden matter more. **Confidence:** HIGH.

**Promotion path:**

* replay pass,
* shadow-live pass,
* capped live pass,
* weekly promotion board.
  Every candidate gets auto-generated artifacts and a git branch. Keep or revert automatically. **Confidence:** HIGH.

**Spawning rule:** create a new specialist when the same blind spot appears **3+ times in 10 trading days** or **5+ times in 30 days** and can be attributed to missing domain knowledge rather than simple bad luck. **Confidence:** HIGH.

**Extinction rule:** retire an agent when it sits at minimum weight for **20 trading days** or fails **3 consecutive** review windows. **Confidence:** HIGH.

### 5.4 Multi-model strategy

**Recommendation:** yes, use multiple providers, but by role.

* one frontier model for long-form research and synthesis,
* one frontier model from a different provider for adversarial review,
* cheaper models for extraction/classification,
* zero models in the true latency hot path.
  **Confidence:** HIGH. 

**Reasoning:** Ryan Li’s cross-pollination result in the KB is real, but that belongs in the lab and in pre-trade research, not in a sub-second execution loop. Use multi-model disagreement as a red flag on high-stakes discretionary decisions, not as a habit on every trade. **Confidence:** HIGH. 

### 5.5 Regime detection and adaptation

**Recommendation:** model **Polymarket-specific regimes**, not just traditional macro regimes:

* high-vol crypto short-duration,
* sports pre-start,
* sports live-delay,
* scheduled release window,
* near-resolution squeeze,
* weekend thin-liquidity,
* crowding/reflexive copy-flow regime.
  **Confidence:** HIGH.

**Implementation:** combine simple thresholds with Bayesian online change-point detection or an HMM. Maintain separate cohorts per category and regime. In crisis or novel regimes, fall back to the safest pre-trained cohort rather than letting online evolution improvise. That is one of the biggest lessons from ATLAS’s PRISM results. **Confidence:** HIGH.  ([GitHub][5])

## 6. Skills and Plugins for the Agent System

### 6.1 Market interaction skills

**Recommendation:** expose market interaction as a narrow internal API:

* `get_market_state`
* `get_fee_rate`
* `get_positions`
* `create_limit_order`
* `cancel_order`
* `replace_quote`
* `redeem_positions`
* `heartbeat`
* `simulate_multileg`
* `submit_via_relayer`
  Do not expose raw exchange SDK objects to agents. **Confidence:** HIGH. ([Polymarket Documentation][1])

**Risk rule:** all sizing should be **0.10-0.25 Kelly** in early phases, with hard caps of:

* **5% NAV** per market,
* **15% NAV** per correlated cluster,
* **25% NAV** per strategy,
* **8% soft daily loss stop** only after maturity; use tighter pilot limits first.
  The KB’s 8% single-position / -20% daily / -40% total settings are sensible as outer bounds for a high-win-rate arb sleeve, not as universal day-one portfolio limits. **Confidence:** HIGH. 

### 6.2 Data retrieval skills

**Recommendation:** prioritize first-party and official data skills:

* Polymarket market/user/sports/RTDS,
* direct Binance/Coinbase price feeds,
* Chainlink Data Streams,
* NOAA/NWS,
* BLS/FRED,
* PandaScore,
* Polymarket market discovery/search.
  **Confidence:** HIGH. ([Polymarket Documentation][3])

**[RESEARCH] Current improvement:** Polymarket’s changelog added cursor-based `GET /markets/keyset` and `GET /events/keyset` endpoints on April 10, 2026. Use those instead of offset pagination for stable market discovery across a large venue. **Confidence:** HIGH. ([Polymarket Documentation][16])

### 6.3 Analysis skills

**Recommendation:** implement these as deterministic services where possible:

* Monte Carlo and stress simulation,
* favorite-bias detector,
* bookmaker-vs-market normalizer,
* Frank-Wolfe arbitrage engine,
* dependency detector,
* crowding detector,
* calibration tracker,
* sentiment/entity extractor.
  Use LLMs only where the input is semantic and the output is reviewable. **Confidence:** HIGH. 

### 6.4 Risk management skills

**Recommendation:** give the risk layer its own tool family:

* factor exposure calc,
* correlation matrix,
* liquidity haircut calc,
* VaR / Expected Shortfall,
* drawdown monitor,
* position concentration check,
* fee-aware edge threshold,
* stale-data detector.
  **Confidence:** HIGH. 

### 6.5 Autoresearch skills

**Recommendation:** agents should be able to:

* generate prompt/code variants,
* run replay suites,
* compare against frozen benchmarks,
* summarize deltas,
* commit/revert branches,
* update the internal KB with dead ends and learnings.
  **Confidence:** HIGH. 

### 6.6 Monitoring and alerting skills

**Recommendation:** alert on:

* stale core feeds,
* rate-limit pressure,
* slippage spike,
* unexpected maker/taker mix shift,
* signer anomaly,
* position mismatch,
* unresolved reconciliation,
* drawdown breach,
* unusual gas or relayer behavior,
* strategy stuck in retry loop.
  Use Telegram or Slack for pages and Grafana for dashboards. **Confidence:** HIGH.

## 7. Launch Plan and Phased Rollout

### 7.1 Phase 0: Infrastructure (Weeks 1-2)

**Recommendation:** do not trade yet. Build ingestion, replay, paper environment, reconciliation, and dashboards first. **Confidence:** HIGH.

**Exit criteria:**

* 7-day feed uptime **>99%**,
* no primary data gap **>5s**,
* replay reproducibility within **±1%** on fixed test suite,
* zero signer bypasses in simulated abuse tests,
* nightly accounting reconciliation closes.
  **Confidence:** HIGH.

### 7.2 Phase 1: Single-strategy proof (Weeks 3-6)

**Recommendation:** launch **favorite-longshot directional maker** in paper trading only. **Confidence:** HIGH. 

**Go/no-go metrics:**

* **200+** paper orders,
* **50+** settled events,
* win rate **>60%**,
* settled ROI **>3%**,
* maker ratio **>85%**,
* max drawdown **<10%**,
* zero risk limit breaches,
* edge not concentrated in one league/day.
  **Confidence:** HIGH.

### 7.3 Phase 2: Live with training wheels (Weeks 7-10)

**Recommendation:** deploy with **$500-$1,000** and **$1-$5** order sizes exactly as the prompt suggests, but with tighter portfolio stops than the KB’s arb-bot ceilings. **Confidence:** HIGH. 

**Live pilot limits:**

* per-market cap **2% NAV**,
* per-cluster cap **6% NAV**,
* soft daily stop **-3%**,
* hard daily kill **-5%**,
* total drawdown kill **-12%**.
  **Confidence:** HIGH.

**Exit criteria:**

* live net PnL positive over **20 trading days**,
* max drawdown **<8%**,
* manual interventions **<3/week**,
* maker ratio **>80%**,
* shadow/live slippage gap **<25%**.
  **Confidence:** HIGH.

### 7.4 Phase 3: Multi-strategy + autoresearch (Weeks 11-16)

**Recommendation:** add **weather/econ structured-data** and **copy-trading** next; only then layer in scheduled-news or market making. Turn on autoresearch first in replay and shadow, then allow tiny live challenger allocations. **Confidence:** HIGH.

**Capital split:**

* champion strategies **80%**,
* challengers **10%**,
* dry powder **10%**.
  **Confidence:** HIGH.

**Exit criteria:**

* each new sleeve clears its minimum sample,
* portfolio 30-day Sortino **>1.5**,
* no hidden concentration breaches,
* at least one promoted candidate survives live without hurting the frozen benchmark suite.
  **Confidence:** HIGH.

### 7.5 Phase 4: Full autonomy (Week 17+)

**Recommendation:** only claim “full autonomy” after **90 consecutive live days** without a severe operational incident. **Confidence:** HIGH.

**Requirements:**

* 60-day net Sortino **>2.0** or clear log-growth advantage vs benchmark,
* warm-failover drill success,
* signer rotation drill success,
* no unresolved audit/reconciliation issue older than **24h**,
* human review only weekly, not daily.
  **Confidence:** HIGH.

## 8. Additional Critical Topics

### 8.1 Legal and regulatory

**[RESEARCH] Recommendation:** build the system around a **venue-jurisdiction matrix**, not a single global assumption. The KB’s “not available to US residents” statement is no longer fully sufficient. As of today, the international platform still geoblocks the U.S. and many other countries, but Polymarket’s official site now says **Polymarket US** is a separate entity operated by **QCX LLC d/b/a Polymarket US**, a **CFTC-regulated Designated Contract Market**, and the U.S. app is being rolled out on a waitlist. Reuters also reported the CFTC-approved U.S. return path in September 2025 after the QCEX acquisition. **Confidence:** HIGH.  ([Polymarket][17])

**Operational implication:** international and U.S. Polymarket should be treated as **different venues** with different entities, wallets, compliance policies, and strategy toggles. Do not rely on VPN workarounds; Polymarket’s help center explicitly forbids using VPNs to bypass restrictions. **Confidence:** HIGH. ([Polymarket Help Center][4])

**Jurisdictions:** the international help center currently lists the U.S., UK, Australia, Germany, France, Italy, Poland, Singapore, Taiwan and others as blocked or restricted, with Ontario also restricted. So “viable jurisdiction” means a jurisdiction not on the current restricted list **plus** one where local counsel confirms your intended activity is lawful. **Confidence:** HIGH. ([Polymarket Help Center][4])

**Regulatory uncertainty:** the federal/state picture in the U.S. is still unstable. Reuters and AP both show active disputes over whether states can regulate prediction markets or whether the CFTC’s authority is exclusive. **Confidence:** HIGH. ([Reuters][18])

**Entity structure recommendation:** one operating entity per venue/jurisdiction, one treasury wallet policy per entity, and separate books from day one. I would not automate across venues until counsel signs off on the entity mapping. **Confidence:** MEDIUM.

**Tax recommendation:** because event contracts create high volumes of taxable lots and closes, maintain your own immutable fill ledger plus daily accounting snapshots. Polymarket’s Data API now exposes an accounting snapshot download endpoint, which is useful for reconciliation even if you do not rely on it as the sole source of truth. **Confidence:** HIGH. ([Polymarket Documentation][19])

### 8.2 Capital management

**Recommendation:** use four capital tiers:

* **$500-$1k** pilot,
* **$10k-$25k** serious single-strategy scale,
* **$50k-$150k** multi-strategy scale,
* **$100k-$500k+** heavy MM/arb research.
  **Confidence:** MEDIUM.

**Treasury rule:** keep only **10-20%** of deployable treasury or **two weeks of working capital**, whichever is lower, in the hot trading wallet. Sweep excess weekly. **Confidence:** HIGH.

**Compounding rule:** use **quarter-Kelly** until you have 90 live days and stable drawdown behavior; cap at **half-Kelly** even after maturity. **Confidence:** HIGH.

### 8.3 Security and operational risk

**Private key management. Recommendation:** use a dedicated signer service backed by cloud KMS/HSM or a hardware-secured signer. The private key should never live on research machines or agent sandboxes. **Confidence:** HIGH.

**Latency trade-off:** KMS/HSM-backed signing adds milliseconds, but that cost is acceptable for almost every strategy because the bigger risks are unauthorized action and key loss, not a few extra milliseconds. If you ever run a faster in-memory signer for a tiny latency sleeve, it should hold only a low-balance hot wallet and sit behind the same order proxy. **Confidence:** HIGH.

**API key policy:** separate dev/staging/prod keys. Rotate every **30 days** for trading, LLM, and data-provider keys, and immediately on any anomaly. Polymarket’s builder docs explicitly say secrets and passphrases are only shown once and should be stored securely, ideally in a secrets manager. **Confidence:** HIGH. ([Polymarket Documentation][20])

**Wallet architecture:** hot/cold split, automated sweeps, no shared wallets between environments, and no direct agent access to wallets. **Confidence:** HIGH.

**Agent sandboxing. Recommendation:** agents never place orders directly. They generate intents. A restricted API proxy enforces:

* market whitelist,
* max notional/order/day,
* price collars,
* correlation caps,
* venue permissions,
* fee-rate fetch,
* stale-feed veto,
* dry-run mode.
  **Confidence:** HIGH.

**Supply-chain defense:** cross-check critical prices across at least two sources before acting. For example, use direct Binance/Coinbase plus Polymarket RTDS or Chainlink where applicable. Validate schemas and timestamps, not just values. **Confidence:** HIGH. ([Polymarket Documentation][8])

**Network security:** admin access via WireGuard or equivalent, IP allowlists, no public write-capable admin UI, and read-only mirrored dashboards. **Confidence:** HIGH.

**Monitoring and incident response:** page on unauthorized signer use, unexpected position growth, API usage from unknown IPs, wallet-balance drift, and feed disagreement above threshold. Keep a circuit breaker that halts new orders instantly but still allows cancels and redemptions. **Confidence:** HIGH.

**Disaster recovery:** warm standby with replicated DB and object storage; target **RTO 15 minutes** and **RPO under 1 minute**. Store open positions, open orders, risk config, and agent weights in recoverable state, not in process memory. **Confidence:** HIGH.

**Audit trail:** append-only order-intent log, signed-order log, promotion/revert log, and incident log, all replicated off the primary trading host. **Confidence:** HIGH.

**OpSec:** assume competitors will reverse-engineer you from onchain behavior. The KB’s RN1 case is the right warning: do not publicize strategy wallets or infrastructure patterns. **Confidence:** HIGH. 

### 8.4 Edge decay and competitive dynamics

**Recommendation:** explicitly score each strategy on expected edge half-life.

* latency arb: **short**
* oracle arb: **short/medium**
* copy-trade: **short**
* generic news: **short/medium**
* structured-data weather/econ: **medium**
* sports favorite bias: **medium/long**
* directional maker with incentives: **medium**
* combinatorial arb: **persistent but capacity-limited**
  **Confidence:** MEDIUM. 

**Death-detection rule:** kill or downweight a sleeve if:

* benchmark-relative alpha is non-positive over the minimum sample,
* fill rate drops below **60%** of historical norm,
* realized slippage rises above **1.5x** model,
* lead/lag shrinks below **1.5x** your p95 internal latency,
* expected edge no longer clears costs by at least **2x**.
  **Confidence:** HIGH.

### 8.5 Soros reflexivity

**Recommendation:** implement reflexivity features only where they matter. On Polymarket, the most important loops are:

* **narrative -> flows**,
* **PnL -> behavior**,
* **market -> policy**.
  **Confidence:** HIGH. 

**Where strongest:** political, geopolitical, and copy-traded retail-heavy markets. It is less central for clean weather or short-duration reference-price markets, where external data dominates. **Confidence:** HIGH.

### 8.6 Simulation and synthetic training

**Recommendation:** build simulation for **risk testing and market-making policy stress tests**, not as the first source of alpha discovery. **Confidence:** HIGH. 

**Why:** synthetic environments transfer poorly unless calibrated on your own live microstructure data. Build them after at least **3 months** of live telemetry. Use them for queue-fill modeling, incident drills, and quote-policy tuning first. **Confidence:** HIGH.

### 8.7 Cost model

**Recommendation:** budget in three buckets: fixed infra, variable model/data spend, and trading costs. **Confidence:** HIGH.

**Fixed infra:**
Phase 1-2: **$300-$1,200/month**.
Phase 3+: **$1,500-$5,000/month**.
Resilient multi-region stack: **$2,000-$8,000/month**.
**Confidence:** LOW.

**Data:** Polymarket’s public market data is accessible inside official limits; RTDS equity pricing is currently advertised at **first 30 days free, then $99/month**; Chainlink Data Streams pricing depends on access pattern or sponsorship; premium wire/social feeds can dominate the whole budget. **Confidence:** HIGH. ([Polymarket Documentation][8])

**LLM spend:**
Pilot: **$200-$1,000/month**.
Moderate autoresearch: **$1,000-$5,000/month**.
Heavy swarm experimentation: **$5,000-$20,000+/month**.
**Confidence:** LOW.

**Trading fees [RESEARCH]:** current Polymarket docs matter a lot. Makers pay **0**. At 100 shares and a 50¢ price, taker fees are:

* **Crypto:** $1.80 on $50 of trade value,
* **Sports:** $0.75 on $50,
* **Finance/Politics/Mentions/Tech:** $1.00 on $50,
* **Economics/Culture/Weather/Other:** $1.25 on $50,
* **Geopolitics:** 0.
  This is why taker-heavy mid-book strategies are much harder now, and why maker-first sports and structural-bias systems are attractive. **Confidence:** HIGH. ([Polymarket Documentation][1])

**Net-positive threshold:** a lean system spending **$1.5k/month** all-in needs to make at least **$50/day net** just to be worth continuing; a more serious stack at **$5k-$10k/month** needs consistent four-figure weekly alpha. **Confidence:** MEDIUM.

### 8.8 Failure modes and kill conditions

**Top 10 failure modes I would harden first:**

1. **Stale core feed**
   Detection: primary feed gap > 2s fast sleeves / > 10s slow sleeves.
   Response: halt new orders, allow cancels only.

2. **Reference-source disagreement**
   Detection: two trusted sources differ beyond threshold.
   Response: freeze affected sleeve.

3. **Fee/rule change breaks economics**
   Detection: fee-rate or docs/changelog delta.
   Response: auto-run benchmark suite before re-enabling. **Confidence:** HIGH. ([Polymarket Documentation][1])

4. **Key compromise or signer anomaly**
   Detection: unknown IP, unexpected nonce use, off-policy signature.
   Response: global trading halt and rotation.

5. **Agent runaway / oversized intent**
   Detection: intent exceeds max notional or forbidden market.
   Response: reject intent, page operator.

6. **Hidden correlation blow-up**
   Detection: cluster exposure > cap or factor spike.
   Response: reduce all correlated sleeves.

7. **Backtest/live gap explosion**
   Detection: live slippage > 1.5x sim; fill rate collapse.
   Response: demote candidate or kill sleeve.

8. **API throttling / venue outage**
   Detection: sustained queued/throttled responses or stale user channel.
   Response: cancel stale resting orders if possible; halt routing. **Confidence:** HIGH. ([Polymarket Documentation][19])

9. **Settlement/oracle anomaly**
   Detection: resolution-source mismatch or disputed official source.
   Response: no new entries in affected market family.

10. **Position reconciliation mismatch**
    Detection: internal vs venue position delta > 1% NAV equivalent.
    Response: stop trading until books match.

### 8.9 Human-in-the-loop design

**Recommendation:** keep humans in the loop for:

* new strategy activation,
* risk-limit changes,
* venue/jurisdiction changes,
* signer/key changes,
* dispute/settlement anomalies,
* large capital step-ups.
  Take humans out of routine quoting, routine entries, routine exits, and nightly evaluation summaries. **Confidence:** HIGH.

### 8.10 Knowledge base integration

**Recommendation:** maintain an internal KB with five living sections:

* strategy cards,
* dead-end registry,
* incident postmortems,
* venue/rules changelog,
* market ontology and resolution-source library.
  **Confidence:** HIGH. 

**[RESEARCH] Practical addition:** ingest the official Polymarket changelog and docs diff automatically, because the current documentation is evolving quickly, including API pagination and fee handling details. **Confidence:** HIGH. ([Polymarket Documentation][16])

## Critical Path

**1. Decide the eval objective.**
Use **hard risk constraints + expected log growth as optimizer + Sortino as promotion gate**.
**Recommendation:** adopt that stack immediately.
**Confidence:** HIGH.

**2. Pick the first real strategy.**
Start with **sports favorite-longshot directional maker**.
**Recommendation:** do not start with latency arb or combinatorial arb.
**Confidence:** HIGH. 

**3. Lock the execution security model.**
Agents produce intents; only a **risk/signing proxy** can place orders.
**Recommendation:** make this non-negotiable before any live capital.
**Confidence:** HIGH.

**4. Choose the orchestration stack.**
Use **custom core + LangGraph + modern trace/eval tooling**.
**Recommendation:** avoid betting the core on OpenClaw, AutoGen, or a community bot repo.
**Confidence:** HIGH. ([LangChain Docs][13])

**5. Decide venue/jurisdiction architecture.**
Treat **Polymarket international** and **Polymarket US** as separate venues with separate compliance rules, entities, and wallets.
**Recommendation:** design the venue adapter and legal matrix before scaling beyond paper.
**Confidence:** HIGH. ([Polymarket][17])

* [Reuters](https://www.reuters.com/sustainability/boards-policy-regulation/polymarket-receives-green-signal-cftc-us-return-2025-09-03/?utm_source=chatgpt.com)
* [Reuters](https://www.reuters.com/world/us-judge-blocks-arizona-criminal-case-against-kalshi-cftcs-request-2026-04-10/?utm_source=chatgpt.com)
* [AP News](https://apnews.com/article/bf02dafc40758887b03b4e9fc8aac104?utm_source=chatgpt.com)

[1]: https://docs.polymarket.com/trading/fees "https://docs.polymarket.com/trading/fees"
[2]: https://docs.polymarket.com/concepts/order-lifecycle "https://docs.polymarket.com/concepts/order-lifecycle"
[3]: https://docs.polymarket.com/market-data/websocket/overview "https://docs.polymarket.com/market-data/websocket/overview"
[4]: https://help.polymarket.com/en/articles/13364163-geographic-restrictions "https://help.polymarket.com/en/articles/13364163-geographic-restrictions"
[5]: https://github.com/chrisworsey55/atlas-gic "https://github.com/chrisworsey55/atlas-gic"
[6]: https://developers.openai.com/api/docs/guides/agent-evals "https://developers.openai.com/api/docs/guides/agent-evals"
[7]: https://app.aave.com/reserve-overview/?marketName=proto_mainnet_v3&underlyingAsset=0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48 "https://app.aave.com/reserve-overview/?marketName=proto_mainnet_v3&underlyingAsset=0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48"
[8]: https://docs.polymarket.com/market-data/websocket/rtds "https://docs.polymarket.com/market-data/websocket/rtds"
[9]: https://docs.chain.link/data-streams "https://docs.chain.link/data-streams"
[10]: https://docs.polymarket.com/trading/orders/create "https://docs.polymarket.com/trading/orders/create"
[11]: https://www.bls.gov/bls/api_features.htm "https://www.bls.gov/bls/api_features.htm"
[12]: https://www.weather.gov/documentation/services-web-api "https://www.weather.gov/documentation/services-web-api"
[13]: https://docs.langchain.com/oss/python/langgraph/durable-execution "https://docs.langchain.com/oss/python/langgraph/durable-execution"
[14]: https://openai.com/business/guides-and-resources/a-practical-guide-to-building-ai-agents/ "https://openai.com/business/guides-and-resources/a-practical-guide-to-building-ai-agents/"
[15]: https://cursor.com/blog/agent-best-practices "https://cursor.com/blog/agent-best-practices"
[16]: https://docs.polymarket.com/changelog "https://docs.polymarket.com/changelog"
[17]: https://polymarket.com/ "https://polymarket.com/"
[18]: https://www.reuters.com/world/us-judge-blocks-arizona-criminal-case-against-kalshi-cftcs-request-2026-04-10/ "https://www.reuters.com/world/us-judge-blocks-arizona-criminal-case-against-kalshi-cftcs-request-2026-04-10/"
[19]: https://docs.polymarket.com/api-reference/rate-limits "https://docs.polymarket.com/api-reference/rate-limits"
[20]: https://docs.polymarket.com/builders/api-keys "https://docs.polymarket.com/builders/api-keys"
