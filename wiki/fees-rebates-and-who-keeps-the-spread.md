---
title: "Fees, Rebates and Who Keeps the Spread"
type: wiki
origin: generated
date: 2026-12-04
tags: [polymarket, fees-and-rebates, market-making, liquidity-rewards, competition, sports, wallet-analysis]
sources: [outputs/explore-2026-12-04.md, raw/runes_leo-2026824251165258235.md, raw/Mikocrypto11-2127276086677700915.md, raw/gemchange_ltd-2025313265551651240.md, raw/0xSurferX-2129593585817243716.md, raw/WildTraderB-2128757612770710011.md, raw/WildTraderB-2130564493252215112.md, raw/herman_m8-2130380787350466893.md, raw/RohOnChain-2115480282577117588.md, raw/0xvacola-2130795768868925524.md, raw/PinacleTerminal-2131868035690475523.md, raw/dylancookquant-2131874254220136900.md, raw/herman_m8-2131858427744027080.md, raw/0xyanni-2132789140152541618.md, raw/notoddsguy-2132332253531279830.md, raw/herman_m8-2132942830003712487.md, raw/herman_m8-2133302499855479061.md, raw/herman_m8-2132541132852576530.md, raw/herman_m8-2132225127739765163.md]
source_count: 19
status: draft
last_compiled: 2026-12-19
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

## What Kalshi Charges a Taker

Two posts give the same formula for Kalshi's standard taker fee: `0.07 × contracts × p × (1 − p)`. [Source: PinacleTerminal-2131868035690475523.md; dylancookquant-2131874254220136900.md; image 2131874254220136900_0.jpg] @dylancookquant adds that each order's fee is rounded up to the next cent, and that some markets charge a different fee. [Source: dylancookquant-2131874254220136900.md; image 2131874254220136900_0.jpg] Neither post was checked against Kalshi's own fee schedule.

**Compiler analysis.** Fee as a share of the money spent, computed from the two formulas. The Kalshi columns include the rounding.

| Price | Kalshi, order of 100 | Kalshi, order of 1 | Polymarket sports, rate 0.05 |
|---|---|---|---|
| 5¢ | 6.8% | 20% | 4.75% |
| 20¢ | 5.6% | 10% | 4.0% |
| 50¢ | 3.5% | 4% | 2.5% |
| 95¢ | 0.36% | 1.1% | 0.25% |

Rounding adds less than 1¢ to an order. That hardly matters on 100 contracts, but it triples the fee on a single contract at 5¢.

The posts differ by a cent on 100 contracts at 5¢. @PinacleTerminal gives $0.33, or 6.7%, and does not mention rounding. @dylancookquant gives 34¢, or 6.8%. [Source: PinacleTerminal-2131868035690475523.md; dylancookquant-2131874254220136900.md] The formula gives 33.25¢ before rounding.

## One Maker's Month, Decomposed

RN1 bought only, and held every fill to settlement, from 2026-11-03 to 12-04. Its profit on fills is therefore payout minus price. [Source: outputs/explore-2026-12-04.md § 2.3]

| Component | Amount | Share of the $54.6M bought |
|---|---|---|
| Settlement profit on fills, all sports | +$83,350 (D) | +0.15% (95% interval −0.98% to +1.25%) |
| Maker rebates in the same window | $131,514 (O, profile) | +0.24% (D) |

Rebates were larger than the trading profit. By sport, soccer returned +1.18% and tennis −2.14%, both with intervals that include zero. The account's lifetime rebates are $1,338,558 (O).

## One Taker's Fees

thestingsnake is a taker on 99.2% of its fills and has earned $1.00 of maker rebates in its lifetime (O, profile). The source post reports $312,513 of fees paid. Its profile's headline profit of $632,405 minus those fees is $319,892 (D), close to the leaderboard's $314,917 (O). A taker's result is its gross edge minus the fee, with nothing coming back. [Source: outputs/explore-2026-12-04.md § 2.2]

**A wallet that paid more in fees than it kept.** @notoddsguy examined a Polymarket wallet that trades only the video game Dota 2. These are real trades by somebody else's wallet, all-time to 7 December 2026. The author does not name the wallet in the saved post. [Source: notoddsguy-2132332253531279830.md]

| Item | Amount |
|---|---|
| Profit shown on the profile, before fees | $1.29M |
| Fees paid | −$899.2K |
| Taker rebates | +$299.3K |
| Maker rebates | +$5.2K |
| Left after fees and rebates | $690.8K |

Only about 10% of its fills look like resting orders, so it pays the taker fee on nearly everything. The path was rough: the largest fall from a peak was $1.75M, more than the $1.29M total profit before fees. A month earlier it was about $533K down, and the last 30 days made $1.22M. The author calls the trading style "a likely read", not a confirmed one. [Source: notoddsguy-2132332253531279830.md]

**Compiler analysis.**

- The post says taker rebates are 44.1% of the final result. That is the share of all rebates. Taker rebates alone are 43.3%.
- The post also quotes a leaderboard profit of $404.9K, counting settled markets only. It does not explain the gap to $690.8K.
- The profile picture in the post shows $1,337,913, not $1.29M. It may have been taken after 7 December. [Source: image 2132332253531279830_1.png]
- The post says the wallet keeps $0.67 of every $100 traded. That may understate it. Fees are 0.87% of the $103.7M volume. At the wallet's average price of 41¢, the sports formula takes about 3% of the dollars spent at today's rate, and about 1.8% at the rate before 10 July 2026. The volume figure may therefore count shares and not dollars, as described in [Data Infrastructure & Production Trading Systems](data-infrastructure-production-systems.md).
- The rebates returned about a third of the fees. Someone copying the trades at small size would pay the same fee rate without that refund.

Price matters as much as volume. Another sports wallet, which opened 87% of its positions at 95¢ or higher, reportedly paid $23,559 in fees, net of refunds, on $42.1M of volume. That is 0.056%. How much of that volume was taker trading is not stated. [Source: herman_m8-2131858427744027080.md; image 2131858427744027080_1.png] See [Buying Nearly Decided Outcomes](buying-nearly-decided-outcomes.md).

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

## Added 2026-12-12: The 20 November Change in Full

From a later ingested post, which cites the venue's fee page and changelog. Its crypto, weather and sports rates match the table above. [Source: 0xSurferX-2129593585817243716.md; image 2129593585817243716_0.jpg]

| Item | Before | After |
|---|---|---|
| Crypto except BTC 5- and 15-minute, taker rate | 0.07 | 0.01 |
| BTC 5- and 15-minute, taker rate | 0.07 | 0.05 |
| Economics, culture, weather | 0.05 | 0.01 |
| Politics other than elections, mentions | 0.04 | 0.01 |
| Elections, finance, tech | 0.04 | 0.05 |
| Maker rebates | daily pools of 15–25% | tiers of 3, 7, 10 and 15%; nothing under $200K |
| Taker rebates, Bronze and Silver | 3–8% | none |
| Taker rebates, Gold / Platinum / Diamond | 18 / 32 / 44% | 10 / 25 / 40% |
| Taker rebates, new Onyx tier ($75M in 30 days) | none | 60% |
| Volume multipliers | up to 2.3× | none |

Unchanged: sports at 0.05, geopolitics at zero, no maker fee, and liquidity rewards. The table covers polymarket.com and not Polymarket US, where another author gives a crypto taker rate of 0.11. [Source: image 2129593585817243716_0.jpg; 0xvacola-2130795768868925524.md]

**What "$200,000 of volume" means.** A reader says the tiers count shares × p × (1 − p), so $200K of weighted volume is at least $400K of real trading. [Source: 0xSurferX-2129593585817243716.md, reply by @0xstackdev] **Compiler analysis:** under that formula the dollars needed are $200,000 ÷ (1 − p): about $222,000 at 10¢, $400,000 at 50¢ and $2,000,000 at 90¢. The reader's "at least $400K" holds at 50¢ and above. Trading favorites makes the first tier much harder to reach.

## How Much of a Winner's Profit Is Rebate

| Wallet | Profit in the sample | Share from rebates | Source |
|---|---|---|---|
| Bonereaper, BTC 5-minute only | $72,992 | 94% | WildTraderB-2130564493252215112.md |
| dangerously | $189,052 | 69% | same |
| blue.birds | $27,294 | 68% | same |
| GoodFallen | $116,570 | 62% | same |
| RN1, 31 days, all sports | $214,864 | 61% | computed from the RN1 table above |
| stepahead | $81,168 | about 50% | WildTraderB-2130564493252215112.md |
| ply-pm0, October to 15 December, 5-minute crypto | $83,737 | 47% | computed from 0xyanni-2132789140152541618.md |
| The Dota 2 wallet above, all-time to 7 December | $690.8K | 44% | computed from notoddsguy-2132332253531279830.md |
| bipbipbop, Musk post counts, 13 months | $145,969 | 23%, with rewards | computed from herman_m8-2132942830003712487.md, image 2132942830003712487_0.png |
| almach, lifetime | $582,569 | 12% | computed from herman_m8-2130380787350466893.md, image 2130380787350466893_1.png |
| bosona, lifetime | $581,034 | 12% | same |
| Quarrelsome-Branch, word markets and others, 28 months | $127,103 | 4%, with rewards and yield | computed from herman_m8-2133302499855479061.md, image 2133302499855479061_2.png |
| LonnieHawkinss, football, under 5 months | $431,533 | 3%, with rewards | computed from herman_m8-2132541132852576530.md, image 2132541132852576530_2.jpg |
| completion, crypto strikes, 40 months | $537,968 | 3%, with rewards and yield | computed from herman_m8-2132225127739765163.md, image 2132225127739765163_2.png |

Across all its markets, Bonereaper's trading lost $20,346 while rebates paid $91,196. [Source: WildTraderB-2130564493252215112.md] The first post in that series set the $91,196 beside the $72,992 total. They cover different sets of markets, and the last post separates them. [Source: WildTraderB-2128757612770710011.md]

In a reply to another post, a reader describes a similar case on the taker side: a bot whose $700K chart was drawn before $704K of fees, with its profit coming from taker rebates. Not checked. [Source: RohOnChain-2115480282577117588.md, reply by @null_bias]

For ply-pm0 the $39.4K counts maker and taker rebates together. [Source: 0xyanni-2132789140152541618.md; image 2132789140152541618_0.jpg] The wallet is described in [Short-Cycle Crypto Markets](short-cycle-crypto-markets.md). The records of bipbipbop and Quarrelsome-Branch are in [Counting Markets: Posts and Spoken Words](counting-markets-posts-and-words.md), that of LonnieHawkinss in [In-Play Is Where Sports Flow and Maker Fills Are](in-play-sports-flow-and-maker-fills.md), and that of completion in [Crypto Strike Markets](crypto-strike-markets.md).

**Compiler analysis.** Six of the 14 wallets get half or more of their profit from rebates, and two more come close. High volume alone does not decide it: almach and bosona each made more than 800,000 fills, and rebates are 12% of their profit. Most of these samples fall before the 20 November change, so the shares describe the old rules. ply-pm0 was down $3.5K for 1 to 15 December, after the change, but half a month of one wallet does not show the cause. Copying such a wallet's trades at small size copies the part that earns little or loses.

**Rewards for small makers, disputed.** An account that tracks liquidity rewards says the change did not touch them: the ten best reward markets pay a median of $44–47 a day per $100 quoted, up from $39–41. [Source: 0xSurferX-2129593585817243716.md, reply by @LPRadarTeam] @WildTraderB estimated about $2 a day for liquidity provision under the old rules and no rebate under the new ones. [Source: WildTraderB-2130564493252215112.md] The first is a best case from an interested party and the second is one small account's estimate.

## Sources

- [outputs/explore-2026-12-04.md](../outputs/explore-2026-12-04.md) -- Exploration of 2026-12-04: wallet tear-downs (§ 2.2), RN1's realized margin (§ 2.3), venue rules (§ 2.5), literature (§ 2.7)
- [outputs/explore-2026-12-04-data/web-research-brief.md](../outputs/explore-2026-12-04-data/web-research-brief.md) -- The exploration's web research brief: fee, rebate and reward rules with their documentation links, read 2026-12-04
- [raw/runes_leo-2026824251165258235.md](../raw/runes_leo-2026824251165258235.md) -- RN1 study, as compiled in the strategies article
- [raw/Mikocrypto11-2127276086677700915.md](../raw/Mikocrypto11-2127276086677700915.md) -- thestingsnake post: fee and rebate totals
- [raw/gemchange_ltd-2025313265551651240.md](../raw/gemchange_ltd-2025313265551651240.md) -- Source of the competitive-landscape article's moat argument
- [raw/0xSurferX-2129593585817243716.md](../raw/0xSurferX-2129593585817243716.md) -- Full list of the 20 November changes; replies on weighted volume and rewards
- [raw/WildTraderB-2128757612770710011.md](../raw/WildTraderB-2128757612770710011.md) -- First version of the Bonereaper accounts
- [raw/WildTraderB-2130564493252215112.md](../raw/WildTraderB-2130564493252215112.md) -- Rebate share of five wallets
- [raw/herman_m8-2130380787350466893.md](../raw/herman_m8-2130380787350466893.md) -- Accounts of almach and bosona
- [raw/RohOnChain-2115480282577117588.md](../raw/RohOnChain-2115480282577117588.md) -- Reply on a bot paid by taker rebates
- [raw/0xvacola-2130795768868925524.md](../raw/0xvacola-2130795768868925524.md) -- Taker rate on Polymarket US
- [raw/PinacleTerminal-2131868035690475523.md](../raw/PinacleTerminal-2131868035690475523.md) -- Kalshi's taker fee by price. The post promotes the author's own betting tool
- [raw/dylancookquant-2131874254220136900.md](../raw/dylancookquant-2131874254220136900.md) -- The same formula with rounding per order, and a chart for 1 and 100 contracts
- [raw/herman_m8-2131858427744027080.md](../raw/herman_m8-2131858427744027080.md) -- Fees of a wallet that buys mostly above 95¢. The post's wallet link carries a referral code
- [raw/0xyanni-2132789140152541618.md](../raw/0xyanni-2132789140152541618.md) -- Profit and rebates of ply-pm0. The post's wallet link carries a referral code
- [raw/notoddsguy-2132332253531279830.md](../raw/notoddsguy-2132332253531279830.md) -- Fees and rebates of a Dota 2 wallet
- [raw/herman_m8-2132942830003712487.md](../raw/herman_m8-2132942830003712487.md) -- Rebates and rewards of bipbipbop. The post's wallet link carries a referral code
- [raw/herman_m8-2133302499855479061.md](../raw/herman_m8-2133302499855479061.md) -- Rebates and rewards of Quarrelsome-Branch. The post's wallet link carries a referral code
- [raw/herman_m8-2132541132852576530.md](../raw/herman_m8-2132541132852576530.md) -- Rebates and rewards of LonnieHawkinss. The post's wallet link carries a referral code
- [raw/herman_m8-2132225127739765163.md](../raw/herman_m8-2132225127739765163.md) -- Rewards and yield of completion. The post's wallet link carries a referral code

## Related

- [Competitive Landscape & Market Evolution](competitive-landscape-market-evolution.md) -- The moat argument; contradiction 1 above
- [Tennis In-Play Two-Sided Trading (thestingsnake Case Study)](tennis-in-play-two-sided-trading.md) -- The rebate dispute; contradiction 2 above
- [Polymarket Making & Trading Strategies](polymarket-trading-strategies.md) -- The two maker paths and the fill-rate wall
- [In-Play Is Where Sports Flow and Maker Fills Are](in-play-sports-flow-and-maker-fills.md) -- Where those fills happen
- [Maker Edge Map from the Public Tape](maker-edge-map-from-the-public-tape.md) -- Measures the spread-minus-adverse-selection term
- [Order Caps Choose the Price Band](order-caps-choose-the-price-band.md) -- The fee is heaviest on the cheap tokens a small cap admits
- [Choosing a Niche by Learning Rate and Reachable Size](niche-selection-by-learning-rate.md) -- Weather carries a fee one-fifth of the sports rate
- [Short-Cycle Crypto Markets](short-cycle-crypto-markets.md) -- The markets most of these wallets trade
- [Quoting Mechanics for a Polymarket Maker](quoting-mechanics-for-makers.md) -- How a maker earns the spread part
- [Cross-Venue Gaps and Settlement Rules](cross-venue-gaps-and-settlement-rules.md) -- Both venues' fees come out of a cross-venue gap
- [Arbitrage Detection & Mathematical Foundations](arbitrage-detection-mathematical-foundations.md) -- Where the fee sets the smallest gap worth taking
- [Buying Nearly Decided Outcomes](buying-nearly-decided-outcomes.md) -- Trades at 95¢ and above, where the fee is smallest
- [Testing a Strategy Without Fooling Yourself](testing-a-strategy-without-fooling-yourself.md) -- A price test in which the fee may explain the result
- [Crypto Strike Markets: Above, Touch and Range Contracts](crypto-strike-markets.md) -- A Kalshi bot whose small loss may be no more than its fees
- [Counting Markets: Posts and Spoken Words](counting-markets-posts-and-words.md) -- Two of the wallets in the rebate table

## Open Questions

- On what base do the rebate tier percentages apply, and how is "maker volume" weighted?
- How did RN1's fills-only return look before the 2026-07-10 fee change, which raised what its counterparties pay?
- Which markets are reward-funded on a typical day, and do any of them accept a 20-share quote from a small account at a sensible price?
- Does the fee wedge open a band where a maker's quote is better for a taker than crossing the spread, and can a small maker sit there?
- What do the rebate-driven wallets earn under the new tiers? Their samples mostly end before 20 November.
- What does Kalshi charge a resting order, and which of its markets depart from the standard taker fee?
