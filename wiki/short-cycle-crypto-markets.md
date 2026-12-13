---
title: "Short-Cycle Crypto Markets (5- and 15-Minute Up/Down)"
type: wiki
tags: [crypto, polymarket, market-making, latency, settlement, bots, fees-and-rebates, wallet-analysis]
sources:
  - raw/0xvacola-2130795768868925524.md
  - raw/0xvacola-2131284225462566914.md
  - raw/KenilShahh-2130355867245859006.md
  - raw/herman_m8-2130380787350466893.md
  - raw/WildTraderB-2128757612770710011.md
  - raw/WildTraderB-2130217005102006629.md
  - raw/WildTraderB-2130564493252215112.md
  - raw/RohOnChain-2115480282577117588.md
  - raw/0xSurferX-2129593585817243716.md
source_count: 9
status: draft
last_compiled: 2026-12-12
---

# Short-Cycle Crypto Markets (5- and 15-Minute Up/Down)

Polymarket opens a new "Bitcoin Up or Down" market every five minutes, and most published bot strategies target it. The sources here agree on three things: the market price is hard to beat until the last half minute, a resting order is filled mostly when it is about to lose, and the wallets that do profit rely on speed, volume and rebates that a small account does not have. No source shows a small account making money here after costs. [Source: 0xvacola-2130795768868925524.md; KenilShahh-2130355867245859006.md; WildTraderB-2130564493252215112.md]

## How These Markets Settle

Polymarket's 5- and 15-minute crypto markets settle on Chainlink's 60-second average price (TWAP), not on one last tick. [Source: 0xvacola-2131284225462566914.md] The evidence in the sources:

- Across 334 resolved markets, the final spot price disagreed with the official result 6.9% of the time, and the 60-second average matched 100%. [Source: 0xvacola-2131284225462566914.md]
- In the same author's other test, the average matched 99.2% of 376 markets. [Source: 0xvacola-2130795768868925524.md]
- Two readers, in replies to another post, date the change to August 2026. One says it ended a top bot's 1¢ edge. Neither was checked. [Source: RohOnChain-2115480282577117588.md, replies by @null_bias and @ario_bull]

**Why it matters.** Any description of these markets from before the change, including the 0x8dxd case in [Latency Arbitrage Bots](latency-arbitrage-bots.md), assumes a single closing price. With an average, part of the result is already fixed during the last minute, and a late jump counts for only a fraction of its size.

Other venues settle the same question differently, which is covered in [Cross-Venue Gaps and Settlement Rules](cross-venue-gaps-and-settlement-rules.md).

## Can a Model Beat the Price?

@KenilShahh scored a pricing model against the midpoint of the Polymarket book, second by second, over 13,575 BTC 5-minute markets (22 October to 8 December 2026). The model uses the Binance perpetual price, its gap to Chainlink, recent volatility, book imbalance, and the Chainlink prints that already count toward the result. Lower log-loss is better. [Source: KenilShahh-2130355867245859006.md]

| Time left | Who is more accurate |
|---|---|
| First four minutes | the market, by 0.6% to 2.6% |
| 60 to 30 seconds | a tie |
| 30 to 10 seconds | the model, by 9% |
| Last 10 seconds | the model, by 41% (0.0044 against 0.0075), and better in 8 of 8 weeks |

The author puts the late advantage down to modeling the variance correctly as the average locks in. [Source: KenilShahh-2130355867245859006.md]

**Compiler analysis: this is accuracy, not profit.** The test has no orders, fills, fees or book depth, and the author claims no trading result. Two results from @WildTraderB point the other way for the same late window: projecting the average forward gave a median edge of 0.00¢ at five time points, and buying near-certain outcomes late lost $423.49 in the sample. [Source: WildTraderB-2130217005102006629.md; image 2130564493252215112_3.jpg] A model can be more accurate than the midpoint at a moment when nobody will sell at that midpoint.

## What Happens to Resting Orders

Three measurements from two authors describe the same problem: the good prices disappear, and the bad ones get filled.

**1. Fills during a slow cancel.** @0xvacola replayed a quoting strategy on 376 markets from one day (8 December), assuming a cancel takes 400 ms. [Source: 0xvacola-2130795768868925524.md]

| Fills | Count | Win rate | Result per share |
|---|---|---|---|
| Clean passive fills | 72 | 66.7% | +13.47¢ |
| Fills caught while the cancel was travelling | 140 | 48.6% | −7.16¢ |

Of the 140 bad fills, 109 came after the top of the Polymarket book had already tipped to one side and before Binance moved. A reader pointed out that part of that lead could be feed delay. The author answered that a majority still led after removing 5–15 ms, without giving a new count. [Source: 0xvacola-2130795768868925524.md]

**2. Filled against unfilled.** @WildTraderB placed simulated bids on the cheap side for seven days under frozen rules. In the 207 windows that filled, the cheap side won 6.28% of the time. In the 66 that qualified but did not fill, it won 97.0%. Losing fills were also larger, 36.0 shares against 27.8. [Source: WildTraderB-2128757612770710011.md]

**3. Momentum taking.** The same author's best strategy bought in the direction of a Binance move. It showed an edge of 1.02¢ on paper, but the price moved 1.48¢ in the first second after the signal. [Source: WildTraderB-2130564493252215112.md]

**Compiler analysis: cautions on the 400 ms result.** The two groups net to about −0.15¢ per share over 212 fills (72 × 13.47 − 140 × 7.16), yet the post's second chart shows the author's strategy at +9.3¢ at the same 400 ms. The post does not explain the gap. The chart also shows the result improving from 8 ms to 150 ms while the share of in-flight fills rises from 4.1% to 52.1%, so latency alone does not explain the results. The data is about six hours from one day, and the author offers latency audits to bot operators. [Source: 0xvacola-2130795768868925524.md; image 2130795768868925524_1.jpg; 0xvacola-2131284225462566914.md]

By asset at 8 ms, the author reports ETH +21.26¢, BTC +19.13¢, XRP +3.22¢, and SOL between +4.62¢ and −8.84¢ depending on the entry threshold. The 15-minute result rests on a sample of 20. [Source: 0xvacola-2130795768868925524.md; image 2130795768868925524_3.jpg]

## The New Matching Engine (NEX)

@0xvacola says Polymarket's new engine launches around 14 December 2026, holding taker orders for 150 ms at first, then for 100 ms and 50 ms if the data looks good. The engine timings below come from its sandbox, before launch. [Source: 0xvacola-2131284225462566914.md]

- Cancels took a median of 15.4 ms, against about 400 ms on the old engine, where 18% took over a second.
- In a market with a 1,000 ms delay, five of five post-only orders were cancelled in a median of 18.8 ms. The author concludes that maker cancels skip the hold. That is five orders, and the author plans to check it again in production.
- Matching takes milliseconds, but on-chain settlement took about a second when quiet and 15 to 260 seconds under load. A later reply by the author gives a median of 0.35 seconds on quiet blocks. Shares cannot be sold until they settle.

**Which price feed warns you in time.** From a 10-minute race on 11 December, adding 15.4 ms for the cancel [Source: 0xvacola-2131284225462566914.md; image 2131284225462566914_0.jpg]:

| Feed | Total time to cancel | Against Binance |
|---|---|---|
| NEX's own book (London) | about 22 ms | local |
| Deribit (London) | 31 ms | 60 ms ahead |
| Kraken (London) | 38 ms | 70 ms behind, too thin |
| Bitstamp (Frankfurt) | 42 ms | 40 ms behind, too thin |
| Coinbase (US East) | 70 ms | level |
| Binance (Tokyo) | 117 ms | baseline |

A bot that waits for Binance cannot cancel inside a 50 ms hold. On 286 windows, cancelling at Binance speed was sniped 2.59% of the time and at Deribit speed 0.47%. The post calls this "roughly 8x"; the figures given make it about 5.5x. [Source: 0xvacola-2131284225462566914.md]

## Case Study: The almach and bosona Twins

Two wallets created 57 minutes apart on 21 May 2026 trade almost the same windows (994 of almach's last 1,048). The one-page note attached to the post gives the accounts. [Source: herman_m8-2130380787350466893.md; image 2130380787350466893_1.png]

| Lifetime to 7 December 2026 | almach | bosona |
|---|---|---|
| Trading PnL before fees | +$562,029 | +$560,920 |
| Fees paid | −$55,822 | −$57,156 |
| Maker and taker rebates | +$71,605 | +$72,538 |
| Liquidity rewards | +$4,757 | +$4,732 |
| Net | +$582,569 | +$581,034 |
| Fills / dollars traded | 812,285 / $18.85M | 827,559 / $18.82M |

Every almach month from May to December was positive, with a worst drawdown of $8,546. The wallets only buy, and hold to settlement. In the sample, 650 of 1,048 windows had both sides bought, and 399 of those cost under $1 per pair. [Source: image 2130380787350466893_1.png]

**Compiler analysis.**

- Trading after fees, without any rebate, made about $506,000, or 87% of the net. This differs from the rebate-driven wallets in [Fees, Rebates and Who Keeps the Spread](fees-rebates-and-who-keeps-the-spread.md). A reply that says rebates do "the heavy lifting" does not fit the table.
- The net is 3.1% of dollars traded and about 72¢ per fill. It depends on hundreds of thousands of fills.
- 251 two-sided windows cost $1 or more, and 398 windows had one side only. "The payout is locked" describes 399 of 1,048 windows. The rest carried direction.

**Contradiction, unresolved: what the twins do.**

> @herman_m8 (raw/herman_m8-2130380787350466893.md) describes passive two-sided quoting, and the note calls this "our reconstruction".
> @WildTraderB (raw/WildTraderB-2128757612770710011.md) lists almach and bosona among wallets that take the ten-second lag behind Binance with momentum trades.

The twins' $55,822 and $57,156 of fees show that some of their fills were taker fills, so both descriptions can be partly right. Neither source publishes a maker/taker split by fill.

## A Popular Playbook, Checked

@RohOnChain's post (56,740 views) claims to reveal the "exact" strategy of the top bots: bid both sides at the open for 95¢ in total, buy the lag in minutes 1 to 3, buy a panicked cheap side in minutes 3 to 4, and stop in the last minute. [Source: RohOnChain-2115480282577117588.md]

| Claim | What the other sources show |
|---|---|
| Both bids fill and lock 5¢ | Only 399 of almach's 1,048 windows ended as a pair under $1 [Source: image 2130380787350466893_1.png]. @WildTraderB's live pair test had no paired fills [Source: WildTraderB-2128757612770710011.md] |
| Catch the lag behind Binance | The price moved 1.48¢ in the first second against a 1.02¢ edge [Source: WildTraderB-2130564493252215112.md] |
| Buy the cheap side at 25–35¢ | A similar cheap-side test returned −20.26% under frozen rules [Source: WildTraderB-2130217005102006629.md] |
| Cancel when Bitcoin moves | 68.1% of passive fills were caught during a 400 ms cancel [Source: 0xvacola-2130795768868925524.md] |
| The example wallet proves it | The screenshot shows "dangerously-skip-perm…" at +$383.2K. @WildTraderB lists a wallet called "dangerously" that earned 69% of its 60-day profit from rebates [Source: image 2115480282577117588_0.jpg; WildTraderB-2130564493252215112.md] |

The last row assumes the two names are the same wallet, which is likely but not proven. The post shows no results from running its prompt, and a reader who asked for on-chain results got no answer. The prompt does contain sound rules: count a resting order as filled only if the price trades through it, and paper trade before going live. [Source: RohOnChain-2115480282577117588.md; image 2115480282577117588_0.jpg]

## Fees

Since 20 November 2026 BTC 5- and 15-minute markets pay a taker rate of 0.05, while other crypto markets pay 0.01. [Source: 0xSurferX-2129593585817243716.md] Buying both sides as a taker at 50¢ costs 2.50¢ per pair in fees on BTC and 0.50¢ on ETH or SOL, so a 3¢ gap leaves 0.50¢ or 2.50¢. A reader reads the BTC exception as the venue pricing in the bot flow there. [Source: 0xSurferX-2129593585817243716.md] The full table is in [Fees, Rebates and Who Keeps the Spread](fees-rebates-and-who-keeps-the-spread.md).

## Sources

- [raw/0xvacola-2130795768868925524.md](../raw/0xvacola-2130795768868925524.md) -- Cancel-latency replay, settlement by venue, result by asset. Four charts and 12 replies
- [raw/0xvacola-2131284225462566914.md](../raw/0xvacola-2131284225462566914.md) -- Sandbox tests of the new matching engine, feed race, settlement checks
- [raw/KenilShahh-2130355867245859006.md](../raw/KenilShahh-2130355867245859006.md) -- Pricing model against the order book on 13,575 markets
- [raw/herman_m8-2130380787350466893.md](../raw/herman_m8-2130380787350466893.md) -- almach and bosona; the accounts are in the attached one-page note
- [raw/WildTraderB-2128757612770710011.md](../raw/WildTraderB-2128757612770710011.md) -- 34 strategies, results: cheap-side, momentum and pair tests
- [raw/WildTraderB-2130217005102006629.md](../raw/WildTraderB-2130217005102006629.md) -- The same tests, method
- [raw/WildTraderB-2130564493252215112.md](../raw/WildTraderB-2130564493252215112.md) -- The same tests, final count and rebate shares
- [raw/RohOnChain-2115480282577117588.md](../raw/RohOnChain-2115480282577117588.md) -- The popular minute-by-minute playbook, with 55 replies
- [raw/0xSurferX-2129593585817243716.md](../raw/0xSurferX-2129593585817243716.md) -- Fee changes of 20 November 2026

## Related

- [Latency Arbitrage Bots on Polymarket](latency-arbitrage-bots.md) -- The earlier case in these markets, before the averaged settlement and the current fees
- [Quoting Mechanics for a Polymarket Maker](quoting-mechanics-for-makers.md) -- How to place and pull the quotes whose fills are measured here
- [Testing a Strategy Without Fooling Yourself](testing-a-strategy-without-fooling-yourself.md) -- The test method behind the @WildTraderB results
- [Cross-Venue Gaps and Settlement Rules](cross-venue-gaps-and-settlement-rules.md) -- How the same Bitcoin question settles elsewhere
- [Fees, Rebates and Who Keeps the Spread](fees-rebates-and-who-keeps-the-spread.md) -- Fee table and rebate shares by wallet
- [Arbitrage Detection & Mathematical Foundations](arbitrage-detection-mathematical-foundations.md) -- Buying both sides under $1, and why the legs rarely both fill
- [Choosing a Niche by Learning Rate and Reachable Size](niche-selection-by-learning-rate.md) -- Short-cycle crypto set against other fast-resolving families
- [Maker Edge Map from the Public Tape](maker-edge-map-from-the-public-tape.md) -- Scores every maker fill, including the bad ones
- [Simulation & Probability Modeling for Prediction Markets](simulation-and-probability-modeling.md) -- The pricing model here as a worked digital option
- [Competitive Landscape & Market Evolution](competitive-landscape-market-evolution.md) -- Who captures the profit
- [Data Infrastructure & Production Trading Systems](data-infrastructure-production-systems.md) -- Recognizing bot types from their trades; stale books and settlement lag
- [Financial Mathematics Applied to Prediction Markets](financial-mathematics-for-trading.md) -- The variance that collapses as the average fills in
- [Order Caps Choose the Price Band](order-caps-choose-the-price-band.md) -- The cheap-side test beside other evidence on cheap tokens
- [Polymarket Making & Trading Strategies](polymarket-trading-strategies.md) -- These markets among the other strategies
- [Tennis In-Play Two-Sided Trading (thestingsnake Case Study)](tennis-in-play-two-sided-trading.md) -- Two-sided buying in tennis, with a similar share of pairs under and over $1

## Open Questions

- Do maker cancels skip the 150 ms hold in production, as they did for five sandbox orders?
- What are the twins' maker and taker shares, fill by fill?
- Does the late accuracy advantage survive as a trade, with real asks, fees and size in the last 30 seconds?
- Does the cancel-latency result hold over several days? The author plans that test.
- When exactly did settlement move to the 60-second average, and for which assets?
