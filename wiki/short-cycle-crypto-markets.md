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
  - raw/0xvacola-2133102595803611481.md
  - raw/0xvacola-2133940757941665846.md
  - raw/0xvacola-2132905119939264668.md
  - raw/0xhorizen-2132801001207783885.md
  - raw/0xvacola-2132402249582219712.md
  - raw/0xvacola-2132461223434153998.md
  - raw/0xyanni-2132789140152541618.md
  - raw/DGLL7777-2133466336089235866.md
  - raw/Oliver_Asyou-2133781282945732940.md
  - raw/DGLL7777-2133702099217391904.md
  - raw/lo_tech-2133215088815353990.md
  - raw/0xvacola-2132791282778898661.md
source_count: 21
status: draft
last_compiled: 2026-12-19
---

# Short-Cycle Crypto Markets (5- and 15-Minute Up/Down)

Polymarket opens a new "Bitcoin Up or Down" market every five minutes, and most published bot strategies target it. The sources here agree on three things: the market price is hard to beat until the last half minute, a resting order is filled mostly when it is about to lose, and the wallets that do profit rely on speed, volume and rebates that a small account does not have. No source shows a small account making money here after costs. [Source: 0xvacola-2130795768868925524.md; KenilShahh-2130355867245859006.md; WildTraderB-2130564493252215112.md]

## How These Markets Settle

Polymarket's 5- and 15-minute crypto markets settle on Chainlink's 60-second average price (TWAP), not on one last tick. [Source: 0xvacola-2131284225462566914.md] @0xvacola says the 4-hour markets do too, and dates the change: a 30-second average from 7 August 2026, then 60 seconds from 14 August. The post links to no notice from the venue. [Source: 0xvacola-2133102595803611481.md] The evidence in the sources:

- Across 334 resolved markets, the final spot price disagreed with the official result 6.9% of the time, and the 60-second average matched 100%. [Source: 0xvacola-2131284225462566914.md]
- In the same author's other test, the average matched 99.2% of 376 markets. [Source: 0xvacola-2130795768868925524.md]
- Two readers, in replies to another post, also date the change to August 2026. One says it ended a top bot's 1¢ edge. Neither was checked. [Source: RohOnChain-2115480282577117588.md, replies by @null_bias and @ario_bull]

**Why it matters.** Any description of these markets from before the change, including the 0x8dxd case in [Latency Arbitrage Bots](latency-arbitrage-bots.md), assumes a single closing price. With an average, part of the result is already fixed during the last minute, and a late jump counts for only a fraction of its size. With 30 seconds left, half the average is fixed. With 10 seconds left, about 83% is. [Source: 0xvacola-2133102595803611481.md]

**The average may end three seconds early.** @0xvacola checked 3,857 resolved windows in seven coins and reports that the average covers the time from 62 to 3 seconds before the close. The table shows the author's forecast error with 15 seconds left, in basis points (1 basis point is 0.01%). [Source: 0xvacola-2133940757941665846.md; image 2133940757941665846_3.jpg]

| How the average is modeled | Forecast error |
|---|---|
| A rolling 60-second average | 0.95 |
| The 60 seconds up to the close | 0.45 |
| The 60 seconds ending 3 seconds before the close | 0.34 |

**Compiler analysis.** The post's text credits the whole drop from 0.95 to 0.34 to the three-second shift. Its chart shows that most of the drop comes from using a fixed window, and that the shift explains only the step from 0.45 to 0.34. If the shift is right, about 55% of the average is fixed with 30 seconds left and about 88% with 10 seconds left, slightly more than the figures above.

**Binance is a poor stand-in for the settlement price unless it is corrected.** On 14 and 15 December 2026, @0xvacola took the reference price at the close, compared it with Chainlink's price at the open, and counted how often this gave a different winner from the official one. [Source: 0xvacola-2132905119939264668.md; image 2132905119939264668_2.jpg]

| Reference price at the close | Wrong, 5-minute (278 windows) | Wrong, 15-minute (92 windows) |
|---|---|---|
| Binance spot | 17.63% | 17.39% |
| Binance spot, only windows that moved $25 or less | 46.15% (30 of 65) | 70.59% (12 of 17) |
| Chainlink's on-chain price on Polygon | 8.99% | 9.78% |
| Binance, corrected for its gap to Chainlink 15 seconds before the close | 1.80% | 0.00% |
| Deribit, corrected the same way | 1.08% | 2.17% |

The cause is a standing gap. Binance quotes Bitcoin in USDT, a token meant to be worth one dollar. Exchanges that quote in dollars, and Chainlink, sat $37 to $39 lower, or about 0.08%. The gap also moved during the day, from about $32 in European hours to about $41 in Asian hours. [Source: 0xvacola-2132905119939264668.md; image 2132905119939264668_1.jpg]

**Compiler analysis.** The test takes the closing price from Binance and the opening price from Chainlink, so the gap goes straight into the answer. The 17.63% measures that mismatch. It does not show that Binance moves the wrong way. It also cannot be compared with the 6.9% above, because that post does not say which spot price it used. The sample is one day.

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

Four measurements from three authors describe the same problem: the good prices disappear, and the bad ones get filled. The last two concern orders that take a price rather than rest. [Source: 0xvacola-2130795768868925524.md; WildTraderB-2128757612770710011.md; WildTraderB-2130564493252215112.md; DGLL7777-2133466336089235866.md]

**1. Fills during a slow cancel.** @0xvacola replayed a quoting strategy on 376 markets from one day (8 December), assuming a cancel takes 400 ms. [Source: 0xvacola-2130795768868925524.md]

| Fills | Count | Win rate | Result per share |
|---|---|---|---|
| Clean passive fills | 72 | 66.7% | +13.47¢ |
| Fills caught while the cancel was travelling | 140 | 48.6% | −7.16¢ |

Of the 140 bad fills, 109 came after the top of the Polymarket book had already tipped to one side and before Binance moved. A reader pointed out that part of that lead could be feed delay. The author answered that a majority still led after removing 5–15 ms, without giving a new count. [Source: 0xvacola-2130795768868925524.md]

**2. Filled against unfilled.** @WildTraderB placed simulated bids on the cheap side for seven days under frozen rules. In the 207 windows that filled, the cheap side won 6.28% of the time. In the 66 that qualified but did not fill, it won 97.0%. Losing fills were also larger, 36.0 shares against 27.8. [Source: WildTraderB-2128757612770710011.md]

**3. Momentum taking.** The same author's best strategy bought in the direction of a Binance move. It showed an edge of 1.02¢ on paper, but the price moved 1.48¢ in the first second after the signal. [Source: WildTraderB-2130564493252215112.md]

**4. Filled against missed, with real money.** @DGLL7777 sent more than 150 orders of about $2 on another venue, Predict.fun, at a time when the bot still chased prices as a taker. Orders that filled won 54% of the time. Orders that missed and were cancelled would have won more than 73%. The author blames a home connection of 150 to 400 ms against makers who react in under 10 ms. [Source: DGLL7777-2133466336089235866.md] The rest of this test is in [the case study below](#case-study-a-2-test-on-predictfun).

**Compiler analysis: cautions on the 400 ms result.** The two groups net to about −0.15¢ per share over 212 fills (72 × 13.47 − 140 × 7.16), yet the post's second chart shows the author's strategy at +9.3¢ at the same 400 ms. The post does not explain the gap. The chart also shows the result improving from 8 ms to 150 ms while the share of in-flight fills rises from 4.1% to 52.1%, so latency alone does not explain the results. The data is about six hours from one day, and the author offers latency audits to bot operators. [Source: 0xvacola-2130795768868925524.md; image 2130795768868925524_1.jpg; 0xvacola-2131284225462566914.md]

By asset at 8 ms, the author reports ETH +21.26¢, BTC +19.13¢, XRP +3.22¢, and SOL between +4.62¢ and −8.84¢ depending on the entry threshold. The 15-minute result rests on a sample of 20. [Source: 0xvacola-2130795768868925524.md; image 2130795768868925524_3.jpg]

## The New Matching Engine (NEX)

Polymarket moved all orders to a new matching engine, NEX, on 14 December 2026. [Source: 0xhorizen-2132801001207783885.md] In crypto markets, an order that would trade at once is held briefly before it matches. Makers can use that time to cancel quotes that are out of date. [Source: 0xhorizen-2132801001207783885.md]

| From | Hold on crypto takers | Status in the sources |
|---|---|---|
| 14 December | 150 ms | in force since launch |
| 18 December, 15:00 UTC | 100 ms | scheduled; the latest post is worded as if sent 10 minutes before the change, and does not confirm that it took effect |
| Not dated | 50 ms | "not officially confirmed yet", says @0xvacola |

[Source: 0xhorizen-2132801001207783885.md; 0xvacola-2133940757941665846.md; 0xvacola-2132905119939264668.md, reply by the author]

**No source here measures the market after the cut to 100 ms.** Most of the figures below come from one account, @0xvacola, recording in Dublin. That account also promotes its own data and trading tool. The main exception is a comparison of order books by @lo_tech. [Source: 0xvacola-2132905119939264668.md; 0xvacola-2133940757941665846.md; lo_tech-2133215088815353990.md]

### Can a Maker Cancel in Time?

**Cancels appear to skip the hold.** Before launch, @0xvacola measured a median of 15.4 ms to cancel in the engine's test version, against about 400 ms on the old engine, where 18% took over a second. Five of five resting orders were also cancelled in a median of 18.8 ms in a test market with a 1,000 ms delay. [Source: 0xvacola-2131284225462566914.md] After launch, the author reports 33 ms from Dublin over the public internet. @JakoftheShadows reports a median of 4.7 ms over a private line to the engine, and 155 ms for a new order, "basically the 150 ms taker hold plus 5 ms". [Source: 0xvacola-2132402249582219712.md, replies by the author and @JakoftheShadows] From Dublin, a private line answered test requests in about 12 ms, but no real order was cancelled in that test. See [Data Infrastructure & Production Trading Systems](data-infrastructure-production-systems.md). [Source: Oliver_Asyou-2133781282945732940.md; image 2133781282945732940_0.jpg]

**How much time is left.** @0xvacola's estimate, counted from the moment the price moves elsewhere [Source: 0xvacola-2133940757941665846.md; image 2133940757941665846_0.jpg]:

| Maker | Hold | Notice the move | Cancel | Left over |
|---|---|---|---|---|
| Dublin, public internet | 150 ms | about 20 ms | 33.2 ms | about 97 ms |
| Dublin, public internet | 100 ms | about 20 ms | 33.2 ms | about 47 ms |
| London, private line | 100 ms | about 20 ms | 4.7 ms | about 75 ms |

**Compiler analysis.** This is arithmetic, not measured fills. The 20 ms fits a bot that watches Deribit. Binance's price takes about 109 ms to reach Dublin (table below), which is longer than a 100 ms hold. In the other direction, the estimate gives the taker no time to see the move and send an order, so the real margin should be larger.

@0xhorizen reports that in the test version 99% of cancels finished within 3.9 ms, down from 716 ms, and 99% of new orders within 6.8 ms, down from 1,392 ms. The post says 38 cancels fit inside a 150 ms hold and 25 inside 100 ms. [Source: 0xhorizen-2132801001207783885.md]

**Compiler analysis.** Those counts are 150 and 100 divided by 3.9. They leave out the time to notice the move, so they describe the engine, not a maker's real chances.

### What Happens to Quotes After a Jump

Measured on the engine's first day, after Bitcoin moved at least 0.03% [Source: 0xvacola-2132905119939264668.md; image 2132905119939264668_3.jpg]:

| Share of depth within two ticks of the best price still there | After 100 ms | After 150 ms |
|---|---|---|
| BTC 5-minute (750 jumps) | 50% | 43% |
| BTC 15-minute (823) | 56% | 48% |
| ETH 5-minute (726) | 53% | 48% |

- **Most of it was cancelled, not traded.** In the first 500 ms on BTC 5-minute markets, 95.2% of the depth that vanished was cancelled and 4.8% was filled. At the best price itself the split was 89.3% and 10.7%. [Source: 0xvacola-2132905119939264668.md]
- **Trades print later, in line with the hold.** Trades in the direction of the jump peaked 200 to 300 ms after it. The author says this matches the 150 ms taker hold plus travel time. [Source: 0xvacola-2132905119939264668.md]
- **Something usually stays at the old best price:** in 92.0% of cases after 100 ms, 89.6% after 150 ms and 83.9% after 500 ms. [Source: 0xvacola-2132905119939264668.md; 0xvacola-2133940757941665846.md]

**Compiler analysis.** Two later statements by the author go further than these numbers.

- A chart of 18 December says "92.0% of stale quotes" are still there at 100 ms. The first post describes that figure as any amount remaining at the price. By size, about half was gone.
- A reply says makers "pulled ~99% of the book" on sharp moves. The closest figure in the post is 99.1% on BTC 15-minute markets, and it is the cancelled share of the depth that vanished, not a share of the book.

**Compiler analysis.** The report of 18 December presents these as first-week results. The jump count (3,274) and the percentages are the same as in the first-day post, so they probably describe one day.

### What Changed in the Book

Two accounts compared BTC 5-minute markets before and after the switch. Both found tighter and deeper books.

**A like-for-like morning.** @lo_tech recorded every quote and trade in the first ten hours (UTC) of Tuesday 15 December and of Tuesday 1 December. [Source: lo_tech-2133215088815353990.md]

| | 1 December, old engine | 15 December, NEX |
|---|---|---|
| Average spread, contracts priced 10¢ to 90¢ | 1.53¢ | 1.01¢ |
| Depth within 1.5¢ of the mid | $1,033 | $3,096 |
| Cost of buying $1,000 at once, above the mid, before fees | 3.46¢ a share | 1.54¢ a share |
| Trades printed per second | 4.7 | 7.9 |
| Orders behind those trades | about 169,000 | about 165,000 |
| Order book updates per second | about 470 | about 1,360 |

**Trading did not grow, by this account.** @lo_tech says NEX appears to print one line for each resting order that is filled, where the old engine printed one line per incoming order. Trade counts since 14 December therefore overstate the number of orders by about 70%. The best price changed about as often as before. [Source: lo_tech-2133215088815353990.md]

**Compiler analysis.** This is one morning on each side, so a calmer or busier Bitcoin market could explain part of the change. The morning of 15 December also includes the hours when the venue's public feed ran seconds late, from 00:00 to 03:15 UTC. The post does not say whether that affected its recording. [Source: 0xvacola-2132791282778898661.md]

**The first five hours.** @0xvacola calls these figures interim. [Source: 0xvacola-2132461223434153998.md]

| | Before | After |
|---|---|---|
| Time with the spread at 1¢ | 87% | 99.4–99.7% |
| Median shares at the best ask | 372 | 854–1,317 |
| Trades per minute | 329 | 500–567 |
| Shares per trade | 6.9 | 5.1–5.4 |
| Price move in the 5 seconds after a fill | 0.24¢ | 0.30–0.34¢ |

The author's reading: a new quote now waits behind about 1,000 shares for the same $4,700 to $5,300 of trading a minute, and makers are not yet losing clearly more to faster traders. [Source: 0xvacola-2132461223434153998.md]

**Compiler analysis.** The table does not fit that dollar volume. At most 567 trades of 5.4 shares is about 3,060 shares a minute, which cannot cost more than $3,060. The sizes may be medians, or the volume may be counted another way. The rise in trades and the fall in shares per trade are what @lo_tech's change in reporting would produce. @0xvacola later found a sign of the same thing: 61.0% of Bitcoin trade messages arrive in bursts within the same millisecond. [Source: 0xvacola-2133940757941665846.md]

**The 15-minute spread claim rests on 38 seconds.** A post headed "40 minutes into Polymarket NEX" says the median spread on BTC 15-minute markets fell from 1.00¢ to 0.10¢. Its table compares 151 seconds before the change with 38 seconds after it. The 5-minute spread stayed at 1.00¢. [Source: 0xvacola-2132402249582219712.md; image 2132402249582219712_0.png]

**Compiler analysis.** Both samples fall in the last minutes of a 15-minute window, so each may describe a single market. The author's later posts do not repeat the figure.

### Which Price Feed Arrives First

Over the first 24 hours, @0xvacola timed 3,274 Bitcoin jumps of at least 0.03% on nine feeds, as received in Dublin. A signal counts as false if the wider market had moved less than 0.015% one second later. [Source: 0xvacola-2132905119939264668.md; image 2132905119939264668_0.jpg]

| Feed | Travel time to Dublin | Arrives, against Binance spot | False signals |
|---|---|---|---|
| Deribit perpetual | 19.8 ms | 43.5 ms ahead | 5.5% |
| Bybit | 102.9 ms | 24.4 ms ahead | 1.7% |
| Binance spot | 108.6 ms | baseline | not given |
| Binance futures | 111.1 ms | 6.7 ms behind | 2.0% |
| Coinbase | 45.0 ms | 40.9 ms behind | 4.9% |
| OKX | 154.0 ms | 66.8 ms behind | 2.3% |
| Kraken | 21.5 ms | 189.6 ms behind | 8.8% |
| Bitstamp | 32.9 ms | 656.6 ms behind | 5.8% |
| Hyperliquid | 375.4 ms | 988.7 ms behind | 40.9% |

**Arriving first is not moving first.** By the exchanges' own clocks, Binance futures moved 7.7 ms before Binance spot, and Deribit 62.9 ms after it. Deribit reaches Dublin early because the distance is short, so the order would differ elsewhere. [Source: 0xvacola-2132905119939264668.md] A reader who also runs from Dublin found Deribit faster but "way more unreliable especially on bigger moves". [Source: 0xvacola-2132905119939264668.md, reply by @MaxKnndy]

**Compiler analysis.** The post says Deribit is first into Dublin "64.7% of the time", but also counts 1,070 wins, which is 33% of 3,274. The 64.7% probably means "before Binance spot", which is how the post defines the matching figure for Bybit.

The same author's 10-minute race on 11 December agreed on the main point. Deribit was 60 ms ahead, Coinbase level, and Kraken and Bitstamp 70 and 40 ms behind. Adding the 15.4 ms cancel measured in the engine's test version, Deribit's warning took 31 ms in total and Binance's 117 ms. The cancel time from Dublin after launch was [longer](#can-a-maker-cancel-in-time). [Source: 0xvacola-2131284225462566914.md; image 2131284225462566914_0.jpg]

The same pre-launch post compares how often an out-of-date quote is hit before it can be cancelled. Over 286 five-minute BTC windows, with quotes 2¢ from the mid, it gives 2.59% when cancelling at Binance speed and 0.47% at Deribit speed. The post does not say how this was computed, and it mentions no live orders behind it. It calls the gap "roughly 8x"; the figures given make it about 5.5x. [Source: 0xvacola-2131284225462566914.md]

The venue's own public feed also fell seconds behind in the first days. That, the slower on-chain settlement and the other changes for bots are covered in [Data Infrastructure & Production Trading Systems](data-infrastructure-production-systems.md). [Source: 0xvacola-2132791282778898661.md; 0xvacola-2131284225462566914.md; 0xhorizen-2132801001207783885.md]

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

## Case Study: ply-pm0 and the Cheap Side

@0xyanni replayed the public record of ply-pm0, the wallet behind a viral post about a "Quant Extreme" bot. It covers 42,693 settled positions over 76 days, up to 15 December 2026. These are real trades by somebody else's wallet. The post says it trades 5-minute BTC markets, while the picture also lists ETH, SOL and BNB. [Source: 0xyanni-2132789140152541618.md; image 2132789140152541618_0.jpg]

| Part of the result | Amount |
|---|---|
| Total profit since October | +$83,737 |
| Rebates, included in that | $39.4K |
| Positions bought under 40¢ | −$178.1K |
| Positions bought at 40–80¢ | +$322.6K |
| December, up to the 15th | −$3.5K |

The viral post's $250 ticket that paid $6,509 is real, the author says: 6,510 shares at 3.8¢, bought 18 seconds into the window. But the group it belongs to lost money. [Source: 0xyanni-2132789140152541618.md; image 2132789140152541618_0.jpg]

**Compiler analysis.** Rebates are about 47% of the profit. The two price groups add up to +$144.5K, more than the total. If they exclude fees and rebates, then fees and positions bought above 80¢ must together have cost about $100K, which the post does not mention. The saved picture is the first frame of a video and shows only the first day, so the totals cannot be checked against it.

## Case Study: A $2 Test on Predict.fun

@DGLL7777 is testing a bot on 15-minute Bitcoin markets at Predict.fun. The author says the venue settles on one Binance price at the close, charges takers 2% and makers nothing, and holds taker orders for 150 ms. [Source: DGLL7777-2133466336089235866.md; DGLL7777-2133702099217391904.md] The two posts mix real trades with a backtest, meaning rules replayed on past data:

| What | Kind of result | Outcome |
|---|---|---|
| More than 150 orders, before the switch to resting orders | real money | filled orders won 54%; no profit total given |
| First resting order to fill, at 60¢ | real money | +$1.332 |
| One night, 19 resting orders | one real fill; the rest scored afterwards | the fill made $1.445; 16 of the 18 cancelled orders would have won |
| 2,878 windows over 30 days | backtest | total return "+34%" with the largest drop halved; the wording could also mean a 34% improvement |

[Source: DGLL7777-2133466336089235866.md; DGLL7777-2133702099217391904.md]

**The rules changed between the posts.** The first post entered in minutes 3 to 13 at 60¢ or less. The second enters in minutes 5 to 11 at 64¢ or less, and only when recent volume is below normal. The author narrowed the time after scoring 86 live windows. Entries in minutes 3 to 5 caused most of the losses. In minutes 11 to 13 the bot's forecast was 8.2% less accurate than the order book's price. The price limit went up because asks of 61¢ to 65¢ had done best, winning 88.5% of the time. The post does not say how many trades that covers. [Source: DGLL7777-2133466336089235866.md; DGLL7777-2133702099217391904.md] The late result fits the table in [Can a Model Beat the Price?](#can-a-model-beat-the-price), where the market leads until the last minute.

**A higher win rate lost money.** In the backtest, selling early or locking in both sides won 79% to 95.4% of the time and lost $108 in total. Holding to settlement won 63.5% and was the only version that steadily made money. [Source: DGLL7777-2133702099217391904.md]

**Quiet markets did better than busy ones.** The author split the 30 days in half to test this [Source: DGLL7777-2133702099217391904.md]:

| Volume in the 2 minutes before entry | Win rate, first 15 days | Win rate, last 15 days | Result |
|---|---|---|---|
| 1.5 times normal or more | 48.8% | 53.8% | lost in both halves |
| 0.5 to 0.9 times normal | 68.0% | 67.4% | all of the profit |

**Most orders that night cancelled themselves.** The bot entered when its estimated edge was at least 1.8%, but cancelled when the edge fell below 2.0%. Many good orders were therefore pulled within 100 ms. Others were dropped after 12 seconds, just as they reached the front of the queue. The author has since lowered the cancel line to break-even and raised the wait to 40 seconds. [Source: DGLL7777-2133702099217391904.md]

**Compiler analysis.**

- **The win rate says little without the price.** Winning 63.5% of the time loses money at an average price of 64¢ and makes money only below 63.5¢. The post does not give the average price.
- **The backtest may count trades the bot would not get.** Only 1 of 19 live orders filled. The post does not say how the backtest decides that a resting order filled.
- **The test of the rules is only partly shown.** The time window and price limit came from the 86 live windows and were then run on the 30-day backtest. The volume filter came from the 30-day data. The author describes the backtest as in-sample and out-of-sample, meaning that some data is held back to check the rules, but prints split results only for the volume filter. [Source: DGLL7777-2133702099217391904.md]
- **The two posts explain the missed winners differently.** The first blames slow connections, and the second blames the bot's own cancel rules. The night of 19 orders therefore says little about speed.
- **The 150 ms hold protects a maker only if cancels are faster.** @0xvacola puts the cancel time on Predict.fun at 1,100 ms. [Source: 0xvacola-2130795768868925524.md]

Two readers raise related doubts. @zh5ztx says two of the bot's six signals, the longer trend and 15-second order flow, won about 50% in their own tests. @fengyun2021 warns that assuming every resting order fills overstates a maker's results, and that neighboring windows may not be independent. [Source: DGLL7777-2133466336089235866.md, reply by @zh5ztx; DGLL7777-2133702099217391904.md, reply by @fengyun2021] The author plans to publish full accounts after 30 real fills. [Source: DGLL7777-2133702099217391904.md]

## A Popular Playbook, Checked

@RohOnChain's post (56,740 views) claims to reveal the "exact" strategy of the top bots: bid both sides at the open for 95¢ in total, buy the lag in minutes 1 to 3, buy a panicked cheap side in minutes 3 to 4, and stop in the last minute. [Source: RohOnChain-2115480282577117588.md]

| Claim | What the other sources show |
|---|---|
| Both bids fill and lock 5¢ | Only 399 of almach's 1,048 windows ended as a pair under $1 [Source: image 2130380787350466893_1.png]. @WildTraderB's live pair test had no paired fills [Source: WildTraderB-2128757612770710011.md] |
| Catch the lag behind Binance | The price moved 1.48¢ in the first second against a 1.02¢ edge [Source: WildTraderB-2130564493252215112.md] |
| Buy the cheap side at 25–35¢ | Not tested directly. @WildTraderB's seven-day paper test of a cheap-side strategy returned −20.26% on 207 simulated fills, but apparently at much lower prices [Source: WildTraderB-2130217005102006629.md; image 2130217005102006629_4.jpg] |
| Cancel when Bitcoin moves | 68.1% of passive fills were caught during a 400 ms cancel, the old engine's speed. The same replay gives 4.1% at 8 ms [Source: 0xvacola-2130795768868925524.md] |
| The example wallet proves it | The screenshot shows "dangerously-skip-perm…" at +$383.2K. @WildTraderB lists a wallet called "dangerously" that earned 69% of its 60-day profit from rebates [Source: image 2115480282577117588_0.jpg; WildTraderB-2130564493252215112.md] |

**Compiler analysis.** @WildTraderB's posts do not state the entry price of the cheap-side test. The 13 winning fills averaged 27.8 shares and the 194 losing ones 36.0, about 7,345 shares in all. They cost $450.99, or about 6¢ a share. The playbook buys at 25–35¢, and only when Bitcoin is within $15 of its starting price, so this result does not settle the claim. [Source: WildTraderB-2128757612770710011.md; image 2130217005102006629_4.jpg; RohOnChain-2115480282577117588.md]

The last row assumes the two names are the same wallet, which is likely but not proven. The post shows no results from running its prompt, and a reader who asked for on-chain results got no answer. The prompt does contain sound rules: count a resting order as filled only if the price trades through it, and paper trade before going live. [Source: RohOnChain-2115480282577117588.md; image 2115480282577117588_0.jpg]

## Fees

Since 20 November 2026 BTC 5- and 15-minute markets pay a taker rate of 0.05, while other crypto markets pay 0.01. [Source: 0xSurferX-2129593585817243716.md] Buying both sides as a taker at 50¢ costs 2.50¢ per pair in fees on BTC and 0.50¢ on ETH or SOL, so a 3¢ gap leaves 0.50¢ or 2.50¢. A reader reads the BTC exception as the venue pricing in the bot flow there. [Source: 0xSurferX-2129593585817243716.md] The full table is in [Fees, Rebates and Who Keeps the Spread](fees-rebates-and-who-keeps-the-spread.md).

The fee gap shows in one early measurement. On NEX's first day, the price after a taker's trade on ETH 15-minute markets had moved in the taker's favor by 0.097¢ a share after 5 seconds and 0.131¢ after 30 seconds, net of fees. On BTC 5-minute markets takers were behind by 0.978¢ after 150 ms and 1.296¢ after 30 seconds. This is a short-term price move over one day, not profit at settlement. [Source: 0xvacola-2132905119939264668.md]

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
- [raw/0xhorizen-2132801001207783885.md](../raw/0xhorizen-2132801001207783885.md) -- Launch of NEX, the taker hold and its planned cut, speeds of the test version
- [raw/0xvacola-2132402249582219712.md](../raw/0xvacola-2132402249582219712.md) -- Spreads in a 38-second sample about 40 minutes after the switch, against 151 seconds before it (sample in the image); cancel times in the replies
- [raw/0xvacola-2132461223434153998.md](../raw/0xvacola-2132461223434153998.md) -- The BTC 5-minute book after five hours
- [raw/0xvacola-2132905119939264668.md](../raw/0xvacola-2132905119939264668.md) -- First 24 hours: price feeds, settlement against Binance, quotes after a jump, taker results. Four charts and 37 replies
- [raw/0xvacola-2133102595803611481.md](../raw/0xvacola-2133102595803611481.md) -- Dates of the move to an averaged settlement
- [raw/0xvacola-2133940757941665846.md](../raw/0xvacola-2133940757941665846.md) -- Report on the days before the planned cut to 100 ms: cancel budget and the three-second offset. The post promotes the author's own data and tool
- [raw/0xyanni-2132789140152541618.md](../raw/0xyanni-2132789140152541618.md) -- The ply-pm0 wallet by entry price. The post's wallet link carries a referral code
- [raw/DGLL7777-2133466336089235866.md](../raw/DGLL7777-2133466336089235866.md) -- Win rates of filled and missed orders on Predict.fun, and the first set of rules
- [raw/DGLL7777-2133702099217391904.md](../raw/DGLL7777-2133702099217391904.md) -- The revised rules, a 30-day backtest, and a night of 19 resting orders
- [raw/Oliver_Asyou-2133781282945732940.md](../raw/Oliver_Asyou-2133781282945732940.md) -- Response time of a private line from Dublin
- [raw/lo_tech-2133215088815353990.md](../raw/lo_tech-2133215088815353990.md) -- Spread, depth and trade counts on 1 and 15 December. The post links to a fuller write-up on the authors' own site, which was not read here
- [raw/0xvacola-2132791282778898661.md](../raw/0xvacola-2132791282778898661.md) -- Hours when the public feed ran late on 15 December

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
- [Crypto Strike Markets: Above, Touch and Range Contracts](crypto-strike-markets.md) -- Longer markets on the same coins, from one hour to months

## Open Questions

- What happens to spreads, depth and makers' losses once the hold is 100 ms? @lo_tech says a drop in depth near the mid could be a sign that makers were leaning on the delay as well as the new engine.
- What did ply-pm0 earn or lose on positions bought above 80¢, and how much did it pay in fees?
- Will @DGLL7777's first 30 real fills on Predict.fun show a profit, and how many orders will it take to get them?
- What are the twins' maker and taker shares, fill by fill?
- Does the late accuracy advantage survive as a trade, with real asks, fees and size in the last 30 seconds?
- Does the cancel-latency result hold over several days? The author plans that test.
- Does a notice from the venue confirm the August 2026 settlement dates and the three-second offset?
