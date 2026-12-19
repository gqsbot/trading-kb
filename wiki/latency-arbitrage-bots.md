---
title: "Latency Arbitrage Bots on Polymarket"
type: wiki
tags: [arbitrage, bots, polymarket, latency, claude, risk-management, kelly-criterion]
sources: [raw/0x_Discover-2039266206377488463.md, raw/Mikocrypto11-2127276086677700915.md, raw/0xvacola-2131284225462566914.md, raw/0xSurferX-2129593585817243716.md, raw/WildTraderB-2128757612770710011.md, raw/WildTraderB-2130564493252215112.md, raw/RohOnChain-2115480282577117588.md, raw/imanelose-2129578932076712101.md, raw/0xvacola-2133102595803611481.md, raw/0xhorizen-2132801001207783885.md, raw/0xvacola-2132402249582219712.md, raw/0xvacola-2132905119939264668.md, raw/fahadacheemaa-2133481131869646989.md]
source_count: 13
last_compiled: 2026-12-19
---

# Latency Arbitrage Bots on Polymarket

The wallet 0x8dxd turned $313 into $2,382,780 over 4 months (December 2025 to April 2026) by running a Claude-powered latency arbitrage bot on Polymarket's short-duration BTC/ETH contracts. The bot exploited the lag between centralized exchange price updates and Polymarket contract pricing, executing 26,738 trades at a 98% win rate. This article covers the mechanism, the four bot strategy types in the ecosystem, and the practical implementation details.

## The Core Mechanism

Polymarket's short-duration crypto contracts (5-minute and 15-minute BTC/ETH up/down questions) have a structural vulnerability: Polymarket updates prices slower than the underlying asset moves on Binance/Coinbase.

**How a single trade works:**
1. A new 15-minute BTC contract opens at ~50/50 odds
2. 10 minutes in, BTC drops 0.6% on Binance in 30 seconds
3. The "real" probability of the down outcome is now ~78%, but Polymarket still shows ~54%
4. The bot (monitoring Binance WebSocket with <50ms latency) detects a 24-point edge
5. Bot sizes position via Kelly Criterion, executes via CLOB API
6. Within 2-3 seconds, other participants correct Polymarket's odds
7. Bot either exits for immediate repricing profit or holds to resolution

**Why the lag exists:** Polymarket uses a CLOB model where prices update only when orders are placed and matched. Unlike a centralized exchange with a dedicated market-making desk, there's a structural delay between off-platform price moves and on-platform order flow.

**Lag compression timeline:**
- 2024: ~12 seconds average lag
- Q1 2026: ~2.7 seconds average lag
- Trend: continuing to compress as more bots enter

Even 2.7 seconds is an eternity for a machine. The bot executes in under 100ms.

## Four Bot Strategy Types

The broader ecosystem of Claude-powered Polymarket bots uses four distinct strategies:

### 1. Latency Arbitrage (Win Rate: 85-98%)
What 0x8dxd ran. Monitor real-time CEX price feeds via WebSocket. When Polymarket odds diverge from implied probability by 3-5%+, buy the correct side. No forecasting, no model, no sentiment. Pure speed advantage. **Risk:** window continues compressing, eventually uneconomical for smaller operators.

### 2. Oracle Arbitrage (Win Rate: 78-85%)
Chainlink and other oracle networks publish on-chain price feeds used for settlement. When the oracle feed diverges from Polymarket's implied prices, the settlement direction is known with near-certainty. Fewer opportunities than latency arb, but higher certainty per trade.

### 3. News-Driven Trading (Win Rate: 60-75%)
Claude ingests real-time news (Fed statements, government filings, on-chain data) and assesses probability impact on open contracts before retail traders can read headlines and react. Lower win rate due to interpretation uncertainty, but works across all market categories (not just crypto).

### 4. Market Making (Return: 2-5%/month)
Simultaneous buy/sell orders on both sides, capturing bid-ask spread without directional exposure. Most consistent strategy. Risk: inventory accumulation if market moves sharply one-directional. Best on high-liquidity markets (>$50K).

### A Related Variant: Two-Sided In-Play Trading

@Mikocrypto11 compares an in-play tennis bot to two-sided arbitrage in short-cycle BTC markets: instead of a lagging CEX price, it uses score-driven price swings to build both sides in stages. It is speed-bound too, with a window described as one service game. Unlike latency arbitrage, the first leg is exposed until the second fills, and 61% of its two-sided matches ended at a pair cost of $1 or more. [Source: Mikocrypto11-2127276086677700915.md; image 2127276086677700915_1.png] Replies under the post push it closer to latency trading. One reader wrote that the bot makes its money by moving first in-play on very fast live feeds, and the author agreed that "faster speed means faster entry". Another reader described its $312K of taker fees as "latency sniping" of stale prices. Both are readers' claims, not checked against the wallet's fills. [Source: Mikocrypto11-2127276086677700915.md] See [Tennis In-Play Two-Sided Trading](tennis-in-play-two-sided-trading.md).

## The 0x8dxd Timeline

| Date | Event | Balance |
|---|---|---|
| Dec 2025 | Bot launches, small positions | $313 |
| Jan 6, 2026 | Finbold reports, crypto Twitter erupts | ~$438,000 |
| Mar 10, 2026 | Claude vs OpenClaw experiment: Claude +1,322%, OpenClaw liquidated | $1,000 → $14,216 |
| Mar 16, 2026 | NBA swarm model hits Polymarket | +$1.49M |
| Apr 2026 | Final verified balance | $2,382,780 |

26,738 trades over 4 months, averaging 200-500 trades/day.

## Claude vs OpenClaw: Risk Management Gap

A controlled March 2026 experiment ran identical conditions: $1,000 starting capital, 48 hours, same market. Claude-powered bot returned +1,322%. OpenClaw-powered bot was fully liquidated.

The gap was entirely in risk management quality:
- Claude generated more defensive edge cases and conservative default parameters
- OpenClaw overlevered into a losing sequence it couldn't recover from
- Claude's code included Kelly-fraction position sizing and drawdown protection
- The experiment reached 1.2M views on X

## Human vs Bot Performance

Data from comparable latency arbitrage approaches on the same markets:
- **Bots:** ~$206,000 generated
- **Humans (same strategy):** ~$100,000 generated
- **Gap: 2x**, not from better forecasting but from execution

Four systematic human errors bots don't make:
1. **Late entries:** By the time a human identifies the lag, verifies, and places the trade, the window has closed
2. **Inconsistent sizing:** Humans oversize when "confident," undersize when uncertain (opposite of Kelly)
3. **Fatigue:** Decision quality degrades over 8+ hours; bots make the same decision at hour 72
4. **Drawdown psychology:** Humans panic-quit or tilt-double after losses; bots with kill switches do neither

## Risk Management Parameters

The 0x8dxd-style configuration (from reverse-engineered analysis):
- **Max single position:** 8% of total portfolio
- **Daily loss limit:** -20% (automatic halt)
- **Total drawdown kill switch:** -40%
- **Minimum market liquidity:** >$50,000
- **Paper trading minimum:** 200+ completed trades, >70% win rate before going live
- **Telegram alerts:** on every threshold breach

## Risks and Limitations

**Edge compression (existential):** The 12s → 2.7s trend doesn't reverse. At some point (<0.5s), the strategy stops working for anyone without co-located infrastructure. Treat latency arbitrage as a time-limited business.

**Rule changes:** Polymarket can change contract mechanics, settlement rules, or API terms at any time, invalidating models overnight.

**Risk management bugs:** A strategy with 98% win rate but a position sizing bug that allows 80% portfolio exposure will blow up on the inevitable losing trade. This is the most dangerous failure mode.

**Cost:** The strategy requires continuous WebSocket connections to both Binance and Polymarket, plus API calls. Not free infrastructure.

## What Has Changed Since (December 2026)

The 0x8dxd record above ends in April 2026. Sources from October to December 2026 describe a different market.

| Then | Now | Source |
|---|---|---|
| One closing price decides the market | 5- and 15-minute crypto markets settle on a 60-second average, since 14 August 2026 according to one author | 0xvacola-2131284225462566914.md; 0xvacola-2133102595803611481.md |
| Taker fees not discussed | Taker rate 0.05 on BTC 5- and 15-minute markets, after 0.07 until 20 November | 0xSurferX-2129593585817243716.md |
| 2 to 3 seconds before the odds correct | In one author's 8-day simulated test of a momentum strategy, the price moved 1.48¢ on average in the first second after a signal, more than the strategy's 1.02¢ edge on paper | WildTraderB-2130564493252215112.md; image 2130564493252215112_2.jpg |
| Takers race each other | Crypto takers are held 150 ms. The new engine of 14 December kept the same delay, according to one author, and a cut to 100 ms was scheduled for 18 December. Two traders report cancelling in about 5 ms (private line) and 33 ms (public internet) | 0xhorizen-2132801001207783885.md; 0xvacola-2132402249582219712.md, replies |

**One taker's account of the new engine.** A reader says a bot that had turned $10 into over $20,000 then lost all its accounts after the change. Eight of nine orders were rejected, and the one that filled was slow. None of this was verified. @0xvacola answered that such a bot races makers who can cancel in under 5 ms, and that the order that does fill is usually a bad one. [Source: 0xvacola-2132905119939264668.md, replies by @xxxxxfwdf2f22f2 and the author] How fast quotes disappear after a price jump is measured in [Short-Cycle Crypto Markets](short-cycle-crypto-markets.md).

**Independent attempts failed at small size.** @WildTraderB rented servers in Amsterdam, Singapore and Tokyo and rebuilt the momentum-after-Binance strategy. It made +$228 in 8 days of simulated forward trading, with an interval that includes zero. A stricter retest lost $282.96 over 1,262 trades. [Source: WildTraderB-2128757612770710011.md; WildTraderB-2130564493252215112.md]

**No lag on Kalshi's longer markets, in one test.** @fahadacheemaa looked for a delay between Binance and Kalshi's hourly and daily crypto markets and found that prices match within the same second. The post gives no data for this. [Source: fahadacheemaa-2133481131869646989.md] The bot behind the test is described in [Crypto Strike Markets](crypto-strike-markets.md).

**A high win rate is not an edge.** Buying at 99¢ pays only if fewer than 1% of outcomes flip. One wallet stayed under that line on its own trades, and a replay of them from public data did not. [Source: WildTraderB-2128757612770710011.md; image 2128757612770710011_3.jpg] The figures, with two more wallets, are in [Buying Nearly Decided Outcomes](buying-nearly-decided-outcomes.md). The 85–98% win rates quoted above need the same test: win rate against price paid.

**The newer promotional version** of this strategy, a one-prompt bot for 5-minute markets, is compared with the measurements in [Short-Cycle Crypto Markets](short-cycle-crypto-markets.md). Several of its 55 replies make the same objections: the side that fills is the losing one, and the settlement average removes much of the lag trade. [Source: RohOnChain-2115480282577117588.md]

A longer list of bot types, with the marks each leaves in its trade history, is in [Data Infrastructure & Production Trading Systems](data-infrastructure-production-systems.md). [Source: imanelose-2129578932076712101.md]

## Sources

- [raw/0x_Discover-2039266206377488463.md](../raw/0x_Discover-2039266206377488463.md) — Complete guide to the 0x8dxd arbitrage bot: mechanism, 4 strategy types, timeline, Claude vs OpenClaw comparison, human vs bot data, build guide, and risk assessment
- [raw/Mikocrypto11-2127276086677700915.md](../raw/Mikocrypto11-2127276086677700915.md) -- In-play tennis bot, compared by its author with BTC short-cycle two-sided arbitrage
- [raw/0xvacola-2131284225462566914.md](../raw/0xvacola-2131284225462566914.md) -- Settlement on a 60-second average
- [raw/0xvacola-2133102595803611481.md](../raw/0xvacola-2133102595803611481.md) -- Date of the settlement change
- [raw/0xhorizen-2132801001207783885.md](../raw/0xhorizen-2132801001207783885.md) -- The taker hold at launch and its planned cut
- [raw/0xvacola-2132402249582219712.md](../raw/0xvacola-2132402249582219712.md) -- Cancel times after launch, in the replies
- [raw/0xvacola-2132905119939264668.md](../raw/0xvacola-2132905119939264668.md) -- A taker's account of the change, in the replies
- [raw/0xSurferX-2129593585817243716.md](../raw/0xSurferX-2129593585817243716.md) -- Fee change
- [raw/WildTraderB-2128757612770710011.md](../raw/WildTraderB-2128757612770710011.md) -- Failed replications and the 99¢ replay
- [raw/WildTraderB-2130564493252215112.md](../raw/WildTraderB-2130564493252215112.md) -- Momentum strategy: final figures
- [raw/RohOnChain-2115480282577117588.md](../raw/RohOnChain-2115480282577117588.md) -- Promotional playbook for 5-minute markets, with skeptical replies
- [raw/imanelose-2129578932076712101.md](../raw/imanelose-2129578932076712101.md) -- Six bot types
- [raw/fahadacheemaa-2133481131869646989.md](../raw/fahadacheemaa-2133481131869646989.md) -- No lag found between Binance and Kalshi

## Related

- [Arbitrage Detection & Mathematical Foundations](arbitrage-detection-mathematical-foundations.md) — The mathematical framework ($39.7M extracted) focuses on multi-condition arbitrage via Frank-Wolfe; this article covers the simpler but more profitable latency arbitrage
- [Competitive Landscape & Market Evolution](competitive-landscape-market-evolution.md) — Documents the broader profitability decay; the edge compression data here (12s → 2.7s) corroborates the institutional competition timeline
- [Polymarket Making & Trading Strategies](polymarket-trading-strategies.md) — Covers market-making and directional strategies; the 4 bot types here expand the strategy taxonomy
- [Tennis In-Play Two-Sided Trading](tennis-in-play-two-sided-trading.md) -- A speed-dependent two-leg strategy that the source likens to BTC short-cycle two-sided arbitrage
- [In-Play Is Where Sports Flow and Maker Fills Are](in-play-sports-flow-and-maker-fills.md) -- A taker that leads the tape in live tennis markets [Source: generated exploration 2026-12-04]
- [Order Caps Choose the Price Band](order-caps-choose-the-price-band.md) -- Side effect of small position caps: they select the price band [Source: generated exploration 2026-12-04]
- [Choosing a Niche by Learning Rate and Reachable Size](niche-selection-by-learning-rate.md) -- Short-cycle crypto against other fast-resolving families [Source: generated exploration 2026-12-04]
- [Short-Cycle Crypto Markets](short-cycle-crypto-markets.md) -- These markets as of December 2026: settlement, fees, cancel speed
- [Cross-Venue Gaps and Settlement Rules](cross-venue-gaps-and-settlement-rules.md) -- Gaps between venues, from different rules and from slow repricing during games
- [Data Infrastructure & Production Trading Systems](data-infrastructure-production-systems.md) -- How to recognize each bot type from its trades
- [Buying Nearly Decided Outcomes](buying-nearly-decided-outcomes.md) -- Win rate against price paid, worked through for the 99¢ strategy
- [Crypto Strike Markets: Above, Touch and Range Contracts](crypto-strike-markets.md) -- Slower crypto markets, where one test found no lag to trade

## Open Questions

- At what latency threshold does the strategy become uneconomical for non-institutional operators? (Currently ~2.7s, trend suggests sub-1s within 6 months)
- Can oracle arbitrage sustain returns after Chainlink migrates to more frequent update cycles?
- How reproducible is the 0x8dxd result? The article notes it required "the right market conditions (high BTC volatility), right sizing, uninterrupted runtime, and no technical failures" — a combination unlikely to replicate exactly
- Is the Claude vs OpenClaw gap structural (Claude generates better risk management code) or was it a one-off prompting difference?
- Did 0x8dxd keep earning after the fees, the settlement average and the taker hold arrived?
