---
title: "Buying Nearly Decided Outcomes"
type: wiki
tags: [polymarket, sports, in-play, bots, wallet-analysis, risk-management, settlement]
status: draft
sources: [raw/herman_m8-2131858427744027080.md, raw/WildTraderB-2128757612770710011.md, raw/0xyanni-2132011540010463696.md, raw/Mikocrypto11-2130965445398446268.md, raw/0xvacola-2131990268597489679.md, raw/JRabik-2133202902126641541.md, raw/fahadacheemaa-2133481131869646989.md, raw/herman_m8-2132942830003712487.md, raw/herman_m8-2132225127739765163.md, raw/herman_m8-2133302499855479061.md]
source_count: 10
last_compiled: 2026-12-19
---

# Buying Nearly Decided Outcomes

Some bots wait until a result looks certain, buy it at 95¢ to 99.9¢, and collect $1 when the market settles. Nearly every trade wins, but one loss wipes out about 20 wins at 95¢ and about 100 at 99¢. The public evidence disagrees on whether this pays. One sports wallet is reported at +$437,557 after fees over ten months, but that covers all its trades. Before fees, its positions bought at 99¢ and up made $154,373 and those at 95–99¢ made $116,136. The rest came from cheaper positions. A replay of another wallet's approach on public data lost money. [Source: herman_m8-2131858427744027080.md; image 2131858427744027080_1.png; WildTraderB-2128757612770710011.md]

## The Arithmetic

A share pays $1 if it is right and nothing if it is wrong. Bought at price `p`, it gains `1 − p` or loses `p`. Before fees, the trade breaks even when the share of losing trades equals `1 − p`. [Source: image 2131858427744027080_1.png]

**Compiler analysis.** The table applies that rule to equal-sized trades held to settlement. The fee column uses Polymarket's sports formula from [Fees, Rebates and Who Keeps the Spread](fees-rebates-and-who-keeps-the-spread.md), at the 0.05 rate.

| Price paid | Gain per share if right | Losses allowed before fees | Wins erased by one loss | Taker fee as a share of the gain |
|---|---|---|---|---|
| 90¢ | 10¢ | 10% | 9 | 4.5% |
| 95¢ | 5¢ | 5% | 19 | 4.8% |
| 99¢ | 1¢ | 1% | 99 | 5.0% |
| 99.8¢ | 0.2¢ | 0.2% | 499 | 5.0% |

The fee takes only about a twentieth of the gain. The loss rate decides the result.

## How Often Does a 99¢ Outcome Lose?

| Measured on | Kind of result | Share that lost | Outcome |
|---|---|---|---|
| Wallet 0xB595…D5922, 59,184 positions at 99¢ and up, February to December 2026 | real money, somebody else's wallet | 0.28% | +$154,373 before fees |
| Wallet BoneOhio, its own trades over 60 days | real money, somebody else's wallet | 0.64% | dollar result not given |
| A replay of 62,970 BoneOhio trades from public data | simulation by @WildTraderB | 1.67% (lower end of the 95% interval: 1.15%) | −$123.47 |

[Source: image 2131858427744027080_1.png; WildTraderB-2128757612770710011.md; image 2128757612770710011_3.jpg]

The break-even line at 99¢ is 1%, so the first two rows sit below it and the third above it. @WildTraderB's explanation is that BoneOhio's entry filter cannot be seen in public data, so a replay that uses only public data must lose. [Source: WildTraderB-2128757612770710011.md] @herman_m8 describes the other wallet's rule as watching the live score, and calls that a reconstruction from its trades. [Source: image 2131858427744027080_1.png]

**Compiler analysis.** The rows are not a like-for-like test. They cover different wallets and count different things, positions in one case and trades in the others. Both wallets also drew attention because they had made money, so neither shows what a typical bot earns. What the rows share is a thin margin. Suppose 1.67% of the first wallet's positions at 99¢ and up had lost. With all positions the same size, that group would have ended about $168,000 down before fees. With the wallet's actual average loss (about $514) and average win (about $4.07), it would have ended about $271,000 down. The actual result was $154,373 up.

## One Sports Wallet in Detail

The fullest record is a one-page note by @herman_m8 on the wallet 0xB595…D5922. It covers 2 February to 11 December 2026 and cites Polymarket's public data. The figures were not checked against that data here, and the post's link to the wallet carries a referral code. [Source: herman_m8-2131858427744027080.md; image 2131858427744027080_1.png]

| Item | Amount |
|---|---|
| Trading profit before fees | +$457,441 |
| Fees paid, net of $5,051 refunded | −$23,559 |
| Rebates and rewards | +$3,676 |
| Profit after fees | +$437,557 |

It closed 85,783 positions on $42.1M of volume. Nine of 11 calendar months were positive after fees. The best was July at +$92,680. October lost $8,019, and December had lost $9,781 by the 11th. The largest fall from a peak was $33,418. [Source: image 2131858427744027080_1.png]

**By entry price, before fees.** The first five columns are from the note. The last is computed here. [Source: image 2131858427744027080_1.png]

| Entry price | Positions | Profitable | Money used | Profit | Return on money used |
|---|---|---|---|---|---|
| 99¢ and up | 59,184 | 59,011 | $24.44M | +$154,373 | 0.6% |
| 95–99¢ | 15,800 | 15,727 | $8.96M | +$116,136 | 1.3% |
| 90–95¢ | 2,705 | 2,560 | $1.05M | +$24,371 | 2.3% |
| Under 90¢ | 8,094 | 6,197 | $1.44M | +$161,224 | 11.2% |

**By type of market, before fees.** [Source: image 2131858427744027080_1.png]

| Market | Positions | Money used | Profit |
|---|---|---|---|
| Tennis matches | 10,896 | $11.40M | +$180,725 |
| Football goal totals (over or under) | 39,547 | $9.61M | +$119,989 |
| Football win, draw, spread, both teams to score | 22,790 | $8.82M | +$98,630 |
| Esports maps and series | 4,871 | $4.21M | +$40,047 |
| Football exact score | 5,118 | $0.82M | +$20,311 |
| Other, including US college sports and baseball | 2,561 | $1.02M | −$3,597 |

**Compiler analysis.**

- **The label is too narrow.** The post says the bot buys at 95–99.9¢. Positions opened under 90¢ used about 4% of the money and made about 35% of the profit, the largest share of any price group. The post does not mention this group, and nothing in the source explains how those trades were chosen.
- **One position outweighs a whole group.** The worst trade, a lower-tier tennis match in Caserta, was bought at 92¢ and lost $26,674. That is more than the 90–95¢ group made in ten months. The post names this trade right after the 167 losers at 99¢ and up, but at 92¢ it is not one of them.
- **Losing positions were larger.** The 167 losers at 99¢ and up cost $85,758, about $514 each. The average winner made about $4.07. One average loss therefore erased about 126 average wins, not the 99 that equal sizes would give.
- **The totals nearly agree.** Both tables add up to 85,783 positions and about $456,100 of profit. The account summary says $457,441, about $1,300 more. At 99¢ and up, 173 positions were not profitable but only 167 are called losers, so six probably broke even.
- **The recent months are weaker.** Two of the last three months were negative. That may be chance or a shrinking edge, and this record cannot separate the two.

## A Perfect Record That Was Mostly Something Else

@0xyanni examined a sports bot advertised with a 100% win rate: 121 closed trades, all profitable, within eight days in December. This is somebody else's wallet, the post gives no address, and the script output it refers to did not survive in the saved copy. [Source: 0xyanni-2132011540010463696.md]

| Group | Trades | Typical stake | Result | Median time held |
|---|---|---|---|---|
| Bought at about 95¢, sold at 99¢ | 104 | about $1,400 | about $44 profit each | 3 minutes |
| Bought at about 2¢, sold at 89–98¢ | 17 | about $29 | $497 in total became $21,081 | 8 minutes |

The 17 cheap trades made 82% of the profit. They were half-time and second-half spread markets. The expensive group was almost all "No" on exact-score markets, which wins on any other score. The author's guess is that the bot buys prices that have not caught up with the game, and says the trades show what happened but not why. [Source: 0xyanni-2132011540010463696.md]

On the expensive side one loss would cost about 31 wins. The author's point is that the win rate hides this, while profit split by entry price and the size of one loss show it. [Source: 0xyanni-2132011540010463696.md]

**Compiler analysis.** With $44 gained against $1,400 at risk, the break-even loss rate is about 3%. After 104 wins and no losses, the true loss rate could still be as high as about 2.9% (the "rule of three", 3 ÷ 104), and that assumes the trades were independent. Several may come from the same match. Eight days therefore do not show that the expensive side pays. The rounded figures also do not quite fit: $1,400 moving from 95¢ to 99¢ would gain about $59 before fees, not $44.

A perfect record can also be staged. @JRabik traced another "100% win rate" sports bot to four wallets whose winnings appear to come from two wallets that lost every bet. The author suspects one owner but cannot prove it. That case is in [Data Infrastructure & Production Trading Systems](data-infrastructure-production-systems.md). [Source: JRabik-2133202902126641541.md]

## High Prices Before the Result Is Known

A contract can also cost 90¢ or more while the result is still open. The arithmetic is the same, and the records are mixed. The first three rows are real trades by other people's wallets. The bipbipbop and Quarrelsome-Branch results are before fees. The note on completion does not say, but that wallet's fees came to only $0.17 after refunds. The last row is paper trading. [Source: herman_m8-2132942830003712487.md; image 2132942830003712487_0.png; herman_m8-2132225127739765163.md; image 2132225127739765163_2.png; herman_m8-2133302499855479061.md; image 2133302499855479061_2.png; fahadacheemaa-2133481131869646989.md]

| Who and where | Bought at | Positions | Result |
|---|---|---|---|
| Wallet bipbipbop, mostly Musk post counts | 95¢ and up | 3,431 | −$139.5K on $7.66M |
| Wallet completion, crypto price levels | 90¢ and up | 385 | +$60,005 on $1.24M |
| Wallet Quarrelsome-Branch, spoken words | 90¢ and up | 120 | +$0.7K on $49.7K |
| @fahadacheemaa's Kalshi bot, crypto price levels | about 88¢ on average | 703 | −$33.24 on paper, with 87.9% won |

[Source: herman_m8-2132942830003712487.md; image 2132942830003712487_0.png; herman_m8-2132225127739765163.md; image 2132225127739765163_2.png; herman_m8-2133302499855479061.md; image 2133302499855479061_2.png; fahadacheemaa-2133481131869646989.md]

**Compiler analysis.** The 88¢ is the bot's stated break-even win rate, which includes the fee if the author counted it. bipbipbop holds its expensive positions as part of quoting many brackets at once, so its loss is not a test of buying favorites. The details are in [Crypto Strike Markets](crypto-strike-markets.md) and [Counting Markets: Posts and Spoken Words](counting-markets-posts-and-words.md). [Source: fahadacheemaa-2133481131869646989.md; herman_m8-2132942830003712487.md; image 2132942830003712487_0.png]

## What Makes a Decided Outcome Lose

- **The game turns.** @herman_m8's note names the rare comeback and the late goal. [Source: image 2131858427744027080_1.png]
- **The bot misreads the game.** One trader left 1¢ to 3¢ bids in thin side markets. A picture in the post lists seven fills against bots buying the other side at 97–99¢. In three of them, at 98.5–99¢, the bot had the wrong side. In two it was right, and two settled 50-50. The account is in [Choosing a Niche by Learning Rate and Reachable Size](niche-selection-by-learning-rate.md). [Source: Mikocrypto11-2130965445398446268.md; image 2130965445398446268_1.jpg]
- **The market settles 50-50.** This has happened in tennis, and it costs a 98¢ buyer about half the stake. See [Tennis In-Play Two-Sided Trading](tennis-in-play-two-sided-trading.md). [Source: Mikocrypto11-2130965445398446268.md; image 2130965445398446268_1.jpg]
- **The venue changes the rule.** @0xvacola reports a trader who bought NO at 99.8¢ on a weather market and lost $7,883 when Polymarket switched the settlement source. See [Cross-Venue Gaps and Settlement Rules](cross-venue-gaps-and-settlement-rules.md). [Source: 0xvacola-2131990268597489679.md]

**Compiler analysis.** In the last case the trader stood to gain about $16 on $7,883. The last two causes do not depend on the score, so a bot that reads the game perfectly is still exposed to them.

## Sources

- [raw/herman_m8-2131858427744027080.md](../raw/herman_m8-2131858427744027080.md) -- Record of wallet 0xB595…D5922 by entry price and market type, in the attached note. The post's wallet link carries a referral code
- [raw/0xyanni-2132011540010463696.md](../raw/0xyanni-2132011540010463696.md) -- A 121-trade wallet split by entry price. The article carries a Polymarket referral link, its title claims $27,000 of earnings that the saved text never accounts for, and the saved text stops partway through the tenth of 13 ways
- [raw/WildTraderB-2128757612770710011.md](../raw/WildTraderB-2128757612770710011.md) -- BoneOhio's loss rate and the losing replay
- [raw/Mikocrypto11-2130965445398446268.md](../raw/Mikocrypto11-2130965445398446268.md) -- Seven fills against bots buying at 97–99¢: three where the bot was wrong, two where it was right, and two that settled 50-50. The author's reply links to the wallet with a referral code
- [raw/0xvacola-2131990268597489679.md](../raw/0xvacola-2131990268597489679.md) -- A 99.8¢ position lost to a change of settlement source. The post promotes the author's own rule-checking tool
- [raw/JRabik-2133202902126641541.md](../raw/JRabik-2133202902126641541.md) -- A perfect record that may have been staged between linked wallets
- [raw/herman_m8-2132942830003712487.md](../raw/herman_m8-2132942830003712487.md) -- Loss at 95¢ and up in post-count markets. The post's wallet link carries a referral code
- [raw/herman_m8-2132225127739765163.md](../raw/herman_m8-2132225127739765163.md) -- Profit at 90¢ and up in crypto strike markets. The post's wallet link carries a referral code
- [raw/herman_m8-2133302499855479061.md](../raw/herman_m8-2133302499855479061.md) -- Result at 90¢ and up in word markets. The post's wallet link carries a referral code
- [raw/fahadacheemaa-2133481131869646989.md](../raw/fahadacheemaa-2133481131869646989.md) -- A bot that won 87.9% of its paper trades and lost money

## Related

- [Polymarket Making & Trading Strategies](polymarket-trading-strategies.md) -- This approach beside the other strategies tested in late 2026
- [Latency Arbitrage Bots on Polymarket](latency-arbitrage-bots.md) -- Other bots whose high win rates need the same check against price
- [Data Infrastructure & Production Trading Systems](data-infrastructure-production-systems.md) -- How to recognize this type of bot, and how to audit a wallet
- [Choosing a Niche by Learning Rate and Reachable Size](niche-selection-by-learning-rate.md) -- The trader on the other side of these bots' mistakes
- [Tennis In-Play Two-Sided Trading (thestingsnake Case Study)](tennis-in-play-two-sided-trading.md) -- Another in-play tennis wallet, and the 50-50 settlements
- [Cross-Venue Gaps and Settlement Rules](cross-venue-gaps-and-settlement-rules.md) -- Settlement sources, and what happens when one changes
- [Fees, Rebates and Who Keeps the Spread](fees-rebates-and-who-keeps-the-spread.md) -- The fee formula behind the arithmetic table
- [Order Caps Choose the Price Band](order-caps-choose-the-price-band.md) -- Returns by entry price in other data sets
- [Testing a Strategy Without Fooling Yourself](testing-a-strategy-without-fooling-yourself.md) -- Why a short winning record proves little
- [Crypto Strike Markets: Above, Touch and Range Contracts](crypto-strike-markets.md) -- Buying the likely side while the result is still open
- [Counting Markets: Posts and Spoken Words](counting-markets-posts-and-words.md) -- A wallet that lost on its 95¢ positions and won on its cheap ones

## Open Questions

- What were the 8,094 positions that 0xB595…D5922 opened under 90¢, and why did they earn so much more per dollar?
- How much of that wallet's trading was done with resting orders? The note reports both fees and rebates but no split.
- Would a replay of its rule on public data lose, as the BoneOhio replay did?
- Were October and December a run of bad luck or the start of a decline?
- How often do markets priced at 99¢ settle against the score because of a rule, and not because of the game?
