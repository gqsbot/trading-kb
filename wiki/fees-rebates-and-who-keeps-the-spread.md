---
title: "Fees, Rebates and Who Keeps the Spread"
type: wiki
origin: generated
date: 2026-12-04
tags: [polymarket, fees-and-rebates, market-making, liquidity-rewards, competition, sports, wallet-analysis]
sources: [outputs/explore-2026-12-04.md, raw/runes_leo-2026824251165258235.md, raw/Mikocrypto11-2127276086677700915.md, raw/gemchange_ltd-2025313265551651240.md]
source_count: 4
status: draft
last_compiled: 2026-12-05
---

# Fees, Rebates and Who Keeps the Spread

A maker's income on Polymarket has three parts: the spread it earns minus what it loses to better-informed takers, maker rebates, and liquidity rewards. Since 2026-11-20 rebates start at $200,000 of monthly maker volume, and rewards need quotes of at least 20 shares. A small maker therefore receives the first part only, and for the venue's largest sports maker that part was +0.15% of its fills over the last 31 days.

## How to Read This Article

This page is **generated**. It was written from the exploration of 2026-12-04. Rule values were read from the venue's documentation and market objects on that day; figures are marked **O** (observed) or **D** (derived). Where a measurement disagrees with an existing article, both readings are given; no existing article has been edited.

## The Rules in Force on 2026-12-04

[Source: outputs/explore-2026-12-04.md § 2.5; outputs/explore-2026-12-04-data/web-research-brief.md § 1]

| Rule | Value | Mark |
|---|---|---|
| Taker fee | `rate × p × (1 − p)` per share | O, venue fee documentation |
| Sports rate | 0.05 since 2026-07-10 (0.03 before) | O, venue changelog |
| Weather rate | 0.01 | O |
| Crypto rate | 0.05 on BTC 5- and 15-minute markets; 0.01 on other crypto | O |
| Maker fee | none | O |
| Maker rebates | volume tiers since 2026-11-20, replacing daily pools: nothing below $200,000 of 30-day maker volume (weighted by `p × (1 − p)`), then tiers of 3%, 7%, 10% and 15% at $200,000, $1M, $4M and $10M. On 2026-07-10 the sports maker rebate had already fallen from 25% to 15% | O, venue maker-rebates page and changelog |
| Liquidity rewards | the smallest non-zero minimum size across 8,957 funded markets is 20 shares | O, CLOB rewards endpoint |
| Rewards on game markets | EPL and tennis game markets carry a 50-share minimum and a 4.5¢ maximum spread, but no EPL, La Liga, UCL or ATP/WTA/ITF game market was funded on 12-04; 587 temperature markets were, at a median of about $11 a day each | O |
| Minimum order | 5 shares on every market sampled | O |

What a taker pays, by price, at the sports rate (D, from the formula):

| Price | Fee per share | Fee as a share of the money spent |
|---|---|---|
| $0.10 | 0.45¢ | 4.5% |
| $0.20 | 0.80¢ | 4.0% |
| $0.50 | 1.25¢ | 2.5% |
| $0.80 | 0.80¢ | 1.0% |
| $0.90 | 0.45¢ | 0.5% |

The fee per share peaks at 50¢. As a share of the money spent it is heaviest on cheap tokens.

## One Maker's Month, Decomposed

RN1 bought only, and held every fill to settlement, from 2026-11-03 to 12-04. Its profit on fills is therefore payout minus price. [Source: outputs/explore-2026-12-04.md § 2.3]

| Component | Amount | Share of the $54.6M bought |
|---|---|---|
| Settlement profit on fills, all sports | +$83,350 (D) | +0.15% (95% interval −0.98% to +1.25%) |
| Maker rebates in the same window | $131,514 (O, profile) | +0.24% (D) |

Rebates were larger than the trading profit. By sport, soccer returned +1.18% and tennis −2.14%, both with intervals that include zero. The account's lifetime rebates are $1,338,558 (O).

## One Taker's Fees

thestingsnake is a taker on 99.2% of its fills and has earned $1.00 of maker rebates in its lifetime (O, profile). The source post reports $312,513 of fees paid. Its profile's headline profit of $632,405 minus those fees is $319,892 (D), close to the leaderboard's $314,917 (O). A taker's result is its gross edge minus the fee, with nothing coming back. [Source: outputs/explore-2026-12-04.md § 2.2]

## What a Small Maker Receives

- **Spread minus adverse selection:** yes. The public tape puts this near zero in liquid markets (see [Maker Edge Map from the Public Tape](maker-edge-map-from-the-public-tape.md)).
- **Rebates:** no, below $200,000 of maker volume in 30 days.
- **Rewards:** no, below 20-share quotes, and on 12-04 not at all on top-league game markets.

The trading project had separately estimated, before the tier change, that rebate-led quoting on football needs an account of $40,000 to $220,000 per leg. [Source: the trading project's own records, not a source in this knowledge base]

## Contradictions with Existing Articles

Neither is resolved here.

**1. Rewards and rebates as a moat.**
- *Existing article:* the reward structure is a moat; two-sided quoting earns about three times the rewards. [Source: competitive-landscape-market-evolution.md § The Reward Structure as Moat]
- *Measured 2026-12-04:* rebates are tiered by volume since 2026-11-20, and no top-league game market was reward-funded that day. [Source: outputs/explore-2026-12-04.md § 2.5]
- *How both can hold:* the moat is real for accounts above the tiers. For accounts below them it is a wall, not an income.

**2. The tennis wallet's rebates.**
- *Existing articles and their source post:* $134,084 of rebates made up about 30% of the wallet's +$444,580 net. [Source: competitive-landscape-market-evolution.md § Counter-Evidence; tennis-in-play-two-sided-trading.md]
- *Measured 2026-12-04:* $1.00 of maker rebates, lifetime. [Source: outputs/explore-2026-12-04.md § 2.2]

## Independent Literature

As gathered in the exploration; not ingested as raw sources. [Source: outputs/explore-2026-12-04.md § 2.7]

- Kalshi, 300,000+ contracts: makers lose less than takers at every price, and makers buying at 50¢ and above earn +1.9% after commission (Bürgi, Deng & Whelan, January 2026 version).
- Kalshi, 41.6M trades: makers net 1.91¢ per contract on single-name markets and 0.82¢ on broad-based ones (Bartlett & O'Hara, July 2026).

## Limits

- RN1's window is 31 days of a two-year history and includes an international break.
- The base on which the rebate tier percentages apply was not verified beyond the venue's page.
- Rule values were read on one day; the venue changes them without notice.

## Sources

- [outputs/explore-2026-12-04.md](../outputs/explore-2026-12-04.md) -- Exploration of 2026-12-04: wallet tear-downs (§ 2.2), RN1's realized margin (§ 2.3), venue rules (§ 2.5), literature (§ 2.7)
- [outputs/explore-2026-12-04-data/web-research-brief.md](../outputs/explore-2026-12-04-data/web-research-brief.md) -- The exploration's web research brief: fee, rebate and reward rules with their documentation links, read 2026-12-04
- [raw/runes_leo-2026824251165258235.md](../raw/runes_leo-2026824251165258235.md) -- RN1 study, as compiled in the strategies article
- [raw/Mikocrypto11-2127276086677700915.md](../raw/Mikocrypto11-2127276086677700915.md) -- thestingsnake post: fee and rebate totals
- [raw/gemchange_ltd-2025313265551651240.md](../raw/gemchange_ltd-2025313265551651240.md) -- Source of the competitive-landscape article's moat argument

## Related

- [Competitive Landscape & Market Evolution](competitive-landscape-market-evolution.md) -- The moat argument; contradiction 1 above
- [Tennis In-Play Two-Sided Trading (thestingsnake Case Study)](tennis-in-play-two-sided-trading.md) -- The rebate dispute; contradiction 2 above
- [Polymarket Making & Trading Strategies](polymarket-trading-strategies.md) -- The two maker paths and the fill-rate wall
- [In-Play Is Where Sports Flow and Maker Fills Are](in-play-sports-flow-and-maker-fills.md) -- Where those fills happen
- [Maker Edge Map from the Public Tape](maker-edge-map-from-the-public-tape.md) -- Measures the spread-minus-adverse-selection term
- [Order Caps Choose the Price Band](order-caps-choose-the-price-band.md) -- The fee is heaviest on the cheap tokens a small cap admits
- [Choosing a Niche by Learning Rate and Reachable Size](niche-selection-by-learning-rate.md) -- Weather carries a fee one-fifth of the sports rate

## Open Questions

- On what base do the rebate tier percentages apply, and how is "maker volume" weighted?
- How did RN1's fills-only return look before the 2026-07-10 fee change, which raised what its counterparties pay?
- Which markets are reward-funded on a typical day, and do any of them accept a 20-share quote from a small account at a sensible price?
- Does the fee wedge open a band where a maker's quote is better for a taker than crossing the spread, and can a small maker sit there?
