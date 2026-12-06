---
title: "Order Caps Choose the Price Band"
type: wiki
origin: generated
date: 2026-12-04
tags: [polymarket, position-sizing, risk-management, favorite-longshot-bias, market-making, sports, weather-trading]
sources: [outputs/explore-2026-12-04.md, raw/runes_leo-2026824251165258235.md, raw/Mikocrypto11-2127276086677700915.md]
source_count: 3
status: draft
last_compiled: 2026-12-05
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

The sources differ in venue, period, role and method, and the sizes of the effect are far apart. The sign is the same in all of them.

## Why Cheap Tokens Lose for the Holder

Three mechanisms are proposed in the sources; this page does not rank them.

- **Longshot bias.** Buyers overpay for small chances. The Kalshi study and the pre-match reading of the RN1 tables rest on this.
- **In-play adverse selection.** A resting bid on the trailing side is filled when the trailing side has just become less likely. [Source: in-play-sports-flow-and-maker-fills.md]
- **Fees.** The taker fee, as a share of the money spent, is heaviest on cheap tokens: 4.0% at $0.20 against 1.0% at $0.80 on sports. This is a taker cost; makers do not pay it. [Source: fees-rebates-and-who-keeps-the-spread.md]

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

## Sources

- [outputs/explore-2026-12-04.md](../outputs/explore-2026-12-04.md) -- Exploration of 2026-12-04: the lane's record (§ 1), RN1 by price band (§ 2.3), thin-market cells (§ 2.4), census (§ 2.6), literature (§ 2.7)
- [raw/runes_leo-2026824251165258235.md](../raw/runes_leo-2026824251165258235.md) -- RN1 entry-price bands, as compiled in the strategies article
- [raw/Mikocrypto11-2127276086677700915.md](../raw/Mikocrypto11-2127276086677700915.md) -- thestingsnake entry-price table, as compiled in the tennis article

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

## Open Questions

- Does the cheap-token loss in thin soccer markets hold in other weeks?
- How much of it is in-play adverse selection and how much is pre-match longshot bias? A test would split by timing with a larger sample.
- Do weather tokens at or below $0.20 show the same sign when scored against settlement?
- Is there a market family where the minimum order is smaller than 5 shares, or where cheap tokens are fairly priced?
