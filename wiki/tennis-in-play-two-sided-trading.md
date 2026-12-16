---
title: "Tennis In-Play Two-Sided Trading (thestingsnake Case Study)"
type: wiki
tags: [polymarket, sports, tennis, in-play, arbitrage, trading-strategies, favorite-longshot-bias, fees-and-rebates]
sources: [raw/Mikocrypto11-2127276086677700915.md, raw/runes_leo-2026824251165258235.md, raw/herman_m8-2130380787350466893.md, raw/WildTraderB-2128757612770710011.md, raw/gaserdgg-2130949959415480371.md, raw/gaserdgg-2131346400856178778.md, raw/Mikocrypto11-2130965445398446268.md]
evidence_images: [raw/images/2127276086677700915_1.png, raw/images/2127276086677700915_0.jpg]
source_count: 7
status: draft
last_compiled: 2026-12-13
---

# Tennis In-Play Two-Sided Trading (thestingsnake Case Study)

The Polymarket wallet "thestingsnake" trades only tennis match-winner markets, usually buying both players at different points of a live match. It reportedly netted about +$445K from May to 28 November 2026 after $312K of taker fees and $134K of rebates. The promoting post presents this as a sub-$1 pair arbitrage, but the one-page analysis attached to it shows that most two-sided matches cost $1 or more per pair and lost money, so the result depends on timing and direction rather than on a locked spread. [Source: Mikocrypto11-2127276086677700915.md; image 2127276086677700915_1.png] The wallet's Polymarket profile, shown in a video attached to the post, agrees on lifetime PnL before fees and on the largest win. In the replies, the author agrees that speed is what gets the bot in first, and readers dispute what kind of rebates the $134K was. [Source: Mikocrypto11-2127276086677700915.md; image 2127276086677700915_0.jpg]

## How to Read This Article

There is one source with four layers:

- the **post** (Chinese text by @Mikocrypto11);
- the **image** attached to it, an English one-page note titled "Two-Sided In-Play Trading on Binary Tennis Contracts" that names no author;
- the **profile screenshot**, the first frame of a video attached to the post, showing the wallet's Polymarket profile;
- the **replies** under the post: the author's own, and other accounts' claims, which are attributed by handle.

Claims below say which layer they come from. Paragraphs marked **Compiler analysis** are computed by the compiler from the image's tables and the screenshot. They are not claims made by the source.

- **Verified:** the post's text, fetched from X API v2. The image's internal arithmetic was recomputed (see [Internal Inconsistencies](#internal-inconsistencies)). The profile screenshot agrees with the post on the largest win and with the image on gross PnL.
- **Not verified:** the wallet's trades, fees and rebates. The screenshot shows none of them, and no figure was checked against Polymarket data directly.
- **Incentive:** the author's first reply links to the wallet's profile with a referral code (`polymarket.com/@thestingsnake?via=Miko66`). [Source: Mikocrypto11-2127276086677700915.md]

## The Strategy as Described

The post lists four steps: buy one player during the match; wait for the score to move and the other player's price to fall; buy the other player, keeping the pair cost under $1; then merge and redeem, or hold to settlement. It says the strategy does not predict winners. [Source: Mikocrypto11-2127276086677700915.md]

The image gives the mechanics. A match pays $1 to exactly one player, so for shares of A bought at pA and B bought at pB [Source: image 2127276086677700915_1.png]:

```
C   = pA + pB                locked profit per pair = 1 - C   if C < 1
PnL = q_pair * (1 - C)  +  (qA - qB) * (1{A wins} - pA)
```

The first term is risk-free once both legs are filled. The second is the unhedged remainder. The image adds that tennis prices swing hard on breaks of serve, so each player's cheap moment often comes at a different point of the match, and that **many legs are sold before the end** ("our reconstruction from the fills"). [Source: image 2127276086677700915_1.png]

## Reported Results

| Metric | Value | Layer |
|---|---|---|
| Profile total PnL, before fees | +$623,621 | image |
| PnL shown on the profile | +$627,503.27 | profile screenshot |
| Taker fees paid | -$312,513 | image |
| Rebates received | +$134,084 | image |
| Net result | +$444,580 | image |
| Closed positions / matches | 18,873 / 10,453 | image |
| Matches with both players held | 8,420 (81%) | post, image |
| Median position size | $390 | image |
| Median time, first fill to close | about 2 hours | image |
| Largest single win | $3,021 ($3,021.19 on the profile) | post, image, profile screenshot |
| Markets / trades / trades per day | 10,852 / 309,918 / about 1,600 | post (markets: also image) |
| Markets traded | 10,913 | profile screenshot |
| Total volume | $40.3M | profile screenshot |
| Account joined | May 2026 | profile screenshot |

Realized PnL by month, closed positions before fees: Jun +$34,695, Jul +$139,634, Aug +$82,177, Sep +$111,645, Oct +$148,274, Nov (to the 28th) +$111,735. [Source: image 2127276086677700915_1.png]

**Compiler analysis: the profile figures.** The profile's +$627,503 is within $700 of the image's $628,160 table sum and far above the post's +$445K net, so it does not reflect the fees and rebates the post deducts. Its 10,913 markets traded is a later reading of the post's 10,852 markets. The post's 309,918 trades does not appear on the profile and remains unchecked. The closed positions visible in the screenshot, sorted by PnL, are all cheap legs that won: bought at 8.7c to 40.8c, each made $2,189 to $2,964. The largest single wins therefore come from cheap legs, even though legs bought below 30c lost half their capital in aggregate (see the entry-price table below). [Source: computed from image 2127276086677700915_0.jpg and image 2127276086677700915_1.png]

## What the Post Leaves Out: Most Pairs Cost $1 or More

The post reports only that 85% of matches with a pair cost below $1 were profitable, falling to 49% at $1 or more. It gives neither the size of each group nor its dollar result. [Source: Mikocrypto11-2127276086677700915.md] The image gives both:

| Pair cost C | Matches | Green | Capital | Net before fees | Return |
|---|---|---|---|---|---|
| below $1 | 3,256 | 2,756 (84.6%) | $4,583,608 | +$1,001,367 | 21.8% |
| $1 and above | 5,164 | 2,508 (48.6%) | $9,158,011 | -$495,225 | -5.4% |
| one player only | 2,033 | 1,734 (85.3%) | $942,185 | +$122,018 | 13.0% |

[Source: image 2127276086677700915_1.png]

The image's own risk note: the edge is "thin and speed-bound: when the second leg comes too late, the pair costs more than $1 and those 5,164 matches lost $495,225"; "only a fast, rebate-earning operation keeps the edge"; copying by hand is hard because "the window is one service game". [Source: image 2127276086677700915_1.png]

**Compiler analysis: this is not a locked arbitrage.** If both legs were equal in size and held to settlement, every pair with C at or above $1 would break even or lose, and every pair below $1 would win (both before fees). The table shows 2,508 profitable matches at or above $1 and 500 unprofitable ones below $1. Unequal leg sizes and early exits must therefore drive a large part of PnL, which fits the image's remark that many legs are sold early. [Source: computed from image 2127276086677700915_1.png]

**Compiler analysis: pair cost is an outcome, not an entry rule.** C is known only after the second leg fills. In a two-player market, C falls below $1 roughly when the first player's price rose after entry, and lands above $1 when it fell. "Below $1" therefore largely labels the matches where the first leg was right. Filtering on it when backtesting would be look-ahead bias. Taken together, two-sided matches made +$506,142 on $13.74M of capital, or 3.7% before fees. [Source: computed from image 2127276086677700915_1.png]

**Compiler analysis: sensitivity.** Average result per match was +$307.5 below $1 and -$95.9 at or above it. At those averages the share of two-sided matches ending below $1 must exceed 23.8% to break even before fees, 28.0% after fees net of rebates, and 31.2% after fees with no rebates. The wallet achieved 38.7% (3,256 of 8,420). Fees and rebates are spread evenly per match here, which is an approximation. [Source: computed from image 2127276086677700915_1.png]

## Entry Price and the Favorite-Longshot Pattern

| Average entry | Positions | Won | Capital | Net before fees | Return |
|---|---|---|---|---|---|
| below 30c | 5,016 | 16.4% | $780,354 | -$393,513 | -50.4% |
| 30-50c | 2,780 | 27.5% | $1,622,226 | -$270,648 | -16.7% |
| 50-70c | 3,325 | 65.2% | $3,350,185 | +$431,306 | 12.9% |
| 70-90c | 5,029 | 88.6% | $5,957,687 | +$720,445 | 12.1% |
| 90c and above | 2,723 | 88.1% | $2,973,353 | +$140,570 | 4.7% |

[Source: image 2127276086677700915_1.png]

The image reads this as a hedge: "The cheap legs lose money on their own; they are the hedge that turns a directional position on the leader into a pair." [Source: image 2127276086677700915_1.png] That describes a **directional position on the leader**, which sits awkwardly with the post's claim that the strategy does not predict winners:

> The post (raw/Mikocrypto11-2127276086677700915.md) claims the strategy is "not predicting who will win" but using live odds swings.
> The image (raw/images/2127276086677700915_1.png) describes "a directional position on the leader" hedged by cheap legs.

The replies lean toward the image's reading. @0xFerb replied that the bot makes its money by moving first in-play on very fast live feeds, and the author answered "是的，更快的速度可以更快的入场" ("yes, faster speed means faster entry"). @TrendsMagician called it a live hedge-arb whose difficulty is predicting who will dominate after the first leg. @DeFiRaptorApp argued that sub-$1 pairs are the result of winning the first leg, not the edge. [Source: Mikocrypto11-2127276086677700915.md]

The direction matches the favorite-longshot bias reported for RN1 in European football (see [Polymarket Making & Trading Strategies](polymarket-trading-strategies.md)), where favorites were underpriced and longshots overpriced. [Source: runes_leo-2026824251165258235.md]

**Compiler analysis: weak evidence for the bias.** Four reasons not to treat this table as a calibration curve:

1. **The legs are not independent.** About 16,840 of 18,873 positions are the two halves of one match. When the favorite leg wins, the cheap leg loses.
2. **"Won" is not a hold-to-settlement win rate.** At 90c and above, an 88.1% win rate held to settlement would return at most about -2.1% per equal-sized stake, yet the table shows +4.7%. Early exits or stake weighting must be involved.
3. **Entries are in-play averages** over many fills, chosen after the score moved, so they are not comparable with pre-match prices.
4. **One wallet, selected because it won.** Figures are also before fees.

## Fees and Rebates

Fees took $312,513 of a stated $623,009 gross, which the post calls "close to half" and the image "about half". [Source: Mikocrypto11-2127276086677700915.md; image 2127276086677700915_1.png]

**Compiler analysis.** Fees were 50.2% of that gross, slightly more than half. As a share of position capital ($14.68M): gross 4.3%, fees 2.1%, rebates 0.9%. Rebates were 30.2% of the net result. Without them the wallet still nets +$310,496, so the strategy is rebate-supported but not rebate-dependent. [Source: computed from image 2127276086677700915_1.png]

Paying taker fees and earning rebates in the same wallet suggests a mix of taker and maker fills, if the rebates are maker rebates. Replies dispute that (see [Replies Under the Post](#replies-under-the-post)). The source does not give the split, and it matters: in the RN1 study the author first misread two-sided buying as "directional betting plus hedging" because the Activity API does not distinguish maker from taker, then reversed the conclusion using on-chain trades. [Source: runes_leo-2026824251165258235.md] This image relies on the Data API and labels its two-sided reading a reconstruction. [Source: image 2127276086677700915_1.png]

## Replies Under the Post

The post had 20 replies when re-fetched on 2 December 2026, four of them by the author. Replies by other accounts are their own claims and were not checked. [Source: Mikocrypto11-2127276086677700915.md]

**The author on speed and copying.** The author agreed with @0xFerb that speed is what gets the bot in first (quoted above). To @ZONGHAIZHANG they advised against copy-trading: "但是不建议跟单，普通人很难做到这个程度" ("copy-trading is not recommended; ordinary people can hardly reach this level"). A third reader asked whether latency is the obstacle for ordinary traders and got no answer. [Source: Mikocrypto11-2127276086677700915.md]

**A reader's check of the profile, partly a misreading.** @ZONGHAIZHANG confirmed the largest win (about $3,021) and lifetime PnL (about +$627.5K) against the profile, then claimed the "official trade count" is 10,913, not the post's 309,918. The profile screenshot labels 10,913 as markets traded (交易过的市场), which agrees with the post's 10,852 markets. The trade count is unconfirmed, not contradicted. [Source: Mikocrypto11-2127276086677700915.md; image 2127276086677700915_0.jpg]

**What the rebates were, disputed:**

> The post (raw/Mikocrypto11-2127276086677700915.md) calls the $134K "流动性返利" (liquidity rebates).
> @ZONGHAIZHANG (reply in the same file) claims the official figure of about $134.3K is taker rebates ("吃单返佣") and that maker rebates were about $1.
> @DeFiRaptorApp (reply in the same file) calls the same $134K maker rebates.

If the taker reading is right, the wallet is close to a pure taker. That would weaken the reconciliation in [Polymarket Making & Trading Strategies](polymarket-trading-strategies.md) between this wallet and Leo's view that pure taker strategies are becoming unviable. No source in this knowledge base settles which reading is correct.

**@DeFiRaptorApp's reading of the image.** In a three-post thread, the account repeats the 61% (5,164 of 8,420) and -$495K figures and argues that "Sub-$1 pairs aren't the edge — they're the result of winning Leg 1 first", the same point as the compiler analysis above. It says "100% of its alpha" comes from sniping stale 50–90c favorites "in slow Challenger/ITF books", calling the $312K of taker fees "latency sniping". It describes the losing legs below 30c as exit hedges, bought once a 55–75c favorite breaks serve and merged to $1 on-chain to recycle capital in about two hours. The thread ends by promoting the account's own whale tracker. [Source: Mikocrypto11-2127276086677700915.md]

**Compiler analysis.** The entry-price table supports the direction: entries at 50–90c made +$1.15M, entries below 50c lost $664K, and entries at 90c and above made $141K. The image does not support the Challenger/ITF claim: its tour split counts ATP and Challenger together (11,817 positions) and gives no PnL by tour. The "about two hours" matches the image's median time from first fill to close, so the thread may have taken it from there. [Source: computed from image 2127276086677700915_1.png]

**Other claims.** @Ethan20230921 writes, in Japanese, that the wallet was also strong in "Eゲーム" (probably esports), and that they found it about six months ago and followed it with a bot for a while. That contradicts the post's "only tennis" and is unverified: the positions visible in the profile screenshot are all tennis. The other replies restate the post, react in a word, liken it to surebetting, or link to a tennis-data site. [Source: Mikocrypto11-2127276086677700915.md; image 2127276086677700915_0.jpg]

## Worked Examples

| Match | Leg 1 | Leg 2 | C | Time | Net |
|---|---|---|---|---|---|
| Cincinnati: Jodar vs Shapovalov | Shapovalov 52.2c | Jodar 23.9c | 76.1c | 3 h 27 m | +$1,755 |
| WTA Finals: Kostyuk vs Gauff | Gauff 77.1c | Kostyuk 13.6c | 90.7c | 2 h 10 m | +$1,467 |

[Source: image 2127276086677700915_1.png] The post shows only the Cincinnati match. [Source: Mikocrypto11-2127276086677700915.md]

**Compiler analysis.** If fully paired, these imply about 7,343 pairs (about $5,588 of cost) and about 15,774 pairs (about $14,307). Against a median position of $390, they are outliers, not typical trades. [Source: computed from image 2127276086677700915_1.png]

## Implications for a Maker-Only System

**Compiler analysis.** The strategy as reported needs taker access for at least part of its fills, in-play quoting, and a second leg placed within about one service game. A system restricted to post-only orders cannot cross the spread to complete a pair, so its second leg fills only when the market comes to it, and it carries the unhedged remainder otherwise. The transferable finding is a risk lesson: **leg risk, rather than pair cost, decides the outcome**, and any two-leg strategy should be evaluated on all started pairs, including those that completed badly or never completed. [Source: computed from image 2127276086677700915_1.png]

## Internal Inconsistencies

Recomputed from the image. None changes the overall picture, but they limit how precisely the figures can be quoted.

- **Gross PnL has three values:** $623,621 (section 1), $623,009 (risk note), and $628,160 (the sum of each of the pair-cost, entry-price and monthly tables). The stated net of $444,580 follows from $623,009 only; $623,621 would give $445,192, and $628,160 would give $449,731.
- **Tour split:** ATP and Challenger 11,817 + WTA 5,252 + ITF 1,802 = 18,871, against 18,873 stated positions.
- **Start date:** the header says "since May 2026", but the monthly table starts in June and already accounts for the full $628,160. The profile screenshot dates the account to May 2026, which fits the header.
- **Consistent:** match counts (10,453), positions by entry price (18,873), and capital ($14.68M in both tables, within $1 of rounding).

## Added 2026-12-12: Related Evidence From Other Markets

**Pairs elsewhere look the same.** The crypto wallet almach also buys both sides at different moments. Of 1,048 windows, 650 were two-sided, and 399 of those cost under $1 a pair. [Source: herman_m8-2130380787350466893.md; image 2130380787350466893_1.png] That is 61% of its two-sided windows, where 61% of this wallet's two-sided matches cost $1 **or more**. [Source: latency-arbitrage-bots.md] @WildTraderB's live attempt at pairs never filled both sides. [Source: WildTraderB-2128757612770710011.md]

**Trading the price swing failed in the NFL.** @gaserdgg tested 21 in-game rules on 476 NFL games. Prices gave back about 1.1¢ after a jump of 8 points or more, less than the roughly 2¢ it costs to enter as a taker. [Source: gaserdgg-2130949959415480371.md] This wallet's approach depends on the same kind of swing. Tennis may differ, because the score changes the price more often, but nobody has tested it here.

**A tennis market can settle 50-50.** In a test of combos, 8 tickets paid half because a tennis leg settled 50-50. Six of them contained the same match, Jones against Uchiyama in Nonthaburi. The author did not look into why, and notes that the rules cover cancellations, ties and retirements. [Source: gaserdgg-2131346400856178778.md] Another source shows the same on two total-games markets of one match, Zarate against Marcondes, where bids at 2¢ and 3¢ were paid 50¢. [Source: Mikocrypto11-2130965445398446268.md; image 2130965445398446268_1.jpg] **Compiler analysis:** a complete pair still pays $1 in that case. A single leg pays 50¢, which hurts the holder of a favorite and helps the holder of an underdog. A bot that buys the apparent winner at 98¢ loses about half its money.

## Sources

- [raw/Mikocrypto11-2127276086677700915.md](../raw/Mikocrypto11-2127276086677700915.md) -- Post by @Mikocrypto11 (30 Nov 2026): strategy steps, headline PnL, fee and rebate totals, Cincinnati example. Also 20 replies: the author's profile link and answers on speed and copy-trading, and readers' claims about the trade count, the rebates and the edge. Fetched from X API v2 on 2 Dec 2026, replacing an earlier Grok copy whose post text was the same
- [raw/images/2127276086677700915_1.png](../raw/images/2127276086677700915_1.png) -- One-page analysis attached to the post: PnL equation, pair-cost, entry-price and monthly tables, second worked example, risk note. Stated data source: Polymarket Data API, 28 Nov 2026
- [raw/images/2127276086677700915_0.jpg](../raw/images/2127276086677700915_0.jpg) -- First frame of a video attached to the post: the wallet's Polymarket profile (joined May 2026, PnL +$627,503.27, largest win $3,021.19, 10,913 markets traded, $40.3M volume) and its closed positions sorted by PnL
- [raw/runes_leo-2026824251165258235.md](../raw/runes_leo-2026824251165258235.md) -- RN1 study, used for the favorite-longshot comparison and the maker/taker data caveat
- [raw/herman_m8-2130380787350466893.md](../raw/herman_m8-2130380787350466893.md) -- Share of a crypto wallet's pairs under $1
- [raw/WildTraderB-2128757612770710011.md](../raw/WildTraderB-2128757612770710011.md) -- A live pair test without paired fills
- [raw/gaserdgg-2130949959415480371.md](../raw/gaserdgg-2130949959415480371.md) -- In-game price swings in NFL markets
- [raw/gaserdgg-2131346400856178778.md](../raw/gaserdgg-2131346400856178778.md) -- Tennis legs that settled 50-50
- [raw/Mikocrypto11-2130965445398446268.md](../raw/Mikocrypto11-2130965445398446268.md) -- Two more tennis markets that settled 50-50

## Related

- [Polymarket Making & Trading Strategies](polymarket-trading-strategies.md) -- RN1 case study: the same two-sided buying pattern read as market making, and the football favorite-longshot data this pattern resembles
- [Arbitrage Detection & Mathematical Foundations](arbitrage-detection-mathematical-foundations.md) -- Simultaneous buy-both-under-$1 arbitrage and non-atomic leg risk; this article is the sequential, unlocked version
- [Latency Arbitrage Bots on Polymarket](latency-arbitrage-bots.md) -- The post compares this strategy with two-sided trading in short-cycle BTC markets; both depend on speed
- [Competitive Landscape & Market Evolution](competitive-landscape-market-evolution.md) -- Rebates as a moat, and edge decay against this wallet's monthly PnL
- [Data Infrastructure & Production Trading Systems](data-infrastructure-production-systems.md) -- Data API limits when reverse-engineering a wallet
- [Simulation & Probability Modeling for Prediction Markets](simulation-and-probability-modeling.md) -- Modeling the second-leg fill as a path-dependent event
- [Financial Mathematics Applied to Prediction Markets](financial-mathematics-for-trading.md) -- The unhedged remainder is a binary, not normal, exposure
- [Weather Trading & Data-Driven Bots](weather-trading-bots.md) -- Another single-niche bot promoted by the same author; its edge is data rather than price path
- [In-Play Is Where Sports Flow and Maker Fills Are](in-play-sports-flow-and-maker-fills.md) -- Measured 2026-12-04: this wallet is 99% taker with $1.00 of maker rebates; records a contradiction with the rebate figures here [Source: generated exploration 2026-12-04]
- [Fees, Rebates and Who Keeps the Spread](fees-rebates-and-who-keeps-the-spread.md) -- What a taker pays by price, and who receives rebates [Source: generated exploration 2026-12-04]
- [Order Caps Choose the Price Band](order-caps-choose-the-price-band.md) -- The entry-price table set beside other return-by-price evidence [Source: generated exploration 2026-12-04]
- [Maker Edge Map from the Public Tape](maker-edge-map-from-the-public-tape.md) -- A way to score every print, not only completed pairs [Source: generated exploration 2026-12-04]
- [Choosing a Niche by Learning Rate and Reachable Size](niche-selection-by-learning-rate.md) -- Tennis as a niche: 323 events a day, many of them untraded [Source: generated exploration 2026-12-04]
- [Short-Cycle Crypto Markets](short-cycle-crypto-markets.md) -- Two-sided buying in 5-minute crypto markets
- [Testing a Strategy Without Fooling Yourself](testing-a-strategy-without-fooling-yourself.md) -- Why results must not be filtered by final pair cost
- [Cross-Venue Gaps and Settlement Rules](cross-venue-gaps-and-settlement-rules.md) -- Reading the settlement rule before holding a position
- [Buying Nearly Decided Outcomes](buying-nearly-decided-outcomes.md) -- A wallet that buys tennis matches when they look finished, and what a 50-50 settlement costs such a buyer

## Open Questions

- What is the wallet's maker/taker split per leg? If first legs are mostly maker and second legs mostly taker, the fee drag sits on the hedge.
- What does the full distribution of started pairs look like by first-leg price, including the never-completed legs inside "one player only"? Those 2,033 matches were 85.3% green, probably because a winning first leg never needed a hedge.
- Does any edge survive with post-only orders on both legs?
- Is the entry-price pattern a genuine in-play favorite-longshot bias, or a mechanical result of paired legs? A test would use one leg per match, held to settlement, net of fees, across many wallets.
- Which gross PnL figure is correct, and does the Data API's closed-position set omit unredeemed losing positions?
- Were the $134K maker (liquidity) rebates, as the post and one reply say, or taker rebates, as another reply says? The answer decides whether the wallet is close to a pure taker.
- Is 309,918 the wallet's trade count? The profile screenshot shows markets traded, not trades.
- Did the wallet trade anything besides tennis? One reply says it was also strong in esports.
- How often do tennis markets settle 50-50, and does the wallet hold single legs when it happens?
