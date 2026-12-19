---
title: "Maker Edge Map from the Public Tape"
type: wiki
origin: generated
date: 2026-12-04
tags: [polymarket, market-making, backtesting, autoresearch, data-infrastructure, evaluation, sports, quantitative-trading]
sources: [outputs/explore-2026-12-04.md, raw/pingyujc-2131176003246731623.md, raw/WildTraderB-2128757612770710011.md, raw/0xvacola-2130795768868925524.md, raw/lo_tech-2133215088815353990.md]
source_count: 5
status: draft
last_compiled: 2026-12-19
---

# Maker Edge Map from the Public Tape

Every taker trade on Polymarket is public, and the resting order it hit is its counterparty. Scoring each trade at settlement therefore gives the profit of all makers combined, by price, timing and market size, without placing an order. On 2026-12-04 this scored 347,275 top-league football prints in seconds. It is the cheap, deterministic evaluator that the autoresearch article says must exist before a strategy search can start.

## How to Read This Article

This page is **generated**. It was written from the exploration of 2026-12-04 and documents a method plus its first results. Figures are marked **O** (observed) or **D** (derived). The scripts are in `outputs/explore-2026-12-04-data/`.

## Why an Evaluator First

- The autoresearch article quotes Zhimao Liu, writing about a web-coding evaluator, that building a deterministic evaluator is harder engineering than the agent itself. [Source: autoresearch-and-ai-agents.md]
- The Paradigm challenge it describes scored `qty × (true_prob − price)`. At settlement the true probability is 0 or 1, so the score is payout minus price, which is the quantity computed here. [Source: autoresearch-and-ai-agents.md]
- The tennis article's risk lesson is to score every started pair, not only the completed ones. [Source: tennis-in-play-two-sided-trading.md] The tape contains every print, so nothing is selected.

Live orders are slow and few. How many independent fills are needed to pin an edge within ±e at 95% (D: `n = (1.96 × σ ÷ e)²`, σ = 0.5 near 50¢):

| Edge per share | Independent fills needed |
|---|---|
| 1¢ | about 9,600 |
| 3¢ | about 1,070 |
| 5¢ | about 380 |
| 10¢ | about 100 |

A week of soccer markets on the public tape holds hundreds of thousands of prints.

## The Method

**1. Read the tape.** `GET /v2/trades?condition=<conditionId>&limit=1000` on the data API, following `next_cursor` until `has_more` is false. The default (`taker_only` true) returns one row per taker order; `taker_only=false` adds the maker rows. `side` is the taker's side on the token the row names. The v1 trade routes now answer HTTP 410. (O)

**2. Take the maker's side of each print.** On a binary market a taker who buys token X at `p` leaves the makers holding the other outcome at `1 − p`. A taker who sells X at `p` leaves the makers holding X at `p`.

```js
const makerQ = x.side === 'SELL' ? x.price : 1 - x.price;        // price the maker bought at
const makerPayout = x.side === 'SELL' ? payoutX : 1 - payoutX;   // payout of what the maker holds
// maker profit per share = makerPayout - makerQ
```

**3. Score at settlement.** The payout of each token is read from the market's final `outcomePrices` on Gamma.

**4. Group.** By the price the maker paid (≤ 0.20, 0.20–0.50, 0.50–0.80, > 0.80), by timing (before kickoff in three windows, and in-play), and by event volume.

**5. Put an interval on every cell.** Resample whole fixtures, not prints. Prints inside one match share one outcome, so they are not independent.

**Controls that must print before any result is read:**

- summed trade size equals the venue's reported volume for the market (it did, on every market; Gamma volume is in shares);
- every market's payouts sum to 1;
- no file is missing and no print falls outside a price band;
- pagination ran to the end. A total that stops exactly at the page size is a truncation.

## First Results

[Source: outputs/explore-2026-12-04.md § 2.4]

**Top seven football leagues, 143 fixtures, 2026-11-20 → 12-02.** In-play cells sit within about ±3¢ of zero. The exception is the $0.20–0.50 band: makers who ended up holding YES lost 8.4¢ a share (interval −14.6 to −2.2) and makers who ended up short YES made 6.3¢ (interval 2.4 to 10.0). Pre-match intervals are ±10 to ±25¢; thirteen days cannot resolve them.

**All soccer match-result markets closed 2026-11-27 → 12-03: 862 events, 2,387 markets.**

| Event volume (shares) | Events | Maker profit per share | 95% interval |
|---|---|---|---|
| under 5,000 | 236 | −0.61¢ | −2.68 to +1.49 |
| 5,000–50,000 | 333 | +0.11¢ | −0.97 to +1.26 |
| 50,000–500,000 | 246 | −1.05¢ | −2.15 to +0.12 |
| 500,000 and over | 46 | −0.56¢ | −3.22 to +1.65 |

Thin markets do not pay makers more on average. This was the opposite of what the exploration expected, and it is reported as a negative result.

**Cells whose interval excludes zero:**

| Cell | Maker bought at | Profit per share | 95% interval | Shares in the week |
|---|---|---|---|---|
| Soccer, events under 5,000, in-play | ≤ 0.20 | −3.91¢ | −5.74 to −1.82 | 106,356 |
| Soccer, events under 5,000, in-play | > 0.80 | +3.19¢ | +1.11 to +4.80 | 90,508 |
| Soccer, events 5,000–50,000, pre-match | > 0.80 | +3.76¢ | +0.67 to +6.97 | 128,571 |
| Tennis, 58 markets only, in-play | ≤ 0.20 | −6.32¢ | −8.20 to −4.41 | 264,363 |
| Tennis, 58 markets only, in-play | > 0.80 | +3.88¢ | +0.27 to +7.17 | 417,041 |

About 60 cells were examined without a correction for multiple comparisons, so two or three would clear zero by chance. The pattern is coherent, but it is one week. The two soccer cells above $0.80 hold about $7,700 of maker profit for the week, for all makers together.

## The Same Method on One Wallet

A wallet that only buys and holds to settlement can be scored the same way from `/v2/trades?user=<address>`. RN1's 274,779 fills in closed markets over 31 days returned +0.15% on $54.3M (interval −0.98% to +1.25%). [Source: outputs/explore-2026-12-04.md § 2.3]

## What the Tape Cannot Show

- **Your own fills.** The map scores all makers together. Whether a particular order would have filled depends on its place in the queue, which the tape does not carry.
- **Who the makers were.** A cell's profit may belong to one large account that others cannot displace.
- **Cancelled orders.** Only matched volume appears.
- **Exits before settlement.** The score assumes every maker holds to the end.
- **The true kickoff.** Timing uses the scheduled start.

These are the questions on which real orders, or a virtual book filled conservatively from the live tape, are worth spending.

## Data Traps

- The data API's default trade view is taker-only. The data-infrastructure article describes the related trap in the activity feed, where maker and taker rows are easy to confuse. [Source: data-infrastructure-production-systems.md]
- Reading the tennis long tail (1,376 markets) was stopped by the host's memory guard after 58 markets. The fetch script is resumable by market.
- The tape changed on 14 December 2026. On Polymarket's new engine the trade feed appears to print one line per resting order filled, where it used to print one per incoming order. [Source: lo_tech-2133215088815353990.md] The results on this page were read before that date. A later run should check what one row stands for before it counts trades.

## Added 2026-12-12: The Same Question Elsewhere

**Another exchange, the same method.** @pingyujc scored two months of Novig's public trade files at settlement, for all makers combined. Pregame makers made money in every major league (MLB main lines +2.6%, NFL main lines +7.9%, NFL props +5.2%), and live MLB makers lost 1.1%. [Source: pingyujc-2131176003246731623.md] The football map above could not resolve its pre-match cells in thirteen days, so this is the first outside reading for them. It comes from US sports on a different venue, and without intervals.

**Why scoring fills beats simulating them.** @WildTraderB simulated resting bids on the cheap side of 5-minute Bitcoin markets. The windows that filled won 6.28% of the time, and the windows that qualified but did not fill won 97.0%. [Source: WildTraderB-2128757612770710011.md] A backtest that assumes every quote fills would mix the two and look far better than the result. The public tape holds only trades that happened, so the bad fills are already in it.

**What speed is worth inside a cell.** In one replay, fills caught during a 400 ms cancel lost 7.16¢ a share, and the rest made 13.47¢. [Source: 0xvacola-2130795768868925524.md] The tape averages fast and slow makers together, so a cell near zero can hide both. This adds to "Who the makers were" in the section above.

## Sources

- [outputs/explore-2026-12-04.md](../outputs/explore-2026-12-04.md) -- Exploration of 2026-12-04: the edge maps (§ 2.4), RN1's realized margin (§ 2.3), the sample-size table (§ 4), limitations (§ 6)
- `outputs/explore-2026-12-04-data/maker_edge_map.mjs`, `longtail_fetch.mjs`, `longtail_analyze.mjs`, `rn1_realized.mjs` -- the scripts, with their result files beside them
- [raw/pingyujc-2131176003246731623.md](../raw/pingyujc-2131176003246731623.md) -- Maker returns on Novig, before and during games
- [raw/WildTraderB-2128757612770710011.md](../raw/WildTraderB-2128757612770710011.md) -- Win rate of filled against unfilled windows
- [raw/0xvacola-2130795768868925524.md](../raw/0xvacola-2130795768868925524.md) -- Fills during a slow cancel
- [raw/lo_tech-2133215088815353990.md](../raw/lo_tech-2133215088815353990.md) -- How the trade feed counts trades since 14 December 2026

## Related

- [Autoresearch & AI Agent Optimization for Trading](autoresearch-and-ai-agents.md) -- Why the evaluator comes first
- [Simulation & Probability Modeling for Prediction Markets](simulation-and-probability-modeling.md) -- Modeling fills that the tape cannot show
- [Data Infrastructure & Production Trading Systems](data-infrastructure-production-systems.md) -- Data API limits and the maker/taker trap
- [Tennis In-Play Two-Sided Trading (thestingsnake Case Study)](tennis-in-play-two-sided-trading.md) -- Score every started pair
- [Polymarket Making & Trading Strategies](polymarket-trading-strategies.md) -- RN1, scored here from its own fills
- [In-Play Is Where Sports Flow and Maker Fills Are](in-play-sports-flow-and-maker-fills.md) -- The timing split used in the map
- [Order Caps Choose the Price Band](order-caps-choose-the-price-band.md) -- The price-band asymmetry the map found
- [Fees, Rebates and Who Keeps the Spread](fees-rebates-and-who-keeps-the-spread.md) -- What makers receive on top of this term
- [Choosing a Niche by Learning Rate and Reachable Size](niche-selection-by-learning-rate.md) -- Where the map should be pointed next
- [Quoting Mechanics for a Polymarket Maker](quoting-mechanics-for-makers.md) -- The quoting decisions whose combined result this map measures
- [Testing a Strategy Without Fooling Yourself](testing-a-strategy-without-fooling-yourself.md) -- Selection and dependence errors the map must also avoid
- [Short-Cycle Crypto Markets](short-cycle-crypto-markets.md) -- A market family the map has not been pointed at

## Open Questions

- Does the thin-market, expensive-token cell survive on other weeks, with the cells fixed before the data is read?
- What is the fair price at each print? Adding a sportsbook reference would separate "the price was wrong" from "the outcome was lucky" and shrink the intervals.
- Which queue-position model turns the all-makers map into an estimate for one small order? Candidates are the queue-reactive models of the limit-order-book literature and the queue models in open-source backtesters.
- How much of each profitable cell belongs to the largest maker in it?
- What does the full tennis sample show?
- Do Polymarket's pre-match cells turn positive with more weeks of data, as the Novig files suggest?
