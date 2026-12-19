---
title: "Data Infrastructure & Production Trading Systems"
type: wiki
tags: [data-pipeline, websocket, production-architecture, optimization-engine, infrastructure]
sources: [raw/RohOnChain-2017314080395296995.md, raw/gemchange_ltd-2027744530124951831.md, raw/Mikocrypto11-2127276086677700915.md, raw/runes_leo-2026824251165258235.md, raw/imanelose-2129578932076712101.md, raw/herman_m8-2130380787350466893.md, raw/0xvacola-2131284225462566914.md, raw/0xSurferX-2129593585817243716.md, raw/Mikocrypto11-2129091265736458549.md, raw/0xyanni-2132011540010463696.md, raw/0xvacola-2132905119939264668.md, raw/0xvacola-2132791282778898661.md, raw/0xvacola-2132402249582219712.md, raw/0xvacola-2133940757941665846.md, raw/0xhorizen-2132801001207783885.md, raw/JRabik-2133202902126641541.md, raw/Oliver_Asyou-2133781282945732940.md, raw/lo_tech-2133215088815353990.md, raw/herman_m8-2132225127739765163.md, raw/herman_m8-2132541132852576530.md, raw/herman_m8-2132942830003712487.md, raw/herman_m8-2133302499855479061.md, raw/herman_m8-2131858427744027080.md]
source_count: 23
last_compiled: 2026-12-19
---

# Data Infrastructure & Production Trading Systems

Building a profitable prediction market trading system requires not just correct math but production-grade infrastructure spanning real-time data ingestion, dependency detection, multi-layer optimization, and monitoring. This article synthesizes the data pipeline requirements from arbitrage execution research and the full production stack described for simulation-driven trading. [Source: RohOnChain-2017314080395296995.md; gemchange_ltd-2027744530124951831.md]

## WebSocket Data Feeds & Real-Time Ingestion

Both sources converge on the same foundational requirement: real-time WebSocket connections to the Polymarket CLOB API as the primary data source.

The arbitrage-focused system (RohOnChain) specifies the following real-time data pipeline:

```
WebSocket connection to Polymarket CLOB API
  +-- Order book updates (price/volume changes)
  +-- Trade execution feed (fills happening)
  +-- Market creation/settlement events
```

For historical analysis, the system connects to an Alchemy Polygon node API, querying events from contract `0x4D97DCd97eC945f40cF65F87097ACe5EA0476045` for three event types: OrderFilled (trades executed), PositionSplit (new tokens minted), and PositionsMerge (tokens burned). The research underlying this system analyzed 86 million transactions -- a volume that requires dedicated infrastructure, not ad hoc scripts. [Source: RohOnChain-2017314080395296995.md]

The simulation-driven production stack (gemchange_ltd) feeds its Layer 1, data ingestion, from three sources:

- **Source 1**: WebSocket feed from Polymarket CLOB API (real-time prices, volumes)
- **Source 2**: News and poll feeds, NLP-processed into probability signals
- **Source 3**: On-chain event data from Polygon

[Source: gemchange_ltd-2027744530124951831.md]

**Latency estimates from January 2026.** @RohOnChain put a retail trader's total at about 2,650 ms: 50 ms for the API call, 100 ms for matching, 2,000 ms for the Polygon block and 500 ms for propagation. The post gives a fast system about 2,040 ms and calls the 2,000 ms block unavoidable. It puts decision-to-mempool time, from the decision to the transaction waiting for a block, at 20-30 ms. Fast wallets are said to submit all legs of a trade within 30 ms, so that they confirm in the same block. [Source: RohOnChain-2017314080395296995.md]

These figures predate the matching engine of 14 December 2026. Newer measurements time matching and settlement separately, and put the average block at 1.50 seconds. [Source: 0xvacola-2131284225462566914.md; 0xvacola-2132905119939264668.md] See [Feeds, Settlement Lag and Stale Books](#feeds-settlement-lag-and-stale-books) below.

## Dependency Detection

For cross-market arbitrage, the system must identify which markets have logical dependencies. Manual analysis is impossible at scale: 305 US election markets produce 46,360 possible pairs to check. [Source: RohOnChain-2017314080395296995.md]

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

The LLM achieved 81.45% accuracy on complex multi-condition markets -- good enough for filtering candidates but requiring manual verification before committing capital to execution. [Source: RohOnChain-2017314080395296995.md]

## Multi-Layer Optimization Engine

The arbitrage system operates a three-layer optimization architecture:

**Layer 1 -- Simple LCMM constraints**: Fast linear programming relaxations checking basic constraints such as "sum of probabilities equals 1" and "if A implies B, then P(A) cannot exceed P(B)." Runs in milliseconds. Removes obvious mispricing. [Source: RohOnChain-2017314080395296995.md]

**Layer 2 -- Integer programming projection**: Frank-Wolfe algorithm with Gurobi IP solver. Key parameters from the research:
- Alpha = 0.9 (extract at least 90% of available arbitrage)
- Initial epsilon = 0.1 (10% contraction)
- Convergence threshold = 1e-6
- Time limit = 30 minutes (reduced as markets shrink)
- Typical iterations: 50 to 150
- Typical solve time per iteration: 1 to 30 seconds depending on market size

**Layer 3 -- Execution validation**: Before submitting orders, the system simulates fills against the current order book, checking: Is liquidity sufficient at these prices? What is expected slippage? What is guaranteed profit after slippage? Does profit exceed the minimum threshold ($0.05)? Only executes if all checks pass. [Source: RohOnChain-2017314080395296995.md]

## The Simulation-Driven Production Stack

The gemchange_ltd source describes a five-layer production architecture that integrates simulation models with live trading:

**Layer 1 -- Data Ingestion**: WebSocket feeds, NLP-processed news/polls, on-chain event data (as described above).

**Layer 2 -- Probability Engine**: Hierarchical Bayesian model (Stan/PyMC) producing state-level posteriors. Particle filter for real-time updating on new observations. Jump-diffusion SDE path simulation for risk management. An ensemble weighted average combines model outputs. [Source: gemchange_ltd-2027744530124951831.md]

**Layer 3 -- Dependency Modeling**: Vine copula for pairwise dependencies between contracts. Factor model for shared national/global risk factors. Tail dependence estimation via t-copula. Tail dependence is the probability of an extreme co-movement given that one contract hits an extreme. The post puts it at about 0.18, or 18%, with v=4 and rho=0.6, versus 0% under a Gaussian copula. [Source: gemchange_ltd-2027744530124951831.md]

**Compiler analysis.** The 0.18 does not follow from the post's own parameters. The standard t-copula formula, 2 × t₅(−√(5 × 0.4 / 1.6)), gives about 0.31, or 31%.

**Layer 4 -- Risk Management**: EVT-based VaR and Expected Shortfall. Reverse stress testing to identify worst-case scenarios. Correlation stress analysis (what if state correlations spike?). Liquidity risk via order book depth monitoring. [Source: gemchange_ltd-2027744530124951831.md]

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

For context on volume: the top arbitrageur made 4,049 transactions over one year, approximately 11 trades per day. This is not high-frequency in the traditional sense, but systematic and consistent. [Source: RohOnChain-2017314080395296995.md]

## Reverse-Engineering Other Wallets: Data Pitfalls

Two case studies in this knowledge base rebuild a wallet's strategy from public data, and each exposes a trap. In the RN1 study, Polymarket's Activity API did not distinguish maker from taker, which led the author to a "directional betting plus hedging" conclusion that on-chain trade data later overturned. [Source: runes_leo-2026824251165258235.md] The tennis study uses the Data API and reports three different gross PnL figures ($623,009, $623,621, and $628,160 as the sum of its own tables), and calls its two-sided reading a reconstruction. [Source: Mikocrypto11-2127276086677700915.md; image 2127276086677700915_1.png] The profile itself, shown in a video attached to that post, reports +$627,503 lifetime PnL and 10,913 markets traded. That matches the analysis's before-fees figures, not its net. A reader who checked the profile in the replies misread the 10,913 as a trade count and reported a conflict with the post's 309,918 trades. [Source: Mikocrypto11-2127276086677700915.md; image 2127276086677700915_0.jpg]

**Compiler analysis.** Practical checks before trusting such an analysis: reconcile table totals with the profile total, and check whether the profile figure is before or after fees. Read the profile's own labels (markets traded is not trades), establish the maker/taker split per leg, and confirm whether win rates mean held-to-settlement or closed-in-profit. See [Tennis In-Play Two-Sided Trading](tennis-in-play-two-sided-trading.md).

**Compiler analysis.** How far off can the totals be? Five of @herman_m8's one-page wallet notes from December 2026 give both the profile's trading profit and results for closed positions. For the sports wallet 0xB595…D5922 the two nearly agree. For the other four the gap is larger. The sums are computed here. For Quarrelsome-Branch, the note's tables cover word markets only, and the rest comes from a sentence in its text.

| Wallet | Trading profit on the profile | Sum of closed positions | Difference |
|---|---|---|---|
| 0xB595…D5922 | $457,441 | $456,104 | −$1,337 (0.3%) |
| completion | $524,116 | $512,936 | −$11,180 |
| LonnieHawkinss | $505,787 | $417,425 | −$88,362 |
| bipbipbop | $165,317 | about $118,200 | about −$47,100 |
| Quarrelsome-Branch | $124,928 | about $151,100 | about +$26,200 |

[Source: herman_m8-2131858427744027080.md; image 2131858427744027080_1.png; herman_m8-2132225127739765163.md; image 2132225127739765163_2.png; herman_m8-2132541132852576530.md; image 2132541132852576530_2.jpg; herman_m8-2132942830003712487.md; image 2132942830003712487_0.png; herman_m8-2133302499855479061.md; image 2133302499855479061_2.png]

**Compiler analysis.** The notes say that split and merged pairs of Yes and No are left out, and they count closed positions only. They do not explain the gaps. Gains on open positions cannot account for the two largest. The profiles show only $702 of open positions for LonnieHawkinss and $6,477 for bipbipbop, far less than the gaps. A return by price band from such a table describes the closed positions it counts. The notes do not say what share of all trading that is. The wallets are described in [Buying Nearly Decided Outcomes](buying-nearly-decided-outcomes.md), [Crypto Strike Markets](crypto-strike-markets.md), [In-Play Is Where Sports Flow and Maker Fills Are](in-play-sports-flow-and-maker-fills.md) and [Counting Markets: Posts and Spoken Words](counting-markets-posts-and-words.md). [Source: herman_m8-2132541132852576530.md; image 2132541132852576530_0.jpg; image 2132541132852576530_2.jpg; herman_m8-2132942830003712487.md; image 2132942830003712487_0.png; image 2132942830003712487_2.jpg]

**Three questions that a win rate hides.** @0xyanni asks of any wallet where the profit came from by entry price, how large one loss can be against one normal win, and how long positions are held. On one bot with a 100% win rate, the split showed that 82% of the profit came from 17 trades at about 2¢. [Source: 0xyanni-2132011540010463696.md] That wallet is described in [Buying Nearly Decided Outcomes](buying-nearly-decided-outcomes.md). The author says the public data API needs no key, but refuses requests that do not name a client program. The author also says the audit cannot show why a trade won, or what open positions will do. [Source: 0xyanni-2132011540010463696.md]

**Check who is losing.** @JRabik looked into a "100% win rate sports bot" said to have won all 553 of its bets, and traced the other side of its trades. [Source: JRabik-2133202902126641541.md; image 2133202902126641541_0.jpg]

| | Winning side | Losing side |
|---|---|---|
| Wallets | 4, each opened with $30 within four hours of each other | 2 |
| Record | 553 won, none lost | none of 271 won |
| Profit or loss | +$110,000 | −$118,000 |

All four winners cash out to one wallet. That wallet passes the money on, and minutes later it is back in a losing wallet. The author's reading is that one group runs both sides, so that the record works as advertising and the only real cost is Polymarket's fees. The author cannot prove who controls the wallets, and the post gives no addresses. [Source: JRabik-2133202902126641541.md]

**Compiler analysis.** The post says the sums close "to the dollar" and puts the fees at almost $9,000, but the rounded totals leave $8,000. Holding both sides of an uncertain match would also give each group some wins. A perfect split needs trades made once the result was known, or at prices arranged between the wallets. The post does not say which. The practical check is the same either way: see whether a wallet's profit comes from many traders or from a few that always lose to it.

## Position Sizing

The arbitrage system uses a modified Kelly criterion accounting for execution risk:

```
f = (b*p - q) / b * sqrt(p)
```

Where b = arbitrage profit percentage, p = probability of full execution (estimated from order book depth), q = 1 - p. Position size is capped at 50% of order book depth to avoid moving the market. [Source: RohOnChain-2017314080395296995.md]

## Execution Results

Total extracted from April 2024 to April 2025:
- Single condition arbitrage: $10,581,362
- Market rebalancing: $29,011,589
- Combinatorial (cross-market) arbitrage: $95,634
- **Total: $39,688,585**

Top 10 extractors took $8,127,849 (20.5% of total). The top single extractor earned $2,009,632 from 4,049 trades, averaging $496 profit per trade.

Execution success rates:
- Single condition arbitrage: 87% success rate. Failures attributed to liquidity (48%), price movement (31%), competition (21%).
- Combinatorial arbitrage: 45% success rate, with only 13 market pairs detected. Failures attributed to insufficient simultaneous liquidity (71%), speed competition (18%). The post does not explain the remaining 11%. Elsewhere it says 5 of the 13 pairs showed execution, which is 38%, and it does not reconcile the two figures.

[Source: RohOnChain-2017314080395296995.md]

## Telling Bots Apart from Their Trades

@imanelose's field guide sorts wallets by side, price, size and timing, and says about 300 fills are enough. [Source: imanelose-2129578932076712101.md; image 2129578932076712101_3.jpg]

| Type | Mark in the trade history |
|---|---|
| Latency sniper | bursts of taker buys between a Binance move and the Polymarket reprice |
| Pair arber | YES and NO bought in the same second at the same size, together under $1, then merged or redeemed for $1 |
| Market maker | sells as often as it buys; large volume, small net position |
| Endgame sweeper | buys at 97–99¢ shortly before resolution |
| Copy bot | one wallet's trades repeated after a near-constant delay |
| Reward farmer | large size near the midpoint, very few fills |

A reader adds a test for 5-minute Bitcoin markets: plot buys by seconds since the open. Snipers fire after sharp moves at any time, sweepers bunch in the last minute, and pair arbers hit both sides together. [Source: imanelose-2129578932076712101.md, reply by @Probcall]

**Compiler analysis.** Three wallets in this knowledge base would be misread by the "sells as often as it buys" mark. RN1 and the twins almach and bosona appear to make markets by buying both outcomes and holding to settlement. RN1 had no sells or merges in a 31-day window, and almach had no sells in its last 10,000 fills. For the twins, the quoting and the holding are the note author's reconstruction. Check both outcomes before ruling out a maker. [Source: in-play-sports-flow-and-maker-fills.md; outputs/explore-2026-12-04.md § 2.2; herman_m8-2130380787350466893.md; image 2130380787350466893_1.png]

**Profile volume is not dollars.** almach's profile shows 37.1M of volume, while the analysis attached to the same post counts $18.85M traded, about half. Returns on volume differ by the same factor. [Source: herman_m8-2130380787350466893.md; image 2130380787350466893_0.jpg; image 2130380787350466893_1.png]

## Feeds, Settlement Lag and Stale Books

Polymarket switched to a new matching engine, NEX, on 14 December 2026. What it did to prices and quotes is in [Short-Cycle Crypto Markets](short-cycle-crypto-markets.md). This section covers what it means for a bot's plumbing. Most figures come from one account, @0xvacola, recording in Dublin. [Source: 0xvacola-2132905119939264668.md]

**Matching and settlement are separate clocks.** In tests before its launch, the engine matched in about 8 to 15 ms, while on-chain settlement took about a second when quiet and 15 to 260 seconds under load. A later reply by the author gives a median of 0.35 seconds on quiet blocks. Shares cannot be sold until they settle. The balance endpoint shows settled shares only, so a bot that reads it after a fill can be wrong for minutes. [Source: 0xvacola-2131284225462566914.md] On the first day in production, the author's own fills took a median of 1.43 seconds from matched to confirmed. The number of fills is not given. [Source: 0xvacola-2132905119939264668.md] This updates the latency figures above, which treat a 2,000 ms block as the floor for the whole trade.

**The public feed can fall behind while the engine stays fast.** The websocket is the connection over which the venue pushes book changes and trades. On 15 December it ran late from 00:00 to 03:15 UTC. Over 43.1 million price updates up to 03:30, the median delay was 49 ms, but the slowest 5% took at least 4.3 seconds and the worst took 12.3. A bot without a delay check was trading on prices that were already gone. [Source: 0xvacola-2132791282778898661.md; image 2132791282778898661_0.png]

- **A second observer agrees, and saw it continue.** @aati707 says under 1% of updates were more than 250 ms late from 24 November to 13 December, and 14% to 28% from 14 December to the afternoon of 15 December. The feed backed up when one 5-minute market gave way to the next, by about 20 seconds at 13:30 UTC on 15 December and about 1.3 seconds at 14:30. Book snapshots requested directly (REST) stayed fresh, at about 20 ms. The same account says Polymarket set maintenance for the websocket load for 15:00 to 16:00 UTC that day. These figures do not cover what followed. [Source: 0xvacola-2132791282778898661.md, replies by @aati707]
- **It is slowest when it matters.** On the first day the median delay was 31 ms in quiet periods and 202 ms during Bitcoin jumps. [Source: 0xvacola-2132905119939264668.md; image 2132905119939264668_3.jpg]
- **It was still slow at times on 18 December.** In @Oliver_Asyou's test from Dublin, the slowest 10% of messages on the public feed took at least 492 ms. [Source: Oliver_Asyou-2133781282945732940.md; image 2133781282945732940_0.jpg] The same test over a private line is described below.

**Compiler analysis.** The post says the delay of the slowest 5% "stayed stuck" at 4.2 to 4.8 seconds. Its table shows that for 11 of the 13 quarter-hours. The other two were 3.2 and 2.1 seconds.

**Who causes the disconnects? The author's account changed.** On 14 December @0xvacola counted 45 disconnects with code 1013, "slow consumer", in 34 minutes, and blamed the recorder's own Python program for reading too slowly. [Source: 0xvacola-2132402249582219712.md] A day later the same code arrived with the text "server delivery lag, please reconnect". It also reached a separate program written in Rust, and the author blamed the venue. [Source: 0xvacola-2132791282778898661.md]

**Compiler analysis.** Both causes are possible, and the posts do not settle which explains the first 45.

**Check the data, not the connection.** Several readers of the fee post warn that the websocket closes after 24 hours and can also freeze without closing. They advise taking a fresh snapshot after a reconnect and comparing it with the local book before quoting. [Source: 0xSurferX-2129593585817243716.md, replies by @PinnFeed, @Probcall and @0xstackdev] @0xvacola's advice after the first week points the same way:

- Compare each message's arrival time with the venue's time stamp, and pull quotes when the difference passes a limit. The author uses one second. A healthy REST reply proves nothing about the websocket. [Source: 0xvacola-2133940757941665846.md]
- Follow at most 12 tokens per connection. One connection with 42 tokens was cut three times in 45 seconds. [Source: 0xvacola-2133940757941665846.md]
- Do not count on a second public connection during a venue-side delay, because both fall behind together. [Source: 0xvacola-2132791282778898661.md, reply by the author]

**What changed for existing bots.**

| When | Change | Source |
|---|---|---|
| Since NEX | A cancel-all request is answered only after every order is gone | 0xhorizen-2132801001207783885.md |
| Since NEX | Book messages carry `epoch` and `seq` numbers, which show when an update was missed | 0xhorizen-2132801001207783885.md |
| Since NEX | Trade messages carry no transaction hash, and 61.0% of Bitcoin trade messages come in same-millisecond bursts. The author counts fills from the `maker_orders` field instead of trade IDs | 0xvacola-2133940757941665846.md |
| Since NEX | The trade feed appears to print one line for each resting order filled, not one per incoming order. Trade counts and average trade sizes cannot be compared across 14 December without grouping the lines. The measurement is in [Short-Cycle Crypto Markets](short-cycle-crypto-markets.md) | lo_tech-2133215088815353990.md |
| 29 December | The book's `hash` field becomes empty, so it can no longer be used to check the local copy | 0xhorizen-2132801001207783885.md; 0xvacola-2133940757941665846.md |
| 29 December | Wallets that approved only part of their pUSD, the dollar token used to pay for orders, have orders rejected | 0xhorizen-2132801001207783885.md; 0xvacola-2133940757941665846.md |

The two rows for 29 December were announced but had not happened when the sources were saved. One trap is older: both engines publish every book change twice, once for Up and once mirrored for Down. Counting both doubles the depth. [Source: 0xvacola-2132905119939264668.md]

**Where the program runs.** The author says the engine is in London but blocks ordinary UK addresses, so Ireland is the nearest open region on that cloud provider. [Source: 0xvacola-2132791282778898661.md, reply by the author] Traders whom Polymarket approves can get closer:

| Access | Cancel or reply time |
|---|---|
| Public internet from Dublin | about 33 ms to cancel, 36 ms to place |
| Approved address in London | about 12 to 15 ms |
| Private line in London (AWS PrivateLink), by invitation | about 3 to 5 ms to cancel |
| Private line from Dublin (AWS PrivateLink), by application | about 12 ms for a test request |

[Source: 0xvacola-2132402249582219712.md, reply by the author; 0xvacola-2132905119939264668.md, reply by the author; Oliver_Asyou-2133781282945732940.md; image 2133781282945732940_0.jpg]

**The private line against the public route, from Dublin.** @Oliver_Asyou ran both from one machine on 18 December 2026. "Typical" is the median. "Slowest 1%" is the time that 99% of requests or messages beat. Times are in milliseconds. [Source: Oliver_Asyou-2133781282945732940.md; image 2133781282945732940_0.jpg]

| | Public, typical | Public, slowest 1% | Private, typical | Private, slowest 1% |
|---|---|---|---|---|
| Place-order request (200) | 23.6 | 30.4 | 12.2 | 14.5 |
| Cancel request (200) | 24.5 | 30.0 | 11.7 | 13.7 |
| Market feed delay (about 231,000 messages) | 10 | 1,170 | 9 | 41 |

- **The typical gain is small, and the gain in the slow moments is large.** The private line delivered the same feed message first 97.4% of the time, but usually by only 1.4 ms. In the slowest 1% of cases it led by more than 1.1 seconds. [Source: image 2133781282945732940_0.jpg]
- **No real order was sent.** The order and cancel requests were unsigned, and the venue refused them. The picture says they measure response time, "not order or cancel execution". The post's text does not mention this, and says a test with real orders comes next. [Source: Oliver_Asyou-2133781282945732940.md; image 2133781282945732940_0.jpg]
- **Opening a connection takes longer:** 39.4 ms against 28.8 ms, because the private line's encryption is set up in London. [Source: Oliver_Asyou-2133781282945732940.md; image 2133781282945732940_0.jpg]

**Compiler analysis.** The post does not say how long the feed test ran or whether it covered a busy period, so the slow figures may not describe other days. The 33 ms in the access table is another trader's figure for real cancels. It should not be set against the 24.5 ms for refused ones.

**Does the private line carry the market feed?** Two users differ. On 14 December @JakoftheShadows said their own feed still came over the public connection, and was not sure a private one existed. [Source: 0xvacola-2132402249582219712.md, reply by @JakoftheShadows] On 18 December @Oliver_Asyou reported the feed test above. [Source: Oliver_Asyou-2133781282945732940.md] Neither says whether something changed in between.

**Getting access also varies.** @Oliver_Asyou says approval took a few hours, but that London seems harder to get and the author's own request there has not been approved. The author is sure London would be faster than Ireland, without having tested it. [Source: Oliver_Asyou-2133781282945732940.md, replies by the author] A small trader says such access is hard to get. [Source: 0xvacola-2132905119939264668.md, reply by @xxxxxfwdf2f22f2]

**Open data.** `prediction-market-analysis` is described as one of the largest public data sets for Polymarket and Kalshi, with Parquet files and research scripts. It was not reviewed here. [Source: Mikocrypto11-2129091265736458549.md]

## Sources
- [raw/RohOnChain-2017314080395296995.md](../raw/RohOnChain-2017314080395296995.md) -- Data pipeline architecture, dependency detection via LLM, three-layer optimization engine, execution results, monitoring dashboard, and position sizing logic
- [raw/gemchange_ltd-2027744530124951831.md](../raw/gemchange_ltd-2027744530124951831.md) -- Five-layer production stack architecture (data ingestion through monitoring), probability engine components, vine copula dependency modeling, and risk management framework
- [raw/runes_leo-2026824251165258235.md](../raw/runes_leo-2026824251165258235.md) -- RN1 study, for the maker/taker limitation of the Activity API
- [raw/Mikocrypto11-2127276086677700915.md](../raw/Mikocrypto11-2127276086677700915.md) -- Example of a Data API wallet reconstruction and its reconciliation gaps
- [raw/imanelose-2129578932076712101.md](../raw/imanelose-2129578932076712101.md) -- Six bot types and their marks
- [raw/herman_m8-2130380787350466893.md](../raw/herman_m8-2130380787350466893.md) -- Profile volume against dollars traded
- [raw/0xvacola-2131284225462566914.md](../raw/0xvacola-2131284225462566914.md) -- Matching and settlement times
- [raw/0xSurferX-2129593585817243716.md](../raw/0xSurferX-2129593585817243716.md) -- Replies on websocket failures
- [raw/Mikocrypto11-2129091265736458549.md](../raw/Mikocrypto11-2129091265736458549.md) -- Open data set
- [raw/0xyanni-2132011540010463696.md](../raw/0xyanni-2132011540010463696.md) -- Three questions for auditing a wallet, and access to the public data API. The article carries a Polymarket referral link
- [raw/0xhorizen-2132801001207783885.md](../raw/0xhorizen-2132801001207783885.md) -- List of changes for bots since NEX and on 29 December
- [raw/0xvacola-2132402249582219712.md](../raw/0xvacola-2132402249582219712.md) -- First disconnect count; order and cancel times by type of access, in the replies
- [raw/0xvacola-2132791282778898661.md](../raw/0xvacola-2132791282778898661.md) -- The feed delay of 15 December, with a table by quarter-hour and a second observer in the replies
- [raw/0xvacola-2132905119939264668.md](../raw/0xvacola-2132905119939264668.md) -- Feed delay during jumps, settlement time, doubled book updates, access tiers
- [raw/0xvacola-2133940757941665846.md](../raw/0xvacola-2133940757941665846.md) -- What broke in the first week and the author's safeguards. The post promotes the author's own data and tool
- [raw/Oliver_Asyou-2133781282945732940.md](../raw/Oliver_Asyou-2133781282945732940.md) -- Private line against the public route from Dublin. The same table in English and Chinese
- [raw/JRabik-2133202902126641541.md](../raw/JRabik-2133202902126641541.md) -- Four wallets that never lost, and the two that lost to them
- [raw/lo_tech-2133215088815353990.md](../raw/lo_tech-2133215088815353990.md) -- How the trade feed counts trades since NEX
- [raw/herman_m8-2131858427744027080.md](../raw/herman_m8-2131858427744027080.md) -- Table totals that nearly match the profile, wallet 0xB595…D5922. The post's wallet link carries a referral code
- [raw/herman_m8-2132225127739765163.md](../raw/herman_m8-2132225127739765163.md) -- Table totals against the profile, wallet completion. The post's wallet link carries a referral code
- [raw/herman_m8-2132541132852576530.md](../raw/herman_m8-2132541132852576530.md) -- The same for LonnieHawkinss. The post's wallet link carries a referral code
- [raw/herman_m8-2132942830003712487.md](../raw/herman_m8-2132942830003712487.md) -- The same for bipbipbop. The post's wallet link carries a referral code
- [raw/herman_m8-2133302499855479061.md](../raw/herman_m8-2133302499855479061.md) -- The same for Quarrelsome-Branch. The post's wallet link carries a referral code

## Related
- [competitive-landscape-market-evolution.md](competitive-landscape-market-evolution.md) -- How institutional competition shapes what infrastructure is required to remain profitable
- [Tennis In-Play Two-Sided Trading](tennis-in-play-two-sided-trading.md) -- A wallet reverse-engineered from the Data API, with reconciliation gaps worth checking for
- [Maker Edge Map from the Public Tape](maker-edge-map-from-the-public-tape.md) -- Reading the v2 trade feed to the end, with the controls that must print first [Source: generated exploration 2026-12-04]
- [Order Caps Choose the Price Band](order-caps-choose-the-price-band.md) -- Position caps and the minimum order size together set a price ceiling [Source: generated exploration 2026-12-04]
- [Quoting Mechanics for a Polymarket Maker](quoting-mechanics-for-makers.md) -- The quoting loop this infrastructure serves
- [Short-Cycle Crypto Markets](short-cycle-crypto-markets.md) -- Feed timing measured for the new matching engine
- [Latency Arbitrage Bots on Polymarket](latency-arbitrage-bots.md) -- The speed strategies this infrastructure serves
- [Buying Nearly Decided Outcomes](buying-nearly-decided-outcomes.md) -- What the endgame sweeper earns and risks
- [Crypto Strike Markets: Above, Touch and Range Contracts](crypto-strike-markets.md) -- One of the wallets whose tables are checked here
- [Counting Markets: Posts and Spoken Words](counting-markets-posts-and-words.md) -- Two more of those wallets

## Open Questions
- What is the optimal infrastructure cost budget for a production system targeting combinatorial arbitrage, given the 45% execution success rate?
- How does the LLM-based dependency detection (81.45% accuracy) compare to purely rule-based approaches in terms of false positive rates and capital risk?
- What is the minimum capital threshold at which the modified Kelly criterion produces viable position sizes after slippage and gas costs?
- How frequently does the particle filter probability engine disagree with raw market prices, and what is the P&L attribution to the filtering layer specifically?
- How long is settlement lag on the new engine under heavy load, and which endpoint shows unsettled fills?
- The public feed was still slow at times on 18 December. Do the delays still come when 5-minute markets change over?
- How fast are real orders and cancels over the private line from Dublin?
