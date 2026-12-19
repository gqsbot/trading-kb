---
title: "Quoting Mechanics for a Polymarket Maker"
type: wiki
tags: [market-making, inventory-risk, polymarket, risk-management, liquidity-rewards, open-source]
sources:
  - raw/0xyanni-2130629574853829062.md
  - raw/jasperbellx-2125289953483698663.md
  - raw/0xvacola-2130795768868925524.md
  - raw/pingyujc-2131176003246731623.md
  - raw/WildTraderB-2128757612770710011.md
  - raw/herman_m8-2130380787350466893.md
  - raw/0xvacola-2132402249582219712.md
  - raw/0xvacola-2132905119939264668.md
  - raw/DGLL7777-2133702099217391904.md
  - raw/danielsapkota-2132886581056835614.md
source_count: 10
status: draft
last_compiled: 2026-12-19
---

# Quoting Mechanics for a Polymarket Maker

A maker has three decisions to repeat all day: where to center the quotes, how wide to set them, and when to pull them. The first two have a standard formula, shown here with one worked example and one open-source bot that uses the same ideas. The third decides whether the quotes make money, and the sources that measured it found that the timing of a fill matters more than the price formula. [Source: 0xyanni-2130629574853829062.md; jasperbellx-2125289953483698663.md; 0xvacola-2130795768868925524.md; pingyujc-2131176003246731623.md]

## Where to Center: The Reservation Price

A maker who already holds YES does not want more of it, so both quotes move down. The Avellaneda–Stoikov formula (2008) gives the size of the move [Source: 0xyanni-2130629574853829062.md]:

```
r = mid − q × γ × σ² × τ
```

`q` is net YES shares (YES minus NO), `γ` is how much the maker dislikes inventory, `σ` is the volatility of the mid, and `τ` is the expected holding time. With γ = 0.1, σ = 0.5¢ per √minute and τ = 10 minutes, at a mid of 50¢:

| Net YES held | Center of the quotes |
|---|---|
| −1,000 | 52.5¢ |
| 0 | 50.0¢ |
| +500 | 48.75¢ |
| +1,000 | 47.5¢ |

## How Wide

```
δ = γσ²τ + (2 ÷ γ) × ln(1 + γ ÷ k)
```

`k` describes how fast fills dry up as the quote moves away from the center. With k = 150 the total width is 1.34¢, and 1.33¢ of that comes from the fill term. On short horizons the width is therefore set by how the crowd trades, not by risk, and `k` has to be estimated from one's own fills. [Source: 0xyanni-2130629574853829062.md; image 2130629574853829062_1.jpg]

**The tick changes the answer.** Bids round down and asks round up to the 1¢ grid. The 1.34¢ width becomes 2¢ when flat (49¢ and 51¢) and 3¢ when long 1,000 (46¢ and 49¢). In the second case the ask sits below the mid, which is how the inventory is sold. [Source: 0xyanni-2130629574853829062.md; image 2130629574853829062_2.jpg]

**Compiler analysis.** All inputs are labelled as examples, not fitted to a market. At these values the tick adds more width than the formula computes, so on a 1¢ grid the useful output is the skew, meaning which side to lean toward, rather than the exact width.

## What Is Different for Binary Markets

[Source: 0xyanni-2130629574853829062.md; image 2130629574853829062_3.jpg]

- **Two books, one risk.** A NO bid at 51¢ is a YES ask at 49¢. Quote whichever side is thinner, and count inventory as YES minus NO.
- **Risk at settlement** is |q| × √(p × (1 − p)): for 1,000 net YES, $500 at 50¢ and $218 at 95¢.
- **The 95¢ figure misleads.** The holder makes 5¢ about 95% of the time and loses 95¢ the rest. The spread of outcomes is smaller, but a single loss is far larger than a single gain.

## An Open-Source Example: poly-maker

@jasperbellx describes the public `warproxxx/poly-maker` repository as coming from a trader who made $700–800 a day at the peak from liquidity rewards. [Source: jasperbellx-2125289953483698663.md] The repository text shown in the post's images lists these parts [Source: image 2125289953483698663_1.png; image 2125289953483698663_0.png]:

- **Fair value:** the depth-weighted price of the live book, adjusted by recent signed trade flow.
- **Quotes:** a YES bid and a NO bid that add up to less than $1. If both fill, the pair merges back into cash, so the bot never has to cross the spread to exit.
- **Skew:** holding YES lowers the YES bid and raises the NO bid. Size shrinks near a soft limit, then the adding side is pulled.
- **Width:** grows with volatility and with measured losses after fills.
- **Limits:** caps per market, per linked event and in total, a daily loss stop, and a halt on stale data. The post cites $450 of total exposure, a $40 daily loss limit and post-only orders.

Each market is in one of five states, checked in this order [Source: image 2125289953483698663_0.png]:

| State | Trigger | Behavior |
|---|---|---|
| HALTED | kill switch, stale data, resolved market | cancel everything |
| EVENT | a sweep or a jump in fair value | pull quotes and wait |
| REDUCE_ONLY | inventory at its limit, or near the end date | exits only |
| TRENDING | steady one-sided flow or rising volatility | lean, widen, half size |
| QUIET | default | stay inside the reward band |

**Limits of this example.** The post says the author of the bot also showed a losing result, that in markets with a small tick the profit comes from rewards and rebates rather than the spread, and that this is "not a ready way to make money". In a reply, the poster says its performance has declined. [Source: jasperbellx-2125289953483698663.md] An earlier source in this knowledge base reports the same peak income for @defiance_cr, who published a bot with the note that it is not profitable in current conditions. This is probably the same bot. [Source: competitive-landscape-market-evolution.md]

## When to Pull the Quotes

**Cancel speed.** In a replay of 376 short crypto markets, clean fills made 13.47¢ a share, and fills that arrived while a 400 ms cancel was travelling lost 7.16¢. Watching the top three levels of the Polymarket book gave warning earlier than watching the spot price alone. Cautions on this result are in [Short-Cycle Crypto Markets](short-cycle-crypto-markets.md). [Source: 0xvacola-2130795768868925524.md]

The 400 ms was the old engine's speed. On the engine Polymarket has used since 14 December 2026, two traders report cancels of about 5 and 33 ms, depending on the connection. [Source: 0xvacola-2132402249582219712.md, replies by the author and @JakoftheShadows] Other makers are fast too: on its first day, about half the depth near the best price in BTC 5-minute markets was gone 100 ms after a jump in Bitcoin, nearly all of it cancelled rather than filled. [Source: 0xvacola-2132905119939264668.md] The measurements are in the section on the new engine in [Short-Cycle Crypto Markets](short-cycle-crypto-markets.md).

**The cancel rule must fit the entry rule.** @DGLL7777's bot placed an order when its edge was at least 1.8% and cancelled it when the edge was below 2.0%, so many good orders were cancelled at once. The case is in [Short-Cycle Crypto Markets](short-cycle-crypto-markets.md). [Source: DGLL7777-2133702099217391904.md]

**Measure what each fill costs.** A maker can compare the price of a fill with the market price a minute later. @danielsapkota used that measure to improve a bot in post-count markets, and reports that the loss per $100 filled fell from $2.75 to $0.70 in two weeks of August 2026. The chart in the post shows a smaller drop. Both are in [Counting Markets: Posts and Spoken Words](counting-markets-posts-and-words.md). [Source: danielsapkota-2132886581056835614.md; image 2132886581056835614_1.jpg]

**Before the event or during it.** @pingyujc scored two months of public trade files from Novig, a US sports exchange, covering over $500M of maker volume. [Source: pingyujc-2131176003246731623.md]

| Maker return after settlement | Return | Volume |
|---|---|---|
| NFL main lines, before the game | +7.9% | $31M |
| NFL player props, before the game | +5.2% | $22M |
| MLB main lines, before the game | +2.6% | $76M |
| MLB, during the game | −1.1% | $5.5M |

The author's advice is to quote before the game only and cancel before the start, because faster feeds pick off live quotes. [Source: pingyujc-2131176003246731623.md] The venue is not Polymarket, the live figure shown is for one sport, and the post gives no intervals. The wallets studied on Polymarket fill mostly during matches. See [In-Play Is Where Sports Flow and Maker Fills Are](in-play-sports-flow-and-maker-fills.md).

## Making Against Taking: One Bettor's Audit

@pingyujc used one projection model two ways: take a good price if it was on the board, otherwise rest an order at the model's price. Over 367 positions from August to October 2026 [Source: pingyujc-2131176003246731623.md]:

| | Positions | Record | Profit | Return |
|---|---|---|---|---|
| Orders that took a price | 189 | 70–112–7 | +$303 | +0.6% |
| Orders that rested | 178 | 106–66–6 | +$18,490 | +28.4% (about ±15) |

The author measured the spread saved at only about 2% of the return. The rest is attributed to thin player markets where no good price was posted yet. Prices moved only 0.11¢ in the hour after the resting orders filled, so they were not being picked off. [Source: pingyujc-2131176003246731623.md]

**Cautions.**

- Resting and taking were not assigned at random. The bettor rested exactly when the market did not already show the model's price, so the two groups contain different bets.
- The numbers disagree with each other. The article gives 107 wins for a subset of the resting orders that had 106 wins in total.
- The X post that links to the article gave different totals when it was read on 2026-12-12: +$22,075 for resting and +$46 for taking. The raw file holds only the article. Check both before quoting either.
- The author is building bots for this kind of trading.

## How Big Is a Real Edge?

One wallet, read from public data on 9 December 2026, had made $531,437 on $107.4M of volume over 471,095 trades, plus $50,596 of rebates. That is 0.49¢ per $1 traded, so $100,000 a month would need about $20M of monthly volume. The author cannot show that the wallet uses this formula. [Source: 0xyanni-2130629574853829062.md]

**Compiler analysis.** The figure depends on what "volume" counts. For another wallet, the profile shows 37.1M while an analysis counts $18.85M in dollars, about half. [Source: herman_m8-2130380787350466893.md; image 2130380787350466893_1.png] If the $107.4M is the profile figure, the return on dollars actually spent would be about twice as high.

**A test without money.** The post suggests logging the mid every minute for a day in one liquid market, computing the two quotes, counting how often a real trade would have hit them, estimating `k` from those counts, and comparing the paper edge with 0.49¢ per $1. [Source: 0xyanni-2130629574853829062.md] That count assumes an order is filled whenever its price trades. @WildTraderB's test shows the bias this hides: the cheap side won 6.28% of the windows that filled and 97.0% of those that did not. [Source: WildTraderB-2128757612770710011.md]

## Sources

- [raw/0xyanni-2130629574853829062.md](../raw/0xyanni-2130629574853829062.md) -- Formula, worked example, binary adjustments and one wallet's scale. Five cards with code. The post's Polymarket links carry a referral code
- [raw/jasperbellx-2125289953483698663.md](../raw/jasperbellx-2125289953483698663.md) -- poly-maker: income sources, design and limits. Two screenshots of the repository
- [raw/0xvacola-2130795768868925524.md](../raw/0xvacola-2130795768868925524.md) -- Fills by cancel speed
- [raw/0xvacola-2132402249582219712.md](../raw/0xvacola-2132402249582219712.md) -- Cancel times on the new engine, in the replies
- [raw/0xvacola-2132905119939264668.md](../raw/0xvacola-2132905119939264668.md) -- How fast quotes are pulled after a Bitcoin jump
- [raw/pingyujc-2131176003246731623.md](../raw/pingyujc-2131176003246731623.md) -- Making against taking on Novig, own account and exchange-wide
- [raw/WildTraderB-2128757612770710011.md](../raw/WildTraderB-2128757612770710011.md) -- Win rate of filled against unfilled orders
- [raw/herman_m8-2130380787350466893.md](../raw/herman_m8-2130380787350466893.md) -- Profile volume against dollars traded for one wallet
- [raw/DGLL7777-2133702099217391904.md](../raw/DGLL7777-2133702099217391904.md) -- A cancel rule that conflicted with the entry rule
- [raw/danielsapkota-2132886581056835614.md](../raw/danielsapkota-2132886581056835614.md) -- Cost per fill after 60 seconds. The post promotes the author's trading platform

## Related

- [Polymarket Making & Trading Strategies](polymarket-trading-strategies.md) -- The two maker paths and the fill-rate problem
- [Fees, Rebates and Who Keeps the Spread](fees-rebates-and-who-keeps-the-spread.md) -- What a maker receives besides the spread
- [Short-Cycle Crypto Markets](short-cycle-crypto-markets.md) -- Cancel speed where it matters most
- [In-Play Is Where Sports Flow and Maker Fills Are](in-play-sports-flow-and-maker-fills.md) -- Timing of sports fills on Polymarket
- [Maker Edge Map from the Public Tape](maker-edge-map-from-the-public-tape.md) -- Measures what all makers earn, by price and timing
- [Financial Mathematics Applied to Prediction Markets](financial-mathematics-for-trading.md) -- Volatility and inventory risk behind the formula
- [Competitive Landscape & Market Evolution](competitive-landscape-market-evolution.md) -- The rise and fall of the solo maker bot
- [Order Caps Choose the Price Band](order-caps-choose-the-price-band.md) -- What a small maker can quote at all
- [Testing a Strategy Without Fooling Yourself](testing-a-strategy-without-fooling-yourself.md) -- How to check a quoting rule before using it
- [Data Infrastructure & Production Trading Systems](data-infrastructure-production-systems.md) -- Running a quoting loop safely
- [Choosing a Niche by Learning Rate and Reachable Size](niche-selection-by-learning-rate.md) -- Where a small maker should quote
- [Counting Markets: Posts and Spoken Words](counting-markets-posts-and-words.md) -- A maker who built a fair price from past counts

## Open Questions

- What is `k` in real Polymarket markets, and how much does it change between quiet periods and news?
- Does the before-the-game advantage on Novig also exist on Polymarket, after its queue and fees?
- How does the formula's risk term behave near settlement, where the price can only go to 0 or 1?
- What does poly-maker earn today under the rebate tiers of 20 November 2026?
