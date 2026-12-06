---
title: "Data Infrastructure & Production Trading Systems"
type: wiki
tags: [data-pipeline, websocket, production-architecture, optimization-engine, infrastructure]
sources: [raw/RohOnChain-2017314080395296995.md, raw/gemchange_ltd-2027744530124951831.md, raw/Mikocrypto11-2127276086677700915.md, raw/runes_leo-2026824251165258235.md]
source_count: 4
last_compiled: 2026-04-12
---

# Data Infrastructure & Production Trading Systems

Building a profitable prediction market trading system requires not just correct math but production-grade infrastructure spanning real-time data ingestion, dependency detection, multi-layer optimization, and monitoring. This article synthesizes the data pipeline requirements from arbitrage execution research and the full production stack described for simulation-driven trading.

## WebSocket Data Feeds & Real-Time Ingestion

Both sources converge on the same foundational requirement: real-time WebSocket connections to the Polymarket CLOB API as the primary data source.

The arbitrage-focused system (RohOnChain) specifies the following real-time data pipeline:

```
WebSocket connection to Polymarket CLOB API
  +-- Order book updates (price/volume changes)
  +-- Trade execution feed (fills happening)
  +-- Market creation/settlement events
```

For historical analysis, the system connects to an Alchemy Polygon node API, querying events from contract `0x4D97DCd97eC945f40cF65F87097ACe5EA0476045` for three event types: OrderFilled (trades executed), PositionSplit (new tokens minted), and PositionsMerge (tokens burned). The research underlying this system analyzed 86 million transactions -- a volume that requires dedicated infrastructure, not ad hoc scripts.

The simulation-driven production stack (gemchange_ltd) defines a three-source ingestion layer:

- **Layer 1 source**: WebSocket feed from Polymarket CLOB API (real-time prices, volumes)
- **Layer 2 source**: News and poll feeds, NLP-processed into probability signals
- **Layer 3 source**: On-chain event data from Polygon

The latency hierarchy matters. A retail trader polling the Polymarket API faces approximately 2,650ms total round-trip (50ms API call + 100ms matching + 2,000ms block time + 500ms propagation). A sophisticated system using WebSocket push, pre-calculated decisions, and direct RPC submission achieves approximately 2,040ms -- with the irreducible 2,000ms Polygon block time as the floor. The decision-to-mempool time for fast systems is 20-30ms, and they submit all position legs within 30ms to confirm everything in the same block.

## Dependency Detection

For cross-market arbitrage, the system must identify which markets have logical dependencies. Manual analysis is impossible at scale: 305 US election markets produce 46,360 possible pairs to check.

The approach documented by RohOnChain uses **DeepSeek-R1-Distill-Qwen-32B** with prompt engineering:

- **Input**: Two markets with their condition descriptions
- **Output**: JSON of valid outcome combinations

Validation checks applied:
1. Does each market have exactly one TRUE condition per outcome?
2. Are there fewer valid combinations than n x m (indicating a dependency exists)?
3. Do dependent subsets satisfy arbitrage conditions?

Results on US election markets:
- 40,057 independent pairs (no arbitrage possible)
- 1,576 dependent pairs (potential arbitrage)
- 374 satisfied strict combinatorial conditions
- **13 manually verified as exploitable**

The LLM achieved 81.45% accuracy on complex multi-condition markets -- good enough for filtering candidates but requiring manual verification before committing capital to execution.

## Multi-Layer Optimization Engine

The arbitrage system operates a three-layer optimization architecture:

**Layer 1 -- Simple LCMM constraints**: Fast linear programming relaxations checking basic constraints such as "sum of probabilities equals 1" and "if A implies B, then P(A) cannot exceed P(B)." Runs in milliseconds. Removes obvious mispricing.

**Layer 2 -- Integer programming projection**: Frank-Wolfe algorithm with Gurobi IP solver. Key parameters from the research:
- Alpha = 0.9 (extract at least 90% of available arbitrage)
- Initial epsilon = 0.1 (10% contraction)
- Convergence threshold = 1e-6
- Time limit = 30 minutes (reduced as markets shrink)
- Typical iterations: 50 to 150
- Typical solve time per iteration: 1 to 30 seconds depending on market size

**Layer 3 -- Execution validation**: Before submitting orders, the system simulates fills against the current order book, checking: Is liquidity sufficient at these prices? What is expected slippage? What is guaranteed profit after slippage? Does profit exceed the minimum threshold ($0.05)? Only executes if all checks pass.

## The Simulation-Driven Production Stack

The gemchange_ltd source describes a five-layer production architecture that integrates simulation models with live trading:

**Layer 1 -- Data Ingestion**: WebSocket feeds, NLP-processed news/polls, on-chain event data (as described above).

**Layer 2 -- Probability Engine**: Hierarchical Bayesian model (Stan/PyMC) producing state-level posteriors. Particle filter for real-time updating on new observations. Jump-diffusion SDE path simulation for risk management. An ensemble weighted average combines model outputs.

**Layer 3 -- Dependency Modeling**: Vine copula for pairwise dependencies between contracts. Factor model for shared national/global risk factors. Tail dependence estimation via t-copula (with v=4 and rho=0.6, tail dependence is approximately 0.18 -- an 18% probability of extreme co-movement given one contract hits an extreme, versus 0% under a Gaussian copula).

**Layer 4 -- Risk Management**: EVT-based VaR and Expected Shortfall. Reverse stress testing to identify worst-case scenarios. Correlation stress analysis (what if state correlations spike?). Liquidity risk via order book depth monitoring.

**Layer 5 -- Monitoring**: Brier score tracking for calibration. P&L attribution by model component. Drawdown alerts. Model drift detection.

## Production Monitoring & Alerting

The arbitrage system tracks in real-time:
- Opportunities detected per minute
- Opportunities executed per minute
- Execution success rate
- Total profit (running sum)
- Current drawdown percentage
- Average latency (detection to submission)

Alert thresholds: drawdown exceeds 15%, execution rate drops below 30%, IP solver timeouts increase, order fill failures spike.

For context on volume: the top arbitrageur made 4,049 transactions over one year, approximately 11 trades per day. This is not high-frequency in the traditional sense, but systematic and consistent.

## Reverse-Engineering Other Wallets: Data Pitfalls

Two case studies in this knowledge base rebuild a wallet's strategy from public data, and each exposes a trap. In the RN1 study, Polymarket's Activity API did not distinguish maker from taker, which led the author to a "directional betting plus hedging" conclusion that on-chain trade data later overturned. [Source: runes_leo-2026824251165258235.md] The tennis study uses the Data API and reports three different gross PnL figures ($623,009, $623,621, and $628,160 as the sum of its own tables), and calls its two-sided reading a reconstruction. [Source: Mikocrypto11-2127276086677700915.md; image 2127276086677700915_1.png] The profile itself, shown in a video attached to that post, reports +$627,503 lifetime PnL and 10,913 markets traded. That matches the analysis's before-fees figures, not its net. A reader who checked the profile in the replies misread the 10,913 as a trade count and reported a conflict with the post's 309,918 trades. [Source: Mikocrypto11-2127276086677700915.md; image 2127276086677700915_0.jpg]

Practical checks before trusting such an analysis: reconcile table totals with the profile total, and check whether the profile figure is before or after fees. Read the profile's own labels (markets traded is not trades), establish the maker/taker split per leg, and confirm whether win rates mean held-to-settlement or closed-in-profit. See [Tennis In-Play Two-Sided Trading](tennis-in-play-two-sided-trading.md).

## Position Sizing

The arbitrage system uses a modified Kelly criterion accounting for execution risk:

```
f = (b*p - q) / b * sqrt(p)
```

Where b = arbitrage profit percentage, p = probability of full execution (estimated from order book depth), q = 1 - p. Position size is capped at 50% of order book depth to avoid moving the market.

## Execution Results

Total extracted from April 2024 to April 2025:
- Single condition arbitrage: $10,581,362
- Market rebalancing: $29,011,589
- Combinatorial (cross-market) arbitrage: $95,634
- **Total: $39,688,585**

Top 10 extractors took $8,127,849 (20.5% of total). The top single extractor earned $2,009,632 from 4,049 trades, averaging $496 profit per trade.

Execution success rates:
- Single condition arbitrage: 87% success rate. Failures attributed to liquidity (48%), price movement (31%), competition (21%).
- Combinatorial arbitrage: 45% success rate. Failures attributed to insufficient simultaneous liquidity (71%), speed competition (18%).

## Sources
- [raw/RohOnChain-2017314080395296995.md](../raw/RohOnChain-2017314080395296995.md) -- Data pipeline architecture, dependency detection via LLM, three-layer optimization engine, execution results, monitoring dashboard, and position sizing logic
- [raw/gemchange_ltd-2027744530124951831.md](../raw/gemchange_ltd-2027744530124951831.md) -- Five-layer production stack architecture (data ingestion through monitoring), probability engine components, vine copula dependency modeling, and risk management framework
- [raw/runes_leo-2026824251165258235.md](../raw/runes_leo-2026824251165258235.md) -- RN1 study, for the maker/taker limitation of the Activity API
- [raw/Mikocrypto11-2127276086677700915.md](../raw/Mikocrypto11-2127276086677700915.md) -- Example of a Data API wallet reconstruction and its reconciliation gaps

## Related
- [competitive-landscape-market-evolution.md](competitive-landscape-market-evolution.md) -- How institutional competition shapes what infrastructure is required to remain profitable
- [Tennis In-Play Two-Sided Trading](tennis-in-play-two-sided-trading.md) -- A wallet reverse-engineered from the Data API, with reconciliation gaps worth checking for
- [Maker Edge Map from the Public Tape](maker-edge-map-from-the-public-tape.md) -- Reading the v2 trade feed to the end, with the controls that must print first [Source: generated exploration 2026-12-04]
- [Order Caps Choose the Price Band](order-caps-choose-the-price-band.md) -- Position caps and the minimum order size together set a price ceiling [Source: generated exploration 2026-12-04]

## Open Questions
- What is the optimal infrastructure cost budget for a production system targeting combinatorial arbitrage, given the 45% execution success rate?
- How does the LLM-based dependency detection (81.45% accuracy) compare to purely rule-based approaches in terms of false positive rates and capital risk?
- What is the minimum capital threshold at which the modified Kelly criterion produces viable position sizes after slippage and gas costs?
- How frequently does the particle filter probability engine disagree with raw market prices, and what is the P&L attribution to the filtering layer specifically?
