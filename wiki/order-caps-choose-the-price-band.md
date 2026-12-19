---
title: "Order Caps Choose the Price Band"
type: wiki
origin: generated
date: 2026-12-04
tags: [polymarket, position-sizing, risk-management, favorite-longshot-bias, market-making, sports, weather-trading]
sources: [outputs/explore-2026-12-04.md, raw/runes_leo-2026824251165258235.md, raw/Mikocrypto11-2127276086677700915.md, raw/WildTraderB-2130217005102006629.md, raw/youngidiotfomo-2130033899128475686.md, raw/Mikocrypto11-2130535044922081485.md, raw/gaserdgg-2131346400856178778.md, raw/dylancookquant-2131874254220136900.md, raw/0xyanni-2132011540010463696.md, raw/herman_m8-2131858427744027080.md, raw/0xyanni-2132789140152541618.md, raw/herman_m8-2132225127739765163.md, raw/fahadacheemaa-2133481131869646989.md, raw/herman_m8-2132541132852576530.md, raw/herman_m8-2132942830003712487.md, raw/herman_m8-2133302499855479061.md]
source_count: 16
status: draft
last_compiled: 2026-12-19
---

# Order Caps Choose the Price Band

A per-order dollar cap divided by the venue's minimum order size is a price ceiling. With a $1.10 cap and a 5-share minimum, only tokens priced at about $0.20 or less can be bought at all. Every data set examined on 2026-12-04 shows that band losing money for the side that holds it, so a small cap does more than limit risk: it selects the losing side of the price curve.

## How to Read This Article

This page is **generated**. It was written from the exploration of 2026-12-04. Figures are marked **O** (observed) or **D** (derived by a stated rule). It describes arithmetic and measurements; it does not recommend a balance or a cap.

## The Geometry

The cheapest order the venue accepts is 5 shares (O, every market sampled). An order of 5 shares at price `p` costs `5 × p`. If one order may cost at most `C`, then `p ≤ C ÷ 5`.

When the cap is a percentage of the account, the ceiling follows the balance (D, at 0.25% per order and a 5-share minimum):

| Account balance | Per-order cap | Highest price that can be bought |
|---|---|---|
| $418 | $1.05 | $0.20 |
| $1,000 | $2.50 | $0.50 |
| $1,800 | $4.50 | $0.90 |
| $2,000 | $5.00 | $1.00 |

The dollars lost if one order goes to zero are the cap in every row. What changes with the balance is which tokens are reachable. The same ceiling can be moved by the percentage instead of the balance; the arithmetic is identical.

## What the Reachable Band Returns

Return to the holder, by the price paid:

| Source | Cheap tokens | Expensive tokens | Mark |
|---|---|---|---|
| RN1, in-play maker fills, all sports, 31 days | ≤ $0.20: −3.4% | $0.50–0.80: +0.6%; > $0.80: +0.6% | D, § 2.3 |
| RN1, same, soccer only | ≤ $0.20: −8.9% | $0.50–0.80: +2.1% | D, § 2.3 |
| All makers, soccer events under 5,000 shares, in-play, one week | ≤ $0.20: −3.9¢ a share (interval −5.7 to −1.8) | > $0.80: +3.2¢ a share (interval +1.1 to +4.8) | D, § 2.4 |
| All makers, tennis, in-play, 58 markets only | ≤ $0.20: −6.3¢ a share | > $0.80: +3.9¢ a share | D, § 2.4; incomplete sample |
| RN1, as reported by Leo | $0.10–0.30: negative | $0.60–0.80: win rate about 14 points above the price | polymarket-trading-strategies.md |
| thestingsnake, as reported in the post's attached note | below 30¢: −50.4% | profitable on favorites | tennis-in-play-two-sided-trading.md |
| Kalshi, 300,000+ contracts | under 10¢: lose over 60% | makers at 50¢ and above: +1.9% after commission | Bürgi, Deng & Whelan 2026, § 2.7 |

[Source: outputs/explore-2026-12-04.md § 2.3, § 2.4, § 2.7]

The sources differ in venue, period, role and method, and the sizes of the effect are far apart. The sign is the same in all of them. (Later sources disagree; see [Cheap Tokens: Evidence on Both Sides](#cheap-tokens-evidence-on-both-sides) below.)

## Why Cheap Tokens Lose for the Holder

Three mechanisms are proposed in the sources; this page does not rank them.

- **Longshot bias.** Buyers overpay for small chances. The Kalshi study and the pre-match reading of the RN1 tables rest on this.
- **In-play adverse selection.** A resting bid on the trailing side is filled when the trailing side has just become less likely. [Source: in-play-sports-flow-and-maker-fills.md]
- **Fees.** The taker fee, as a share of the money spent, is heaviest on cheap tokens: 4.0% at $0.20 against 1.0% at $0.80 on sports. This is a taker cost; makers do not pay it. [Source: fees-rebates-and-who-keeps-the-spread.md] Kalshi is reported to round each order's fee up to the next cent, which weighs most on small orders: one contract at 5¢ pays 1¢, or 20%. [Source: dylancookquant-2131874254220136900.md]

## What the Wiki's Sizing Sections Say

The sizing rules elsewhere in this knowledge base treat size as a risk dial:

- the weather article's bot uses a maximum of $2 per position; [Source: weather-trading-bots.md]
- the latency and data-infrastructure articles size by Kelly fractions, the latter with a cap at 50% of order-book depth. [Source: latency-arbitrage-bots.md, data-infrastructure-production-systems.md]

None notes the side effect. A $2 maximum with a 5-share minimum is a ceiling of $0.40 (D). On weather that may be harmless, because 61% of daily-temperature tokens start at or below $0.20 (D, small seeded sample) and the fair value comes from a forecast, not from the price. On sports it removes the band where the measured maker profit sits.

## A Worked Case

The trading project's always-on lane uses a cap of 0.25% of a $418 account, a 5-share minimum and a tranche ceiling of $0.20. Its effective ceiling is `min(0.20, floor(0.25% × 418 ÷ 5))` = $0.20 (O, the lane's authorization). In 33 days it placed 3 orders, all at or below $0.19, and none filled. The project's own replay evidence put its edge on favorites: +28 bp on the favorite leg and −1.2 bp on longshots, on 50 EPL fixtures. The cap excluded the leg the evidence pointed to. [Source: outputs/explore-2026-12-04.md § 1]

## Limits

- The measured intervals are wide, and the thin-market cells come from one week across about 60 cells.
- The tennis cells rest on 58 markets.
- "Return to the holder" mixes makers and takers across rows; the rows are not directly comparable.
- The weather figure is from a small sample.

## Cheap Tokens: Evidence on Both Sides

Twelve newer sources bear on the claim that cheap tokens lose and expensive ones pay. They do not agree, and the disagreement is not resolved here.

| Source | What was bought or tested | Result | Direction |
|---|---|---|---|
| WildTraderB-2130217005102006629.md, image 2130217005102006629_4.jpg | paper test, seven days: the cheap side of 5-minute crypto markets (coin not stated), 207 simulated fills, 13 wins | −20.26% | cheap loses |
| youngidiotfomo-2130033899128475686.md | test on recorded quotes, after fees: NO whenever YES cost 3–10¢ | won more than 9 times in 10, still lost | cheap is **not** overpriced |
| Mikocrypto11-2130535044922081485.md | one weather wallet: entries under 10¢, and NO at 70–99¢ | +$31,300 under 10¢, about −$28,000 at 70–99¢ | cheap **wins** |
| gaserdgg-2131346400856178778.md | paper quotes, no real bets, about three days: two- and three-leg combos by price | +58.8% at 5–10¢, −13% to −17% above 20¢ | not reliable: the author shows that a few shared winning legs drive much of the 5–10¢ gain, and claims no edge |
| 0xyanni-2132011540010463696.md | one sports wallet over eight days: 17 trades at about 2¢, 104 at about 95¢ | 82% of the profit came from the 2¢ trades | cheap **wins** |
| herman_m8-2131858427744027080.md, image 2131858427744027080_1.png | one sports wallet over ten months, 85,783 positions | before fees, +0.6% at 99¢ and up, +11.2% on everything under 90¢ | expensive wins a little; cheap tokens not shown separately |
| 0xyanni-2132789140152541618.md | one 5-minute crypto wallet over 76 days, 42,693 positions | −$178.1K on entries under 40¢, +$322.6K at 40–80¢ | cheap loses |
| herman_m8-2132225127739765163.md, image 2132225127739765163_2.png | one wallet in longer crypto price markets over 40 months, 4,371 positions | −12.8% under 40¢, +10.4% at 60–90¢ | cheap loses |
| fahadacheemaa-2133481131869646989.md | one unnamed Polymarket wallet with $1.26M of profit; its price table was not saved | "lost money on every longshot", all profit on favorites | cheap loses |
| herman_m8-2132541132852576530.md, image 2132541132852576530_2.jpg | one in-play football wallet over 143 days, 7,211 positions | +41% at 10–40¢, about +32% under 10¢, +3% at 70¢ and up | cheap **wins** |
| herman_m8-2132942830003712487.md, image 2132942830003712487_0.png | one wallet over 13 months, 7,672 positions in all markets; 4,684 of them, with 95% of the money, in Musk post-count markets | before fees, all positions: +$195.6K on $68.2K under 5¢, −$139.5K at 95¢ and up | cheap **wins** |
| herman_m8-2133302499855479061.md, image 2133302499855479061_2.png | one wallet's word markets over 28 months, 2,939 positions | +84% at 10–40¢, +138% under 10¢, +1% at 90¢ and up | cheap **wins** |

**How much weight each one carries.**

- The long-shot test covers one venue, and the author concludes that long shots "are priced about right". It disagrees with the Kalshi row above, where contracts under 10¢ lose over 60%.
- The weather wallet was picked because it won. Two trades made $13,001, about two thirds of its $19,511 total profit. [Source: Mikocrypto11-2130535044922081485.md; image 2130535044922081485_0.jpg] Without them the cheap entries would still be up about $18,300, so they are not the whole story. The wallet also shows that the expensive band can lose.
- In the combos test one upset appears in 7 of the 42 winning tickets. [Source: gaserdgg-2131346400856178778.md]
- The eight-day sports wallet sold its 2¢ tokens within minutes and did not hold them to settlement. The author guesses that it was buying out-of-date prices. [Source: 0xyanni-2132011540010463696.md] That would be an edge in speed, not in the price band. Both sports wallets are described in [Buying Nearly Decided Outcomes](buying-nearly-decided-outcomes.md).
- The 5-minute crypto wallet's figures are real trades. The post's text gives one total for everything under 40¢ and none above 80¢. Its video has a table in 10¢ steps, but the saved copy shows only the first of 76 days. The full-period results at $0.20 or less and above 80¢ are therefore not known here. [Source: 0xyanni-2132789140152541618.md; image 2132789140152541618_0.jpg] The wallet is described in [Short-Cycle Crypto Markets](short-cycle-crypto-markets.md).
- The four wallets from @herman_m8's latest notes are real trades too, with returns computed here from each note's table before fees. All four were picked because they won. The football wallet sold four of every five positions before the end. [Source: image 2132541132852576530_2.jpg] Its two best trades, at 22.5¢ and 27¢, made $76,700 of the $177.8K in its 10–40¢ group. The wallets are described in [Crypto Strike Markets](crypto-strike-markets.md), [In-Play Is Where Sports Flow and Maker Fills Are](in-play-sports-flow-and-maker-fills.md) and [Counting Markets: Posts and Spoken Words](counting-markets-posts-and-words.md).

**Compiler analysis.** The geometry on this page stands: a small cap limits which prices can be bought. The second half of the argument, that the reachable band loses, now has evidence on both sides. The answer seems to differ by market family, though most families rest on one or two wallets:

- **In-play sports.** The best support is for tokens held to settlement, and even there the clear losses come from one week of thin markets. RN1's 31 days point the same way, but with wide intervals. One football wallet that sells most positions early made money on cheap entries: +$16.2K on about $50K under 10¢, and +$177.8K at 10–40¢, labeled before fees. The second group is wider than $0.20, and its two best trades were above $0.20. The note does not show how much came from selling early. [Source: herman_m8-2132541132852576530.md; image 2132541132852576530_2.jpg]
- **Crypto.** Three pieces of evidence agree that cheap loses: a seven-day paper test with 207 simulated fills, one wallet's 76 days in 5-minute markets, and one wallet's 40 months in longer markets. The test is small, and both wallets' bands are wider than $0.20.
- **Weather, post counts and spoken words.** For each there is one wallet on record with results split by entry price, and each of those made most of its profit on tokens under 40¢. Other weather and post-count accounts are on record without such a split. They are in [Weather Trading & Data-Driven Bots](weather-trading-bots.md) and [Counting Markets: Posts and Spoken Words](counting-markets-posts-and-words.md).

**Compiler analysis.** For most of the wallets that win on cheap tokens, the authors suggest a price of their own or better timing. No post proves it. Some data sets where cheap tokens lose score many traders together (the soccer and tennis tapes, Kalshi) or one large maker (RN1). Others follow a single trader or a fixed rule: the paper test, the two crypto wallets, the leaderboard wallet and thestingsnake. So choosing one's trades does not by itself make cheap tokens pay. A cap that forces an account into this band gives it no advantage in price or timing. [Source: outputs/explore-2026-12-04.md § 2.2, § 2.3, § 2.4, § 2.7; WildTraderB-2130217005102006629.md; image 2130217005102006629_4.jpg; 0xyanni-2132789140152541618.md; herman_m8-2132225127739765163.md; image 2132225127739765163_2.png; fahadacheemaa-2133481131869646989.md; Mikocrypto11-2127276086677700915.md]

**A second minimum.** @WildTraderB reports that the exchange rejected a $0.40 order because of a $1 minimum amount, besides the 5-share minimum. [Source: WildTraderB-2130217005102006629.md] The worked case above placed 5-share orders at or below $0.19, which is under $1, so the rule cannot cover every order. One explanation is that it applies only to orders that trade at once. That is not confirmed.

## Sources

- [outputs/explore-2026-12-04.md](../outputs/explore-2026-12-04.md) -- Exploration of 2026-12-04: the lane's record (§ 1), RN1 by price band (§ 2.3), thin-market cells (§ 2.4), census (§ 2.6), literature (§ 2.7)
- [raw/runes_leo-2026824251165258235.md](../raw/runes_leo-2026824251165258235.md) -- RN1 entry-price bands, as compiled in the strategies article
- [raw/Mikocrypto11-2127276086677700915.md](../raw/Mikocrypto11-2127276086677700915.md) -- thestingsnake entry-price table, as compiled in the tennis article
- [raw/WildTraderB-2130217005102006629.md](../raw/WildTraderB-2130217005102006629.md) -- Cheap-side test and the $1 minimum amount
- [raw/youngidiotfomo-2130033899128475686.md](../raw/youngidiotfomo-2130033899128475686.md) -- Selling 3–10¢ long shots
- [raw/Mikocrypto11-2130535044922081485.md](../raw/Mikocrypto11-2130535044922081485.md) -- A weather wallet that profits under 10¢ and loses at 70–99¢
- [raw/gaserdgg-2131346400856178778.md](../raw/gaserdgg-2131346400856178778.md) -- Combos by price bucket
- [raw/0xyanni-2132011540010463696.md](../raw/0xyanni-2132011540010463696.md) -- A sports wallet whose profit came mostly from 2¢ tokens. The article carries a Polymarket referral link
- [raw/herman_m8-2131858427744027080.md](../raw/herman_m8-2131858427744027080.md) -- A sports wallet's return by entry price. The post's wallet link carries a referral code
- [raw/dylancookquant-2131874254220136900.md](../raw/dylancookquant-2131874254220136900.md) -- Kalshi's rounding and what it does to small orders
- [raw/0xyanni-2132789140152541618.md](../raw/0xyanni-2132789140152541618.md) -- A 5-minute crypto wallet's result by entry price. The post's wallet link carries a referral code
- [raw/herman_m8-2132225127739765163.md](../raw/herman_m8-2132225127739765163.md) -- A crypto strike wallet by entry price. The post's wallet link carries a referral code
- [raw/herman_m8-2132541132852576530.md](../raw/herman_m8-2132541132852576530.md) -- An in-play football wallet by entry price. The post's wallet link carries a referral code
- [raw/herman_m8-2132942830003712487.md](../raw/herman_m8-2132942830003712487.md) -- A post-count wallet by entry price. The post's wallet link carries a referral code
- [raw/herman_m8-2133302499855479061.md](../raw/herman_m8-2133302499855479061.md) -- A word-market wallet by entry price. The post's wallet link carries a referral code
- [raw/fahadacheemaa-2133481131869646989.md](../raw/fahadacheemaa-2133481131869646989.md) -- A leaderboard wallet that lost on long shots

## Related

- [Polymarket Making & Trading Strategies](polymarket-trading-strategies.md) -- RN1 entry-price bands
- [Tennis In-Play Two-Sided Trading (thestingsnake Case Study)](tennis-in-play-two-sided-trading.md) -- Entry-price table for the tennis wallet
- [Weather Trading & Data-Driven Bots](weather-trading-bots.md) -- A $2 position maximum, in a niche where most tokens are cheap
- [Latency Arbitrage Bots on Polymarket](latency-arbitrage-bots.md) -- Fractional sizing rules
- [Data Infrastructure & Production Trading Systems](data-infrastructure-production-systems.md) -- Risk limits in production systems
- [Financial Mathematics Applied to Prediction Markets](financial-mathematics-for-trading.md) -- Binary payoffs and Kelly sizing
- [In-Play Is Where Sports Flow and Maker Fills Are](in-play-sports-flow-and-maker-fills.md) -- The timing side of the same measurements
- [Fees, Rebates and Who Keeps the Spread](fees-rebates-and-who-keeps-the-spread.md) -- Fee by price
- [Maker Edge Map from the Public Tape](maker-edge-map-from-the-public-tape.md) -- The method behind the thin-market cells
- [Choosing a Niche by Learning Rate and Reachable Size](niche-selection-by-learning-rate.md) -- Share of cheap tokens by market family
- [Short-Cycle Crypto Markets](short-cycle-crypto-markets.md) -- The cheap-side test in 5-minute markets
- [Testing a Strategy Without Fooling Yourself](testing-a-strategy-without-fooling-yourself.md) -- Why one price bucket in a small sample proves little
- [Quoting Mechanics for a Polymarket Maker](quoting-mechanics-for-makers.md) -- What a maker quotes inside the reachable band
- [Buying Nearly Decided Outcomes](buying-nearly-decided-outcomes.md) -- The expensive end of the price range in detail
- [Crypto Strike Markets: Above, Touch and Range Contracts](crypto-strike-markets.md) -- A 40-month record in which cheap entries lost
- [Counting Markets: Posts and Spoken Words](counting-markets-posts-and-words.md) -- Two wallets whose best returns came from cheap entries

## Open Questions

- Does the cheap-token loss in thin soccer markets hold in other weeks?
- How much of it is in-play adverse selection and how much is pre-match longshot bias? A test would split by timing with a larger sample.
- Do weather tokens at or below $0.20 show the same sign when scored against settlement?
- Is there a market family where the minimum order is smaller than 5 shares, or where cheap tokens are fairly priced?
- Does the $1 minimum amount apply to resting orders, or only to orders that trade at once?
