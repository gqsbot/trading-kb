---
title: "In-Play Is Where Sports Flow and Maker Fills Are"
type: wiki
origin: generated
date: 2026-12-04
tags: [polymarket, sports, in-play, football, tennis, market-making, flow-timing, wallet-analysis, favorite-longshot-bias]
sources: [outputs/explore-2026-12-04.md, raw/runes_leo-2026824251165258235.md, raw/Mikocrypto11-2127276086677700915.md, raw/pingyujc-2131176003246731623.md, raw/gaserdgg-2130949959415480371.md, raw/SDLeoG-2133607448036438396.md, raw/herman_m8-2132541132852576530.md]
source_count: 7
status: draft
last_compiled: 2026-12-19
---

# In-Play Is Where Sports Flow and Maker Fills Are

About 61% of top-league football volume on Polymarket trades after kickoff, and the two case-study wallets in this knowledge base take 95% and 98% of their fills in-play. Their entry-price tables therefore describe the leader and the trailer of a live match, not the pre-match favorite and longshot. A system that only rests orders before kickoff is absent from where most of the volume, and nearly all of these wallets' fills, occur.

## How to Read This Article

This page is **generated**. It was written from the exploration of 2026-12-04, not compiled from a raw source. The exceptions are the section on the wallet LonnieHawkinss and the section "Outside Data Points", which report other people's posts. The page's own figures come from public Polymarket data read on 2026-12-04 with unauthenticated requests. Most are marked **O** (observed at a named source) or **D** (derived by a stated rule). Unmarked ones cite the section of the exploration they come from, or repeat a figure given elsewhere on the page. Scripts and result files are in `outputs/explore-2026-12-04-data/`. Where a measurement disagrees with an existing article, both readings are given with their source. The disputed claims still stand in those articles, which now link to this page.

## When Football Flow Arrives

Seven-league match-result fixtures (EPL, La Liga, Bundesliga, Ligue 1, Serie A, UCL, UEL) resolved 2026-11-20 → 12-02. Every trade was read to the end of the feed, and the summed size equals the venue's reported volume on every market. [Source: outputs/explore-2026-12-04.md § 2.1]

| Measure | Figure |
|---|---|
| Fixtures / trades | 143 / 348,355 (O) |
| Share of volume traded in-play | 60.9% (D) |
| Same, 40-fixture stratified sample | 56.2% of shares, 72.1% of trades (D) |
| Share of pre-match volume in the final 2 hours | 67.1% (D) |
| Share earlier than 24 hours before kickoff | 1.5% (D, 40 fixtures) |
| Share in the final 30 minutes before kickoff | 9.3% of all shares (D, 40 fixtures) |

"In-play" is the scheduled kickoff to kickoff + 2 h 15 min. Pre-match flow is one-sided: in the 40-fixture sample, takers placed 19,803 YES buys and 7,884 NO buys against 939 YES sells and 503 NO sells (O). A resting YES bid is filled only by the last two kinds plus NO buys, so a bid at or below $0.20 met a median of 2,043 shares of such flow before a kickoff − 30 min cut-off (quartiles 566 and 7,365; D, the 40 legs priced ≤ $0.20 at kickoff).

## The Two Case-Study Wallets by Timing

[Source: outputs/explore-2026-12-04.md § 2.2]

| | thestingsnake | RN1 |
|---|---|---|
| Sample | whole history, 317,020 fills (O) | 2026-11-03 → 12-04, 275,962 fills (O) |
| In-play share of fills | 95.1% (D) | 98.1% (D) |
| Maker share of fills | 0.8% (D) | 89.8%; 97.9% in European football (D) |
| Timing detail | leads the tape: 27.3% of its fills follow ≥ 10 s of quiet and draw a follower inside 2 s, against 6.8% for other wallets in the same markets (D, 150 markets) | European-football maker fills come a median 66.5 min after kickoff (D) |
| Sides | buys 73%, sells 27% | buys only; no sell, merge or split in the window |

The two wallets are opposites in role (one takes, one makes) and alike in timing.

## What This Changes in the Case Studies

Both case studies in this knowledge base report returns by entry price and read them as a favorite-longshot pattern.

- The tennis article already says its entries are in-play averages. [Source: tennis-in-play-two-sided-trading.md]
- The RN1 section does not say when in a match RN1's entries occur. It reads the price bands as a pricing bias ("Polymarket systematically underprices favorites and overprices longshots") and extracts a strategy of buying favorites at $0.50–0.85 when the price is below Pinnacle's implied probability. [Source: polymarket-trading-strategies.md § Favorite-Longshot Bias Exploitation, citing runes_leo-2026824251165258235.md]

A token bought at $0.70 forty minutes into a match is the side currently ahead. Its price already contains the score. For the measured window, the band tables are therefore evidence about holding the leader or the trailer of a live match, and they say little about pre-match mispricing. Leo's sample is earlier and was not re-measured; the trading hours his article reports (UTC 17:00–23:00, European match windows) suggest the same timing.

## A Football Wallet That Sells Before the End

A third wallet, "LonnieHawkinss", also trades mostly after kickoff, but it usually sells before the market settles. @herman_m8 reports its record from 22 July to 13 December 2026: 2,125 football matches and 31,703 fills. These are real trades by somebody else's wallet, read from public data and not checked here. [Source: herman_m8-2132541132852576530.md; image 2132541132852576530_2.jpg]

| Item | Amount |
|---|---|
| Trading profit | +$505,787 |
| Taker fees | −$88,701 |
| Rebates and rewards | +$14,447 |
| Profit after fees | +$431,533 |

All six calendar months were positive after fees, with October the best at +$154.9K and November the weakest full month at +$37.6K. The largest fall from a peak was $31,156. [Source: image 2132541132852576530_2.jpg]

**Timing.** Of its 3,000 largest closed results, 74% were first entered after kickoff, at a median of minute 36. The median position was held about two hours. [Source: image 2132541132852576530_2.jpg]

**How positions ended.** The split is the author's reconstruction from fill prices. [Source: image 2132541132852576530_2.jpg]

| | Positions | Result | Profit before fees |
|---|---|---|---|
| Sold before settlement | 5,816 | 2,568 closed in profit (44%) | +$226,052 |
| Held to the end | 1,395 | 1,293 paid out (93%) | total not stated; the 102 losers lost $14,413 |

Fewer than half of the early sales made money. The average gain was $174 and the average loss $68. [Source: image 2132541132852576530_2.jpg]

**By entry price, before fees.** The return is computed here. [Source: image 2132541132852576530_2.jpg]

| Entry price | Positions | Money used | Profit | Return |
|---|---|---|---|---|
| 70¢ and up | 3,251 | $4.43M | +$127.7K | +3% |
| 40–70¢ | 1,840 | $0.80M | +$95.7K | +12% |
| 10–40¢ | 1,640 | $0.43M | +$177.8K | +41% |
| Under 10¢ | 480 | $0.05M | +$16.2K | about +32% |

**Compiler analysis.**

- **"The desk trades the clock" describes about half the profit.** The tables add up to $417,425. Taking away the $226,052 from early sales leaves about $191,000, or 46%, from the positions held to the end.
- **The best trade was a bet on a goal.** The wallet bought "over 1.5 goals in the first half" at 22.5¢, 44 minutes after kickoff, in Manchester United against Sabah. It put in $13,702 and made $47,221, which is what a full $1 payout gives. That one trade is 72% of everything the wallet made on first-half goal markets.
- **"Paid out" is not the same count as "in profit".** The note's tables show 3,804 positions in profit. Taking away the 2,568 early sales leaves 1,236 held positions in profit, 57 fewer than the 1,293 that paid out. The note does not explain the gap.
- **The tables may not be before fees.** The note labels them "before fees", but they add up to $88,362 less than the trading profit, close to the fee bill of $88,701. The note also says that split and merged pairs of Yes and No are left out, which could explain the gap instead. It does not break the difference down. See [Data Infrastructure & Production Trading Systems](data-infrastructure-production-systems.md).
- **It differs from RN1.** RN1 rests orders, never sells and earned close to nothing per dollar in the month measured above. This wallet pays taker fees and sells most of what it buys. It was picked for a post because it won, over less than five months.

## Contradictions with Existing Articles

Neither is resolved here.

**1. What RN1's price bands show.**
- *Existing article:* from 3,188 settled markets, entries at $0.60–0.70 won 79.8% against about 65% implied (+14.8 points) and entries at $0.70–0.80 won 89.1% against about 75% (+14.1 points). The analyzed subset returned 7.3% on $3.98M. The article attributes this to a structural mispricing of favorites and proposes Pinnacle as the reference price, noting that the Pinnacle anchor is Leo's filter and not something the data shows RN1 using. [Source: polymarket-trading-strategies.md § Favorite-Longshot Bias Exploitation, citing runes_leo-2026824251165258235.md]
- *Measured 2026-12-04:* 98.1% of RN1's fills in the last 31 days were in-play. Its in-play maker fills at $0.50–0.80 returned +0.6% (+2.1% in soccer), and all its fills together +0.15% on $54.3M, with intervals that include zero. [Source: outputs/explore-2026-12-04.md § 2.2, § 2.3]
- *Where they agree:* the article's 91.4% maker share and hold-to-settlement behaviour match the measured 89.8% and the absence of sells. Its trading hours of UTC 17:00–23:00 are European match hours, which fits in-play trading.
- *How the account has changed:* the article describes $56.6M over six months across 17,809 markets, 72% of it European football. The measured window is $54.6M in 31 days across 38,005 markets, with European football 29.7% of dollars, tennis 21.2% and American football 20.9% (D).
- *What could reconcile them:* Leo's table covers 3,188 of the 17,809 markets and an earlier period; the account is now several times larger and broader; the measured window is 31 days and includes an international break.

**2. The tennis wallet's rebates.**
- *Existing article and its source post:* about +$444,580 net after $312,513 of taker fees and $134,084 of rebates. [Source: tennis-in-play-two-sided-trading.md, citing Mikocrypto11-2127276086677700915.md]
- *Measured 2026-12-04:* the wallet's profile shows $1.00 of maker rebates in its lifetime, 99.2% of its fills are taker fills, and the leaderboard shows $314,917 of profit. The profile's headline figure of $632,405 minus the post's fee total gives $319,892 (D), close to the leaderboard. [Source: outputs/explore-2026-12-04.md § 2.2]
- This answers the tennis article's open question on whether the rebates were maker rebates: one reply under the post had said about $1, and the profile agrees.

## Venue Mechanics at Kickoff

Read from market objects and venue documentation on 2026-12-04. [Source: outputs/explore-2026-12-04.md § 2.5; outputs/explore-2026-12-04-data/web-research-brief.md § 2]

- Resting orders are cancelled at game start on football and tennis markets (`clearBookOnStart` true). Trading then continues.
- In-play taker orders are delayed by 1 second on football and tennis (`secondsDelay`); the help centre says 3 seconds. The delay applies only after the start.
- Takers pay `0.05 × p × (1 − p)` per share on sports. Makers pay nothing.

A maker who wants in-play fills must therefore re-quote after the start; nothing carries over.

## Implications for a Pre-Match, Maker-Only System

- It sees at most about 39% of top-league football volume, and two-thirds of that arrives in the last two hours.
- A small bid behind tens of thousands of shares meets about 2,000 shares of filling flow. It fills only if the price trades through it.
- Evidence from the profitable wallets does not transfer to it, because that evidence is in-play.

## Limits

- Thirteen days of fixtures, and 31 days of RN1's two-year history.
- Kickoff is the scheduled time, and the in-play window is a fixed length.
- Rule values were read on one day; the venue changes them without notice.

## Outside Data Points

**Makers on another venue earned before the game, not during it.** @pingyujc scored two months of public trade files from Novig, a US sports exchange. Pregame makers were positive in every major league shown: +7.9% on NFL main lines, +5.2% on NFL player props and +2.6% on MLB main lines. Live MLB makers lost 1.1%. [Source: pingyujc-2131176003246731623.md]

Set beside this page:

- The Novig figures are for all makers at the exchange. The in-play figures here are for one large wallet and for all makers in soccer and tennis on Polymarket.
- Both agree that live making is close to zero on average. RN1 made +0.15% on its fills. [Source: outputs/explore-2026-12-04.md § 2.3]
- They differ before the start. The 13 days of football measured here could not resolve pre-match returns, and the Novig figures come without intervals. The open question below, whether any pre-match edge exists, has a hint from another venue and no answer yet.

**Trading the in-game price path did not pay in the NFL.** @gaserdgg tested 21 rebalancing rules on minute prices of 476 games, and none beat buying and holding after costs. One pattern appeared: after a jump of 8 points or more within 10 minutes, the price gave back about 1.1¢ over the next 10 (95% interval 0.5 to 1.7¢, 1,881 jumps). Entering as a taker costs about 2¢. A rule that fades smaller jumps, of 6 points, made 6.0% before costs and lost 28.6% after them. Limit orders did not help, because the ones that filled were those where the price kept moving against the order. [Source: gaserdgg-2130949959415480371.md]

The author warns that the history may hold last trades rather than mid prices, which would create part of the give-back. [Source: gaserdgg-2130949959415480371.md]

**Following sportsbook prices during games lost money on Kalshi.** @SDLeoG backtested buying on Kalshi during games when sportsbooks put the chance well above Kalshi's price. Larger gaps did worse. [Source: SDLeoG-2133607448036438396.md]

| Sportsbook price above Kalshi by | Bets | Return per dollar |
|---|---|---|
| 6¢ or more | 73 | −13.7% |
| 8¢ or more | 34 | −22.6% |

The author's explanation is that the sportsbook prices were out of date, so the gap was not a bargain. The author calls the sample small. The post does not name the sports or the period, and does not mention fees. A reader asked whether the test used Kalshi's asking price or the last trade, and the saved replies hold no answer. [Source: SDLeoG-2133607448036438396.md, with a reply by @TickFoundry]

**Compiler analysis.** The 34 bets are presumably part of the 73. With equal stakes, the 39 bets with gaps of 6¢ to 8¢ lost about 6%.

## Sources

- [outputs/explore-2026-12-04.md](../outputs/explore-2026-12-04.md) -- Exploration of 2026-12-04: flow timing (§ 2.1), wallet tear-downs (§ 2.2), RN1's realized margin (§ 2.3), venue rules (§ 2.5). Data and scripts in `outputs/explore-2026-12-04-data/`
- [raw/runes_leo-2026824251165258235.md](../raw/runes_leo-2026824251165258235.md) -- RN1 study, as compiled in the strategies article
- [raw/Mikocrypto11-2127276086677700915.md](../raw/Mikocrypto11-2127276086677700915.md) -- thestingsnake post, as compiled in the tennis article
- [raw/pingyujc-2131176003246731623.md](../raw/pingyujc-2131176003246731623.md) -- Maker returns before and during games on Novig
- [raw/gaserdgg-2130949959415480371.md](../raw/gaserdgg-2130949959415480371.md) -- 21 in-game rules and the jump give-back on 476 NFL games
- [raw/SDLeoG-2133607448036438396.md](../raw/SDLeoG-2133607448036438396.md) -- In-game buying on Kalshi when sportsbook prices were higher
- [raw/herman_m8-2132541132852576530.md](../raw/herman_m8-2132541132852576530.md) -- Record of the football wallet LonnieHawkinss, in the attached note. The post's wallet link carries a referral code

## Related

- [Polymarket Making & Trading Strategies](polymarket-trading-strategies.md) -- RN1 case study; contradiction 1 above
- [Tennis In-Play Two-Sided Trading (thestingsnake Case Study)](tennis-in-play-two-sided-trading.md) -- Contradiction 2 above, and its open question on the rebates
- [Latency Arbitrage Bots on Polymarket](latency-arbitrage-bots.md) -- Prices move only when orders match, which is why a fast taker can lead the tape
- [Fees, Rebates and Who Keeps the Spread](fees-rebates-and-who-keeps-the-spread.md) -- What makers and takers each pay and receive
- [Maker Edge Map from the Public Tape](maker-edge-map-from-the-public-tape.md) -- The method that scores in-play maker fills
- [Order Caps Choose the Price Band](order-caps-choose-the-price-band.md) -- Why the price band matters as much as the timing
- [Choosing a Niche by Learning Rate and Reachable Size](niche-selection-by-learning-rate.md) -- Which sports families resolve often enough to learn from
- [Quoting Mechanics for a Polymarket Maker](quoting-mechanics-for-makers.md) -- Quoting before the game against quoting during it
- [Testing a Strategy Without Fooling Yourself](testing-a-strategy-without-fooling-yourself.md) -- How the NFL rules were tested

## Open Questions

- Do the next ten wallets by maker rebates show the same in-play share?
- How much of RN1's in-play maker profit comes in the minutes after a goal, when prices lag?
- What do in-play books look like after the kickoff clear: how wide is the spread, and how long is the queue at the best price?
- Is there any pre-match edge left once the in-play share of each wallet's fills is removed?
- Does Polymarket show the Novig pattern, with makers paid before the game and not during it?
- What makes LonnieHawkinss buy when it does: a faster feed, a model of the score, or something else?
