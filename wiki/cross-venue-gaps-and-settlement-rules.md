---
title: "Cross-Venue Gaps and Settlement Rules"
type: wiki
tags: [arbitrage, settlement, kalshi, polymarket, cross-venue, weather-trading, crypto]
sources:
  - raw/youngidiotfomo-2130033899128475686.md
  - raw/dylancookquant-2131116426891321363.md
  - raw/0xvacola-2130795768868925524.md
  - raw/WildTraderB-2128757612770710011.md
  - raw/WildTraderB-2130564493252215112.md
  - raw/0xvacola-2131990268597489679.md
  - raw/0xvacola-2133102595803611481.md
  - raw/0xvacola-2132905119939264668.md
  - raw/ailabsitx-2132160038865182880.md
  - raw/ailabsitx-2133421282549236192.md
  - raw/DGLL7777-2133702099217391904.md
source_count: 11
status: draft
last_compiled: 2026-12-19
---

# Cross-Venue Gaps and Settlement Rules

The same question on two venues is often not the same bet, because each venue reads its answer from a different source. That difference creates price gaps that can persist, and it is also the risk of trading them: both legs can lose. Other gaps come from speed. During live games one venue reprices a few seconds after the other, and those gaps close within seconds or minutes. Most of the gaps reported here are small, often tens of dollars at a price, and no source has yet shown a live profit from them. [Source: youngidiotfomo-2130033899128475686.md; dylancookquant-2131116426891321363.md; ailabsitx-2132160038865182880.md; ailabsitx-2133421282549236192.md] A venue can also change its source while people hold positions, according to one post. [Source: 0xvacola-2131990268597489679.md]

## Who Reads What

As stated by the sources. This project checked only the first and last rows against a venue's own data, as described below the table. For two rows @0xvacola reports how often the stated rule matched the results: 99.2% of 376 markets for Polymarket (international) and 98.6% of 287 Bitcoin 5-minute markets for Predict.fun. Those rates are the author's own and were not verified here. [Source: 0xvacola-2130795768868925524.md; image 2130795768868925524_2.jpg]

| Market | Venue | Settles on | Source |
|---|---|---|---|
| Bitcoin 5- and 15-minute up/down | Polymarket (international) | Chainlink, 60-second average | 0xvacola-2130795768868925524.md |
| Same | Polymarket US | CF Benchmarks index, 60-second average | 0xvacola-2130795768868925524.md |
| Bitcoin 5-minute up/down | Predict.fun | spot price at close against open | 0xvacola-2130795768868925524.md |
| Bitcoin 15-minute up/down | Predict.fun | the middle of Binance's order book at one moment | DGLL7777-2133702099217391904.md |
| Bitcoin 15-minute up/down | Kalshi | CF Benchmarks index (BRTI), 60-second average | 0xvacola-2133102595803611481.md, with a reply by @flow15m |
| Bitcoin price targets | Kalshi | an averaged price index | youngidiotfomo-2130033899128475686.md |
| Same | Polymarket | one Binance candle | youngidiotfomo-2130033899128475686.md |
| Daily temperature | Kalshi | The Weather Company's reading | dylancookquant-2131116426891321363.md |
| Same | Polymarket US | the National Weather Service daily climate report | dylancookquant-2131116426891321363.md |
| Same | Polymarket (international) | routine airport weather reports (METAR) on a US government aviation site, with exceptions described below | 0xvacola-2131990268597489679.md |

The first row matches two markets read on 4 December 2026, one 5-minute and one 15-minute. Both list Chainlink's 60-second average stream for Bitcoin as the settlement source. [Source: outputs/explore-2026-12-04-data/flow-taskB_rules.json]

The last row matches one market, on the lowest temperature in Munich on 4 December 2026. Its listed settlement source was the METAR page for Munich airport. The saved data does not show whether special reports count. No highest-temperature market and no other city was checked. [Source: outputs/explore-2026-12-04-data/flow-taskB_rules.json]

The METAR rule may not cover every city. @0xvacola, the source for that row, also says the Shenzhen market was switched back to Weather Underground, a public weather site, and mentions readings from the Hong Kong Observatory. The post adds that Polymarket's international site does not use the same stations as Kalshi and Polymarket US in New York or Chicago, nor the same start and end of the day. [Source: 0xvacola-2131990268597489679.md]

@dylancookquant compared 46 markets listed on both Kalshi and Polymarket US and says Bitcoin, Fed and Supreme Court markets differ too. The detail is on the author's own site and is not in this knowledge base. [Source: dylancookquant-2131116426891321363.md]

## What a Small Difference Does

**Temperature.** The ranges are 2° wide, so a 1° disagreement between sources can settle the same range YES on one venue and NO on the other. The post gives this as a possibility, with no example and no frequency. [Source: dylancookquant-2131116426891321363.md]

@0xvacola names three details that can change the settled temperature. The post quotes no rule text for them. [Source: 0xvacola-2131990268597489679.md]

- **Station.** Airport stations often differ from city weather apps by 3 to 8°F.
- **Type of report.** Airports issue routine reports on a schedule, and special ones (SPECI) when the weather changes suddenly. Only routine reports count on Polymarket's international site, so a short spike may never enter the result.
- **Rounding.** 22.5°C is 72.5°F and counts as 73°F, while 22.4°C is 72.32°F and counts as 72°F. The Hong Kong Observatory drops the decimal instead, so 32.9°C falls in the 32°C range.

**Compiler analysis.** The conversions are correct. A tenth of a degree changes the winner only when the edge of a range lies between the two rounded values, here between 72°F and 73°F.

**Crypto.** A model built for an averaged settlement lost 7.89¢ a share on a venue that settles on spot. Changing only the settlement rule turned the same replay into +18.12¢, assuming orders can be cancelled in 8 ms. The same chart puts the venue's real delay at 1,100 ms, with 83.3% of fills caught before the cancel arrived. This is a replay over 287 Predict.fun markets, not live trading. [Source: 0xvacola-2130795768868925524.md; image 2130795768868925524_2.jpg]

The same post has a separate replay on cancel delay, apparently on 376 Polymarket markets. At a 6¢ edge setting, the author says, going from 8 ms to 1,100 ms turns a gain of 8.70¢ a share into a loss of 2.20¢. The chart for that test does not state its edge setting, and it shows no loss at 1,100 ms. The author's own version falls from +11.6¢ to +6.3¢, and the rebuilt version of another trader's strategy rises from +6.6¢ to +8.0¢. The author also says "this replay" covers 6 hours, without saying which one. [Source: 0xvacola-2130795768868925524.md; image 2130795768868925524_1.jpg]

**Compiler analysis.** The 6 hours probably refers to the Polymarket test. The 287 Predict.fun markets are all Bitcoin 5-minute markets, and 287 of those back to back last almost 24 hours.

The exchange a price comes from matters too. Binance sat about $38 above Chainlink on 14 and 15 December, and comparing its uncorrected closing price with Chainlink's opening price named the wrong winner in 17.63% of 278 5-minute windows. [Source: 0xvacola-2132905119939264668.md] The details are in [Short-Cycle Crypto Markets](short-cycle-crypto-markets.md).

**Compiler analysis.** Suppose you buy YES on venue A and NO on venue B for 97¢ in total. If both venues always agree, you collect $1. If they disagree, you collect either $2 or nothing, depending on which way. A 3¢ gain is wiped out if the bad disagreement happens more than about 3 times in 100. The rule difference is therefore harmless only when it can break in one direction, and that has to be read from the contracts, not from past agreement.

## When a Venue Changes Its Source

@0xvacola describes a case on Polymarket's temperature market for Shenzhen. In late March the readings on Weather Underground and the METAR reports for Shenzhen airport were 2°C apart. On 28 March Polymarket moved the settlement source from the first to the second. Traders who followed Weather Underground thought a bet against 27°C was safe and bought NO at 99.8¢. The market settled against them, and one trader lost $7,883. Days later the source was switched back. The post says the only notice was one sentence in the rules, with no alert to holders. [Source: 0xvacola-2131990268597489679.md]

This is one account's report. It links to no market, wallet or rule page. It does link to another post by the same account, which is not in this knowledge base. The author also promotes their own tool that checks settlement rules. [Source: 0xvacola-2131990268597489679.md]

**Compiler analysis.** The post says "the exact same market" was switched back days later. A daily temperature market lasts only a few days, so this probably means later markets for the same city. The size of the loss follows from the price: at 99.8¢ a correct $7,883 position gains about $16. More on that trade-off is in [Buying Nearly Decided Outcomes](buying-nearly-decided-outcomes.md).

## Does the Gap Pay?

**The positive case.** @youngidiotfomo tested seven ideas and kept one: the same Bitcoin target on Kalshi and Polymarket. In six days a recorder found 278 gaps of at least one point after both venues' fees, counting only the side where the rule difference can help. None of the 29 pairs that had settled resolved differently. Most gaps had tens of dollars available. The author had not traded it yet and says a gap "is not money until both legs fill". [Source: youngidiotfomo-2130033899128475686.md]

**Less encouraging.** @WildTraderB put the best cross-market combination at 4.7% a year, about $0.26 a day on $2,000. That appears to mean pairs of markets on Polymarket, because the table lists Kalshi separately: the author's team was restricted from opening accounts, which blocked the test. [Source: WildTraderB-2128757612770710011.md; WildTraderB-2130564493252215112.md; image 2130564493252215112_3.jpg]

**Compiler analysis.** With 29 settled pairs and no disagreement, the true rate of disagreement could still be as high as about 10% (the usual "rule of three" gives 3 ÷ 29). A harmful disagreement in 1% to 3% of pairs would already erase a gap of one to three points. The result therefore rests on the author's reading that the rule difference can only help on the chosen side, not on the 29 outcomes.

**In the last minute of 15-minute markets.** @flow15m says that over 905 settled windows around 14 and 15 December, Polymarket's price moved before Kalshi's on 15.9% of the changes of leader in the final minute. Another reader objects that the minute should be split by seconds left, because with 30 seconds to go half of Kalshi's average is already fixed. No profit is claimed, and neither statement was checked. [Source: 0xvacola-2132905119939264668.md, replies by @flow15m and @polytutor]

**A copy is not a second opinion.** In 84,000 snapshots of a venue that mirrors Polymarket, a real gap appeared 8 times, with nothing to buy at that price. [Source: youngidiotfomo-2130033899128475686.md]

## How Long Do Sports Gaps Last?

@ailabsitx, who runs a scanner for gaps between Kalshi and Polymarket, published two recordings. The posts point to the author's own site for the full data, which was not checked here. [Source: ailabsitx-2132160038865182880.md; ailabsitx-2133421282549236192.md]

| | 13 days, Kalshi and Polymarket | One NBA game, Spurs–Cavaliers, Kalshi and Polymarket US |
|---|---|---|
| Data | 102,164 order-book readings, not only sports | 71,483 updates, recorded at intervals under a second |
| Gaps during games | 28 of 3% or more before fees, in NFL and NBA games | 37; the smallest gap counted is not stated |
| How long they lasted | 25 for 1 minute, two for 2, one for 3 | 0.3 to 16.5 seconds, median about 4.5 |
| Before games | gaps of 3% or more lasted 1 to 2 minutes | none in 4 hours |

[Source: ailabsitx-2132160038865182880.md, with the author's replies; ailabsitx-2133421282549236192.md, with the author's replies]

The author says the gaps open after a play, when one venue's makers reprice seconds before the other's. [Source: ailabsitx-2133421282549236192.md, reply by the author]

**Compiler analysis.** The first recording appears to take one reading a minute, so "1 minute" may mean a gap seen once. The second recording suggests many of those lasted only seconds. The first post also calls prices before games "efficient to the cent", yet it counts gaps of 3% or more before games. It also says no gap during a game lasted over three minutes, but that one of the 28 was at 3% or more five minutes on. That gap may have closed and reopened.

**Large percentages come with little size.** A 37% gap in a Thursday night NFL game had 24 contracts available, for at most $8.88. A 5.06% gap one minute earlier had 2,440 contracts, for at most $123.40. Gaps that stayed open from 10 minutes to 17 hours were all in contracts on unlikely Fed outcomes, priced at 1¢ to 2¢. The author calls these tiny in size and the most likely to settle differently on the two venues, and once logged 24 false signals there. [Source: ailabsitx-2132160038865182880.md, replies by the author]

**What a simulation made of the 37 gaps.** This is paper trading on one game, with $100 a leg, a 500 ms delay and taker fees included. A leg is one of the two trades in the pair. [Source: ailabsitx-2133421282549236192.md, reply by the author]

| Method | Result |
|---|---|
| Buy both legs at once | +$15.34, after $17.46 lost on undoing pairs where one leg failed |
| Buy on the slower venue first, then the other | +$26.01 |
| The same strategy on readings 10 seconds apart | −$10.39 |

**Compiler analysis.** Spread over 37 gaps, $15.34 is about 41¢ each and $26.01 about 70¢, on up to $200 committed. The post does not say how many gaps the simulation traded. The result changes sign with the speed of the data, and a delay longer than 500 ms was not shown. It also covers a period when Polymarket US had a fee promotion for automated traders, which the author says ends on 31 December 2026. The post does not say whether the simulation counts it.

The author reports more gaps the next night, up to 15.4% after fees in one NBA game and 14.5% and 13.3% in two NHL games. The percentage size of the 37 earlier gaps is not given, so the two nights cannot be compared. All 26 gaps in that NBA game are said to have settled at $1. The post does not say how many contracts were available in any of them. [Source: ailabsitx-2133421282549236192.md, reply by the author] A reader asked how the clocks of the two venues were matched, and the saved replies hold no answer. [Source: ailabsitx-2132160038865182880.md, reply by @mcelia]

## Before Trading a Pair

Drawn from the sources above:

1. Read both contracts' settlement source, time and rounding. [Source: dylancookquant-2131116426891321363.md] Read them again before each trade, because the text can change. [Source: 0xvacola-2131990268597489679.md, reply by @NORVToken]
2. Work out which way a disagreement would pay, and keep only the side where it helps. [Source: youngidiotfomo-2130033899128475686.md]
3. Count the size available at the price, after both fees. [Source: youngidiotfomo-2130033899128475686.md]
4. Plan for one leg filling without the other. See [Arbitrage Detection & Mathematical Foundations](arbitrage-detection-mathematical-foundations.md).
5. Confirm that you are allowed to trade on both venues. Account rules stopped one team here. [Source: image 2130564493252215112_3.jpg]

## Sources

- [raw/youngidiotfomo-2130033899128475686.md](../raw/youngidiotfomo-2130033899128475686.md) -- Kalshi against Polymarket gaps on Bitcoin targets; mirror-venue check
- [raw/dylancookquant-2131116426891321363.md](../raw/dylancookquant-2131116426891321363.md) -- Temperature settlement sources on Kalshi and Polymarket US; a reply on 46 markets
- [raw/0xvacola-2130795768868925524.md](../raw/0xvacola-2130795768868925524.md) -- Settlement source by crypto venue and the cost of using the wrong one
- [raw/WildTraderB-2128757612770710011.md](../raw/WildTraderB-2128757612770710011.md) -- Cross-market combinations: 4.7% a year
- [raw/WildTraderB-2130564493252215112.md](../raw/WildTraderB-2130564493252215112.md) -- The same estimate in dollars a day, and the blocked Kalshi test
- [raw/0xvacola-2131990268597489679.md](../raw/0xvacola-2131990268597489679.md) -- Polymarket's temperature source, three reading details, and the Shenzhen source change. The post promotes the author's own rule-checking tool
- [raw/0xvacola-2133102595803611481.md](../raw/0xvacola-2133102595803611481.md) -- Kalshi's and Polymarket's settlement averages for short crypto markets
- [raw/0xvacola-2132905119939264668.md](../raw/0xvacola-2132905119939264668.md) -- The gap between Binance and Chainlink; replies on last-minute timing against Kalshi
- [raw/ailabsitx-2132160038865182880.md](../raw/ailabsitx-2132160038865182880.md) -- Length and size of gaps over 13 days. The author promotes their own gap scanner
- [raw/ailabsitx-2133421282549236192.md](../raw/ailabsitx-2133421282549236192.md) -- 37 gaps in one NBA game, with a paper simulation. The author promotes their own gap scanner
- [raw/DGLL7777-2133702099217391904.md](../raw/DGLL7777-2133702099217391904.md) -- What 15-minute markets on Predict.fun settle on
- [outputs/explore-2026-12-04-data/flow-taskB_rules.json](../outputs/explore-2026-12-04-data/flow-taskB_rules.json) -- The settlement source listed on one Munich lowest-temperature market and on two Bitcoin up/down markets

## Related

- [Arbitrage Detection & Mathematical Foundations](arbitrage-detection-mathematical-foundations.md) -- Arbitrage inside one venue, where both legs settle on the same source
- [Short-Cycle Crypto Markets](short-cycle-crypto-markets.md) -- The averaged settlement in detail
- [Weather Trading & Data-Driven Bots](weather-trading-bots.md) -- A forecast must target the reading the venue uses
- [Testing a Strategy Without Fooling Yourself](testing-a-strategy-without-fooling-yourself.md) -- "Is it the same bet?" as the first test question
- [Fees, Rebates and Who Keeps the Spread](fees-rebates-and-who-keeps-the-spread.md) -- Taker fees on Polymarket and Kalshi
- [Buying Nearly Decided Outcomes](buying-nearly-decided-outcomes.md) -- Where a changed or unusual settlement rule costs the most
- [Latency Arbitrage Bots on Polymarket](latency-arbitrage-bots.md) -- Gaps caused by speed rather than by rules
- [Tennis In-Play Two-Sided Trading (thestingsnake Case Study)](tennis-in-play-two-sided-trading.md) -- Tennis markets that settled 50-50, another rule to read first

## Open Questions

- How often do Kalshi and Polymarket US temperature markets actually settle differently for the same city and day?
- What do the contracts themselves say? The table above rests almost entirely on the authors' statements.
- How often does Polymarket change a settlement source while a market is open, and how are holders told?
- How large is the Kalshi and Polymarket gap once both legs are filled with real money?
- How long do the gaps on Bitcoin targets last, and do they close before settlement? @youngidiotfomo counted 278 of them but gives no durations, and the durations above are reported only for sports and Fed markets.
- Does the simulated profit on live games survive real orders, and the end of Polymarket US's fee promotion?
