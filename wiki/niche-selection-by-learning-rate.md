---
title: "Choosing a Niche by Learning Rate and Reachable Size"
type: wiki
origin: generated
date: 2026-12-04
tags: [polymarket, trading-strategies, market-selection, sports, tennis, weather-trading, competition, quantitative-trading]
sources: [outputs/explore-2026-12-04.md, raw/runes_leo-2040805394021589090.md, raw/gemchange_ltd-2025313265551651240.md, raw/WildTraderB-2128757612770710011.md, raw/WildTraderB-2130564493252215112.md, raw/pingyujc-2131176003246731623.md, raw/Mikocrypto11-2130965445398446268.md, raw/herman_m8-2131858427744027080.md, raw/notoddsguy-2132332253531279830.md, raw/herman_m8-2132942830003712487.md, raw/herman_m8-2133302499855479061.md]
source_count: 11
status: draft
last_compiled: 2026-12-19
---

# Choosing a Niche by Learning Rate and Reachable Size

A small account's scarce resource is the number of independent resolved bets it can observe each week, and its one structural advantage is that it fits in markets too small for large makers to bother with. Liquid top-league football scores badly on both: 8.7 events a day, behind queues of tens of thousands of shares. All soccer resolves 129 events a day and tennis 323. Whether the small markets pay is not yet shown; one week of data gives a hint, not a result.

## How to Read This Article

This page is **generated**. It was written from the exploration of 2026-12-04. Figures are marked **O** (observed) or **D** (derived). Its confidence is **medium**: the learning-rate argument is arithmetic, and the evidence of an edge in small markets is one week.

## The Two Criteria

**Learning rate.** An edge of `e` per share near 50¢ needs about `(1.96 × 0.5 ÷ e)²` independent bets to be told apart from zero: about 380 for 5¢ and about 1,070 for 3¢ (D). Bets inside one event share an outcome, so the count that matters is resolved events. A family with 9 events a day yields 60 a week; one with 300 a day yields 2,000.

**Reachable size.** A 5-share order matters only where it can be near the front of the queue. In the top football leagues the two orders the trading project placed sat behind 138,176 and 68,915 shares (O). In a market whose whole volume is a few thousand shares, the queue is short and a large maker has little reason to be there.

Leo's category framework in the strategies article asks for three things: a structured data source, data at least daily, and at least six months of history. [Source: polymarket-trading-strategies.md § Category Selection Framework] The two criteria above add what that framework leaves out for a small account: how fast the evidence accumulates, and whether the account can get filled.

## Seven-Day Census, 2026-11-27 → 12-03

[Source: outputs/explore-2026-12-04.md § 2.5, § 2.6; outputs/explore-2026-12-04-data/flow-taskC_summary.json; outputs/explore-2026-12-04-data/web-research-brief.md § 4]

| Family | Events per day | Median volume per event (shares) | Tokens ≤ $0.20 at start | Taker fee rate | Notes |
|---|---|---|---|---|---|
| Football 3-way, seven leagues | 8.7 | 619,245 | 20% | 0.05 | the trading project's two orders sat behind 68,915 and 138,176 shares |
| All soccer match results | 129 | 16,393 | 23% | 0.05 | median resting liquidity $29,557 per event in the next 24 h |
| Tennis match winner | 323 | 2,999 when traded | 21% | 0.05 | 29% never trade; median resting liquidity $797; at least some markets are `version` v2 |
| Weather daily temperature | 78 | 14,718 | 61% | 0.01 | public forecasts as fair value; 587 markets reward-funded; `version` v2 |
| Crypto up/down, 5 min to daily | 3,295 | 53 to 1,062 | 0% | 0.05 on BTC 5- and 15-minute markets, 0.01 on other crypto | bots are 55–62% of 5- and 15-minute volume (secondary source); taker delay 150 ms |
| Esports match winner | 59 | 21,985 | 5% | 0.05 | median resting liquidity $3,029 |
| NBA / NFL / NHL games | 7.4 / 2.0 / 6.9 | 1,531,557 / 2,005,638 / 162,489 | not measured | 0.05 | |

Counts, volumes and liquidity are observed. The ≤ $0.20 share is derived from small seeded samples.

## What One Week Shows About Small Markets

[Source: outputs/explore-2026-12-04.md § 2.4]

- **On average, nothing.** Maker profit per share in soccer events under 5,000 shares was −0.61¢ (interval −2.68 to +1.49). Small markets do not pay makers more as a group.
- **One asymmetry.** In those same events, in-play, makers who bought the token above $0.80 made 3.2¢ a share (interval 1.1 to 4.8), and makers who bought the token at or below $0.20 lost 3.9¢ (interval −5.7 to −1.8). A similar cell appears pre-match in events of 5,000–50,000 shares.
- **The pool is small.** The two soccer cells above $0.80 hold about $7,700 of maker profit for the week, for all makers together.

The last point is the other face of "where size cannot follow". A niche too small for large makers is also too small to earn much. Its value to a small account is as a place to learn cheaply and quickly, more than as an income.

## A Tension with the Competitive-Landscape Article

Not resolved here.

- *Existing article:* returns are concentrated; 0.04% of addresses captured 71% of all realized gains, and the remaining edge is narrow. [Source: competitive-landscape-market-evolution.md § The Concentration of Returns]
- *This page:* a small account should go where the large accounts are absent.
- Both can hold. The concentration figure describes where the dollars are. This page is about where a small account can get evidence. If the small markets turn out to hold no edge, the concentration article's pessimism stands unqualified.

## How the Candidates Compare

A summary of the census against the two criteria. It ranks nothing; the edge column is empty until measured.

| Family | Learning rate | Reachable by 5 shares | Fair-value source | Known obstacle |
|---|---|---|---|---|
| Top-league football | low | no | sportsbooks | queue; flow is 61% in-play |
| Long-tail soccer | high | likely | sportsbooks, thinner coverage | one week of evidence; small pool |
| Tennis | highest | likely | sportsbooks | a speed taker leads the tape in-play; many dead markets; v2 markets |
| Weather | medium | likely | public forecasts | v2 markets; scored on the tape by nobody yet |
| Short-cycle crypto | very high | yes | spot price | bots and latency |
| Esports | medium | unknown | thin | few cheap tokens; little data |

[Source: outputs/explore-2026-12-04.md § 2.2, § 2.6; weather-trading-bots.md; latency-arbitrage-bots.md]

## Limits

- One week of census and one week of edge data.
- The tennis edge read covers 58 of 1,376 markets.
- About 60 cells were examined without a correction for multiple comparisons.
- "Reachable" is inferred from volume. Queue lengths in small markets were not measured.

## Evidence by Market Family

**Short-cycle crypto: the fastest learning and the hardest opponents.** One asset's 5-minute market resolves 288 times a day (D). That speed let @WildTraderB settle the question on a momentum rule in 8 days and 2,231 windows. The answer was no. Of the ten lastingly profitable wallets the author found, most were in BTC 5-minute markets, and the five examined got about half or more of their profit from rebates. [Source: WildTraderB-2128757612770710011.md; WildTraderB-2130564493252215112.md] A high learning rate makes a mistake cheap to discover. It does not make an edge likely.

**Thin books: one supporting case.** @pingyujc's resting orders on Novig player props returned +28.4% (about ±15) on 178 positions. The median market had only about $5,472 of pregame volume. The author credits books that were thin or had no price yet. [Source: pingyujc-2131176003246731623.md] This fits the argument of this page. It needed a working projection model, and the cautions are listed in [Quoting Mechanics for a Polymarket Maker](quoting-mechanics-for-makers.md).

**Thin side markets: the profit came from broken bots.** The wallet goofyseal8299 left bids at 1¢ to 3¢ on side markets that hardly anyone trades, such as single-map winners and total kills. Bots that thought the result was decided bought the other side at 97–99¢ and filled those bids. Seven such trades on 4 and 5 December, five in esports and two in tennis, turned $303 into $18,131. Five paid out. [Source: Mikocrypto11-2130965445398446268.md; image 2130965445398446268_1.jpg] **Compiler analysis:** that is about 27% of the $66.9K total profit the post reports. Seven trades are far too few to call a rate, and the income ends when the bots are fixed.

A larger record shows how rare such mistakes can be. One sports bot lost on 167 of the 59,184 positions it bought at 99¢ or higher, or 0.28%. [Source: herman_m8-2131858427744027080.md; image 2131858427744027080_1.png] It is one wallet, and other bots may be less careful. See [Buying Nearly Decided Outcomes](buying-nearly-decided-outcomes.md).

**Esports: one large taker in Dota 2.** A wallet that trades only Dota 2 has kept $690.8K after fees and rebates on 41,364 trades. Its last 1,500 trades came a median of 8 seconds apart. [Source: notoddsguy-2132332253531279830.md] A small account in that niche would meet a fast and probably automated opponent. The wallet's accounts are in [Fees, Rebates and Who Keeps the Spread](fees-rebates-and-who-keeps-the-spread.md).

**Post counts and spoken words: profitable wallets, slow evidence.** The census above did not cover these markets. One wallet traded 258 post-count events in 13 months, and another 490 word events in 28 months. [Source: herman_m8-2132942830003712487.md; image 2132942830003712487_0.png; herman_m8-2133302499855479061.md; image 2133302499855479061_2.png] **Compiler analysis:** that is four to five events a week each. At that pace the 380 independent bets needed to confirm a 5¢ edge near 50¢ would take more than a year and a half. Other events may have been open that these wallets skipped. The wallets are described in [Counting Markets: Posts and Spoken Words](counting-markets-posts-and-words.md).

**Reading the concentration figure.** The "0.04% of addresses" above is 668 addresses in a December 2025 study. See the correction in [Competitive Landscape & Market Evolution](competitive-landscape-market-evolution.md). [Source: WildTraderB-2130564493252215112.md; image 2128757612770710011_0.jpg]

## Sources

- [outputs/explore-2026-12-04.md](../outputs/explore-2026-12-04.md) -- Exploration of 2026-12-04: wallet tear-downs (§ 2.2), edge by event size (§ 2.4), venue rules (§ 2.5), census (§ 2.6)
- [outputs/explore-2026-12-04-data/web-research-brief.md](../outputs/explore-2026-12-04-data/web-research-brief.md) -- The exploration's web research brief: fee rates by family, reward funding, and the short-cycle crypto figures with their links
- [raw/runes_leo-2040805394021589090.md](../raw/runes_leo-2040805394021589090.md) -- Leo's category framework, as compiled in the strategies article
- [raw/gemchange_ltd-2025313265551651240.md](../raw/gemchange_ltd-2025313265551651240.md) -- Concentration figures, as compiled in the competitive-landscape article
- [raw/WildTraderB-2128757612770710011.md](../raw/WildTraderB-2128757612770710011.md) -- Forward test speed and persistence in BTC 5-minute markets
- [raw/WildTraderB-2130564493252215112.md](../raw/WildTraderB-2130564493252215112.md) -- Rebate shares; the 668-address correction
- [raw/pingyujc-2131176003246731623.md](../raw/pingyujc-2131176003246731623.md) -- Resting orders in thin player-prop markets
- [raw/Mikocrypto11-2130965445398446268.md](../raw/Mikocrypto11-2130965445398446268.md) -- Bids at 1¢ to 3¢ in thin esports and tennis side markets
- [raw/herman_m8-2131858427744027080.md](../raw/herman_m8-2131858427744027080.md) -- How often one sports bot lost at 99¢ and up. The post's wallet link carries a referral code
- [raw/notoddsguy-2132332253531279830.md](../raw/notoddsguy-2132332253531279830.md) -- A fast taker in Dota 2 markets
- [raw/herman_m8-2132942830003712487.md](../raw/herman_m8-2132942830003712487.md) -- Number of post-count events one wallet traded. The post's wallet link carries a referral code
- [raw/herman_m8-2133302499855479061.md](../raw/herman_m8-2133302499855479061.md) -- Number of word events one wallet traded. The post's wallet link carries a referral code

## Related

- [Polymarket Making & Trading Strategies](polymarket-trading-strategies.md) -- The category selection framework this page extends
- [Competitive Landscape & Market Evolution](competitive-landscape-market-evolution.md) -- Concentration of returns; the tension above
- [Weather Trading & Data-Driven Bots](weather-trading-bots.md) -- The second candidate niche
- [Latency Arbitrage Bots on Polymarket](latency-arbitrage-bots.md) -- Why short-cycle crypto is not a small account's niche
- [Tennis In-Play Two-Sided Trading (thestingsnake Case Study)](tennis-in-play-two-sided-trading.md) -- The incumbent in in-play tennis
- [Maker Edge Map from the Public Tape](maker-edge-map-from-the-public-tape.md) -- The method that fills in the edge column
- [Order Caps Choose the Price Band](order-caps-choose-the-price-band.md) -- Why the share of cheap tokens matters
- [In-Play Is Where Sports Flow and Maker Fills Are](in-play-sports-flow-and-maker-fills.md) -- Timing of sports flow
- [Fees, Rebates and Who Keeps the Spread](fees-rebates-and-who-keeps-the-spread.md) -- Fee rates by family
- [Short-Cycle Crypto Markets](short-cycle-crypto-markets.md) -- The family with the highest learning rate, and who trades it
- [Testing a Strategy Without Fooling Yourself](testing-a-strategy-without-fooling-yourself.md) -- Turning a high event count into a fair test
- [Quoting Mechanics for a Polymarket Maker](quoting-mechanics-for-makers.md) -- How a small maker would quote the chosen niche
- [Buying Nearly Decided Outcomes](buying-nearly-decided-outcomes.md) -- The bots on the other side of the 1¢ to 3¢ bids
- [Counting Markets: Posts and Spoken Words](counting-markets-posts-and-words.md) -- A family with few events a week and little competition on price

## Open Questions

- Does the small-market asymmetry hold on other weeks, with the cells fixed in advance?
- How long are the queues in soccer events under 50,000 shares, pre-match and in-play?
- Do daily-temperature markets misprice against public forecasts by more than the 0.01 fee rate, when scored on the tape?
- Can the trading system place orders on `version` v2 markets at all?
- How many of the 323 daily tennis events have a sportsbook price to compare against?
- How often do bots still buy a losing side at 97–99¢ in small side markets, and how long is the queue at 1¢?
