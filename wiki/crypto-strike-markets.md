---
title: "Crypto Strike Markets: Above, Touch and Range Contracts"
type: wiki
tags: [crypto, polymarket, kalshi, options, favorite-longshot-bias, wallet-analysis, bots, risk-management]
status: draft
sources: [raw/herman_m8-2132225127739765163.md, raw/fahadacheemaa-2133481131869646989.md, raw/youngidiotfomo-2130033899128475686.md]
source_count: 3
last_compiled: 2026-12-19
---

# Crypto Strike Markets: Above, Touch and Range Contracts

"Will Bitcoin be above $95,000 at 5pm?" is a bet on one price level, called the strike. Two records that include buying the likelier side of such markets disagree. A Polymarket wallet made about $538,000 in 40 months of real trading, across everything it traded and including $13,852 of rewards, rebates and yield. Its entries at 60–90¢ made $389,360 and those at 90¢ and up made $60,005. It is down in 2026. A bot on Kalshi won 87.9% of 703 paper trades and still lost $33.24, and its short real-money run lost $86.44. [Source: herman_m8-2132225127739765163.md; image 2132225127739765163_2.png; fahadacheemaa-2133481131869646989.md]

The 5- and 15-minute "up or down" markets work differently and are covered in [Short-Cycle Crypto Markets](short-cycle-crypto-markets.md).

## What Each Contract Pays

Each contract pays $1 or nothing, so it behaves like a simple option. [Source: image 2132225127739765163_2.png]

| Question | Option name | Pays $1 when |
|---|---|---|
| Above $X on a date? | digital option | the price is above X at that moment |
| Hit or reach $X? Dip to $X? | one-touch option | the price touches X at any time before the end |
| Between $X and $Y? | range | the price ends inside the range |

**The path matters for one type and not the other.** A touch market can pay even if the price falls back afterwards. A market on Friday's close looks only at the close. A reader of the wallet post warns against pricing the two the same way. [Source: herman_m8-2132225127739765163.md, reply by @noiralgo]

Buying No on "hit $X" at a price `p` is like selling that option for `1 − p`. The buyer of No keeps a small gain if nothing happens and loses the whole stake if the level is touched. [Source: image 2132225127739765163_2.png]

## One Wallet, 40 Months

@herman_m8 published a one-page note on the Polymarket wallet "completion", from 3 August 2023 to 12 December 2026. These are real trades by somebody else's wallet, read from Polymarket's public data. They were not checked here. [Source: herman_m8-2132225127739765163.md; image 2132225127739765163_2.png]

| Item | Amount |
|---|---|
| Trading profit | +$524,116 |
| Fees, after $698.94 of refunds | −$0.17 |
| Rewards, maker rebates and yield | +$13,852 |
| Profit after fees | +$537,968 |

It closed 4,371 positions, and 31 of 41 calendar months were positive. The biggest single win was $16,987. [Source: image 2132225127739765163_2.png]

**By entry price.** "Closed in profit" is the note's "green" count. The last column is computed here. [Source: image 2132225127739765163_2.png]

| Entry price | Positions | Closed in profit | Money used | Profit | Return |
|---|---|---|---|---|---|
| 90¢ and up | 385 | 375 | $1.24M | +$60,005 | +4.8% |
| 60–90¢ | 1,021 | 826 | $3.76M | +$389,360 | +10.4% |
| 40–60¢, mostly daily up/down | 2,142 | 1,068 | $1.49M | +$153,199 | +10.3% |
| Under 40¢ | 823 | 217 | $0.70M | −$89,628 | −12.8% |

**By type of contract.** [Source: image 2132225127739765163_2.png]

| Type | Positions | Money used | Profit |
|---|---|---|---|
| Hit or reach $X | 549 | $2.02M | +$173,123 |
| Above or below $X on a date | 560 | $1.60M | +$151,515 |
| Dip to $X | 318 | $0.78M | +$54,540 |
| Between $X and $Y | 465 | $0.64M | +$11,578 |
| Daily up/down | 2,220 | $1.17M | +$64,842 |
| Other, not crypto prices | 259 | $0.99M | +$57,338 |

**The good years were earlier.** The record peaked at $574,193 on 15 January 2026. It then fell by as much as $55,030, and 2026 to 12 December stands at −$25,839. The worst position, No on "Ethereum less than $2,500 on June 5" at 77.6¢, lost $16,400. [Source: image 2132225127739765163_2.png]

**Compiler analysis.**

- **"The crowd buys the dream, he writes it" is only part of the record.** The post says the wallet takes No on far strikes. Such No positions on "hit $X" made $120,389. The other 277 positions on "hit $X" also made money, about $52,700.
- **The note's edge rule fails its own table.** It measures the edge as the share of positions closed in profit minus the average price paid. At 60–90¢ that gives 80.9 − 76.1 = 4.8 points. Under 40¢ it gives 26.4 − 18.3 = 8.1 points, yet that group lost money. A position sold early at a small gain counts as a success, so the share is not a win rate at settlement.
- **The "17 cents of fees" is a net figure.** At least $698.94 was paid and refunded.
- **The labels are the author's.** Nothing in the post links the wallet to the trading firm SIG or shows that it is a desk. The note calls the entry rule "our reconstruction".
- The two tables add up to $512,936, about $11,200 less than the profile's trading profit. See [Data Infrastructure & Production Trading Systems](data-infrastructure-production-systems.md).

## A Kalshi Bot With the Opposite Result

@fahadacheemaa built a bot with Claude Code and ran it for 43 days, from 5 November to 17 December 2026. It reads Kalshi's hourly and daily Bitcoin and Ethereum strikes every five minutes, estimates each chance from the spot price and recent volatility, and buys when the price looks too low. It holds every trade to settlement. It stakes $25 a trade and at most $100 on one expiry, and stops for the day after losing $100. [Source: fahadacheemaa-2133481131869646989.md]

| | Kind of result | Trades | Result |
|---|---|---|---|
| Whole run, 43 days | paper trading | 703, of which 87.9% won | −$33.24 |
| Live test, 10 days | real money | 41 | −$86.44 |

[Source: fahadacheemaa-2133481131869646989.md]

The break-even win rate was 88.1%, so winning 87.9% of the time was not enough. The author puts the probability that the result is luck at 53%. [Source: fahadacheemaa-2133481131869646989.md]

**The losses came together.** The paper account was up $178.45 after nine days. It lost $137.26 on day 10, when Bitcoin fell about 2% in an evening, and $109.92 on day 29, when Bitcoin fell from about $60,000 to $52,000 and three neighboring strikes lost at once. Of the real loss, $73.74 came in one hour on 14 November. The author stopped live trading the next morning. [Source: fahadacheemaa-2133481131869646989.md]

**Compiler analysis.**

- The standard error on a win rate of 87.9% over 703 trades is about 1.2 points, even if the trades were independent, and neighboring strikes are not. The run cannot tell a small edge from a small loss.
- Fees may decide the sign. At an average price near 88¢, Kalshi's formula takes about 0.74¢ a contract, or roughly $150 over 703 trades of $25. If the total already includes fees, the same trades were about $115 up before them. That is 0.7% of the money staked.
- Both bad days ended below −$100. The daily stop blocks new trades but cannot close what is already open.

The title and the first lines do not say that the 703 trades were on paper. That appears later, in the line for day 1. The pictures with the bot's exact settings and rules are missing from the saved copy. [Source: fahadacheemaa-2133481131869646989.md]

### Twelve Changes That Did Not Help

The author wrote each rule down before its backtest and judged it only on months it had not seen. Eleven failed. [Source: fahadacheemaa-2133481131869646989.md]

| Idea | Outcome |
|---|---|
| Trade on Kalshi's lag behind Binance | no lag found; prices match in the same second |
| Use limit orders to avoid the fee | filled mostly on the trades that lost |
| Skip volatile periods | mostly skipped winners |
| Sell early | holding did better |
| One bet per group of neighboring strikes | failed |
| Buy only No | 24.5% probability that the result was luck |
| Trade only Ethereum | −1.6% |
| 15-minute markets | failed 3 of 4 checks |
| Fed, inflation and jobs markets | −2.5% |
| Ranges against the strike ladder | too few real gaps |
| Weather markets with free forecasts | −16.4% |
| Hourly markets only | passed the backtest, then −2.2% on paper |

The one idea that passed has lost money since. That is the pattern described in [Testing a Strategy Without Fooling Yourself](testing-a-strategy-without-fooling-yourself.md). [Source: fahadacheemaa-2133481131869646989.md]

## Why the Two Records Differ

**Compiler analysis.** The sources do not settle this, and the two are not a fair comparison. Known differences:

| | completion | The Kalshi bot |
|---|---|---|
| Money | real | mostly paper |
| Length | 40 months | 43 days |
| How it was found | chosen by the author of the post, who does not say how; the post leads with its profit | published by its owner after it lost |
| Fees | close to zero after refunds | about 0.6¢ on a 90¢ contract |
| Markets | several coins, with touch, range and daily markets | hourly and daily Bitcoin and Ethereum strikes |

**Compiler analysis.** They agree on one point. Buying the likely side wins often and loses in lumps, so the win rate means nothing without the price paid. The wallet's losing 2026 also fits the bot's poor result, but one wallet and one bot do not show that the edge has gone. [Source: herman_m8-2132225127739765163.md; image 2132225127739765163_2.png; fahadacheemaa-2133481131869646989.md]

A separate test found little room for a better price: on 5,727 settled "will Bitcoin touch X" markets, an options-based model was only as accurate as Polymarket. [Source: youngidiotfomo-2130033899128475686.md] See [Simulation & Probability Modeling for Prediction Markets](simulation-and-probability-modeling.md).

## Sources

- [raw/herman_m8-2132225127739765163.md](../raw/herman_m8-2132225127739765163.md) -- Record of the wallet "completion" by entry price and contract type, in the attached note. The post's wallet link carries a referral code
- [raw/fahadacheemaa-2133481131869646989.md](../raw/fahadacheemaa-2133481131869646989.md) -- A Kalshi strike bot: 43 days on paper, 10 days live, and 12 rejected or failed changes. Its pictures were not saved
- [raw/youngidiotfomo-2130033899128475686.md](../raw/youngidiotfomo-2130033899128475686.md) -- Options model against settled touch markets

## Related

- [Short-Cycle Crypto Markets](short-cycle-crypto-markets.md) -- The 5- and 15-minute markets on the same coins
- [Buying Nearly Decided Outcomes](buying-nearly-decided-outcomes.md) -- The same arithmetic at 95¢ and above
- [Order Caps Choose the Price Band](order-caps-choose-the-price-band.md) -- Returns by entry price in other data sets
- [Testing a Strategy Without Fooling Yourself](testing-a-strategy-without-fooling-yourself.md) -- How the Kalshi bot's changes were tested
- [Simulation & Probability Modeling for Prediction Markets](simulation-and-probability-modeling.md) -- Models for pricing a strike
- [Fees, Rebates and Who Keeps the Spread](fees-rebates-and-who-keeps-the-spread.md) -- Kalshi's taker fee by price
- [Latency Arbitrage Bots on Polymarket](latency-arbitrage-bots.md) -- The lag that was not found on Kalshi's strikes
- [Competitive Landscape & Market Evolution](competitive-landscape-market-evolution.md) -- Other wallets whose results faded
- [Data Infrastructure & Production Trading Systems](data-infrastructure-production-systems.md) -- Checking a wallet's tables against its profile
- [Polymarket Making & Trading Strategies](polymarket-trading-strategies.md) -- These results beside other strategies
- [Counting Markets: Posts and Spoken Words](counting-markets-posts-and-words.md) -- Ladders of contracts on a count instead of a price

## Open Questions

- Why did "completion" turn negative in 2026: fewer mispriced strikes, bad luck, or a change in what it trades?
- What share of its trades were resting orders?
- Would the Kalshi bot's rule have made money on Polymarket, where the fee on these markets is lower?
- How much of each group's profit came from positions held to settlement?
