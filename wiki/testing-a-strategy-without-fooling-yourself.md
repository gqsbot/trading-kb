---
title: "Testing a Strategy Without Fooling Yourself"
type: wiki
tags: [evaluation, backtesting, closing-line-value, quantitative-trading, trading-strategies, polymarket]
sources:
  - raw/WildTraderB-2128757612770710011.md
  - raw/WildTraderB-2130217005102006629.md
  - raw/WildTraderB-2130564493252215112.md
  - raw/PinacleTerminal-2130254912248263129.md
  - raw/youngidiotfomo-2130033899128475686.md
  - raw/gaserdgg-2130949959415480371.md
  - raw/gaserdgg-2131346400856178778.md
  - raw/warrengg_-2131439629257642025.md
  - raw/0xSurferX-2129593585817243716.md
  - raw/pingyujc-2131176003246731623.md
  - raw/PinacleTerminal-2131868035690475523.md
  - raw/SDLeoG-2132881054264402046.md
  - raw/SDLeoG-2133607448036438396.md
  - raw/DGLL7777-2133702099217391904.md
  - raw/fahadacheemaa-2133481131869646989.md
source_count: 15
status: draft
last_compiled: 2026-12-19
---

# Testing a Strategy Without Fooling Yourself

Six authors tested prediction-market and betting strategies in late 2026 and published the failures. Almost nothing passed, and most of what first looked profitable came from a small set of testing errors: data from the future, prices nobody could trade, results counted before all bets had settled, and picking the best of many rules. This page collects the errors with their measured size, and the checks that caught them. [Source: WildTraderB-2130217005102006629.md; PinacleTerminal-2130254912248263129.md; youngidiotfomo-2130033899128475686.md; gaserdgg-2131346400856178778.md; SDLeoG-2132881054264402046.md; fahadacheemaa-2133481131869646989.md]

## What Was Tested and What Passed

| Author | Tested | Passed |
|---|---|---|
| @WildTraderB | 41 ideas screened, 34 approved, 28 tested to a verdict, against "more than $5 a day on $2,000, reliably" | 0 |
| @youngidiotfomo | 7 ideas that need no speed, recorded quotes on several venues | 1, not yet traded |
| @gaserdgg | 21 in-game rebalancing rules on 476 NFL games | 0 beat buy-and-hold |
| @gaserdgg | 3,519 paper quotes on Polymarket Combos | no edge; −0.5% after fees on the 2,166 tickets whose last leg had time to finish (95% interval −11.3% to +10.5%, which the author calls too narrow) |
| @PinacleTerminal | 128 simple football rules at Pinnacle's earlier price | 0 beat the fair close on average |
| @SDLeoG | 6 versions of buying a 60–70¢ favorite on Kalshi silver, oil and gas markets, backtest | 0 |
| @SDLeoG | Buying on Kalshi during games when sportsbooks rated the outcome higher, backtest | no; larger gaps lost more, in what the author calls a small sample (73 bets at gaps of 6¢ or more, 34 at 8¢ or more) |
| @fahadacheemaa | 12 ideas around a Kalshi crypto bot, backtests judged on unseen months | 1, which has lost 2.2% on paper since |

[Source: WildTraderB-2130564493252215112.md; youngidiotfomo-2130033899128475686.md; gaserdgg-2130949959415480371.md; gaserdgg-2131346400856178778.md; PinacleTerminal-2130254912248263129.md; SDLeoG-2132881054264402046.md; SDLeoG-2133607448036438396.md; fahadacheemaa-2133481131869646989.md]

The second @SDLeoG test is described in [In-Play Is Where Sports Flow and Maker Fills Are](in-play-sports-flow-and-maker-fills.md), and the 12 ideas in [Crypto Strike Markets](crypto-strike-markets.md). [Source: SDLeoG-2133607448036438396.md; fahadacheemaa-2133481131869646989.md]

"34 strategies, all failed" is how the first @WildTraderB post puts it. The last post corrects the reading: 28 were tested and failed, one was frozen but never run, two stopped at research, and three never started. [Source: WildTraderB-2130564493252215112.md]

## Six Errors and Their Size

### 1. Data from the future

One @WildTraderB strategy (buying the cheap side of 5-minute Bitcoin markets) was measured three ways. [Source: WildTraderB-2130217005102006629.md]

| Measurement | Net return |
|---|---|
| History with up to 30 seconds of future prices mixed in | +21.2% |
| The same history without them | −2.7% |
| Seven days of new data after the rules were frozen | −20.26% |

Thirty seconds sounds small, but it is 10% of a 5-minute market. [Source: WildTraderB-2130217005102006629.md]

### 2. A price nobody could trade

@youngidiotfomo's options-model strategy first showed +30% a trade. The backtest had bought the midpoint of an empty order book. [Source: youngidiotfomo-2130033899128475686.md] A related trap in @gaserdgg's NFL data: the price history seems to store the last trade, which bounces between bid and ask, so part of a "reversal" may be that bounce. [Source: gaserdgg-2130949959415480371.md]

Resting orders have their own version of this error, because a backtest can count fills that never come. A reader of @DGLL7777's post warns that assuming every resting order fills makes a strategy look better than it is. On that author's first night with a new filter, 1 of 19 live resting orders filled. This is not a normal fill rate, because the bot had cancelled the other 18 itself. The author blames a cancel threshold that conflicted with the entry threshold, and a 12-second timeout, and has since changed both. [Source: DGLL7777-2133702099217391904.md, with a reply by @fengyun2021] That bot and its 30-day backtest are in [Short-Cycle Crypto Markets](short-cycle-crypto-markets.md).

### 3. Counting bets before they can all settle

A parlay is marked lost as soon as one leg loses, but is marked won only after its last leg. A sample of "settled so far" is therefore full of losers. @gaserdgg's reading of the same test changed like this [Source: gaserdgg-2131346400856178778.md]:

| When and what was counted | Return |
|---|---|
| Day 2, 547 settled tickets | −54% |
| Day 4, 2,707 settled tickets | −20.2% |
| Only tickets whose last leg had time to finish (2,166) | −0.5% |

The fix is to choose the group by when its bets should have ended, not by whether they have.

### 4. Picking the best of many

@PinacleTerminal ranked 128 rules on the first half of the 2024/25 season and checked them on the second. The ten best went from +26.64% to −5.55%. The ten worst went from −59.43% to −3.68%. First-half profit said nothing about second-half profit (correlation −0.06). [Source: PinacleTerminal-2130254912248263129.md]

@gaserdgg cut one sample nearly thirty ways. The best price bucket returned +58.8%, but one upset appeared in 7 of its 42 winning tickets, and removing the three most common winning legs left +13.6%. [Source: gaserdgg-2131346400856178778.md]

@SDLeoG wrote down six versions of one rule before testing: buy the favorite at 60–70¢ shortly before a Kalshi silver, oil or natural gas market closes. Bought one hour before the close, it returned +18.6% per dollar over 64 trades in a backtest, on the same data used to study the rule. Bought three hours before, it lost 10%. The author then applied a deflated Sharpe ratio, a score that is marked down for the number of versions tried, and it rejected the rule. The author now only logs new results. The post does not mention fees. A reader asked whether the test used prices that could be bought, and the saved replies hold no answer. [Source: SDLeoG-2132881054264402046.md, with a reply by @TickFoundry]

**Compiler analysis.** At an average price of 65¢, 64 independent trades have a standard error of about 9 points on the return. The +18.6% is then about two standard errors from zero. That would look promising for a single test, but not for the best of six. Silver, oil and gas prices can also move together, which makes the real uncertainty larger.

Careful rules do not remove this error. @fahadacheemaa wrote each of 12 rules down before testing it and judged it only on months it had not seen. One passed, trading hourly markets only, and it has returned −2.2% on paper since. [Source: fahadacheemaa-2133481131869646989.md] **Compiler analysis:** with 12 attempts, one lucky pass is not surprising. A test that a worthless rule passes 5% of the time would pass at least one of 12 such rules 46% of the time, if the tests were independent. The post does not state its pass mark.

A live example of the risk is @warrengg_'s bet on first-half goals in the Dutch second division. Over 171 matches, betting every match lost 6%, prices of 0.54 or more lost 56%, and one filtered group made 49%. The post then bets on that group. The author says the sample is small and uses a minimum stake, but gives no group size and does not say whether the cut-offs were chosen before or after seeing the results. [Source: warrengg_-2131439629257642025.md]

### 5. One good week

@youngidiotfomo's count of early trades in new Bitcoin markets first showed +8.75%. Split by month over 271 days, early traders lost in eight months of ten. The gain came from one week, the December crash. [Source: youngidiotfomo-2130033899128475686.md]

A good start can mislead in the same way. @fahadacheemaa's paper account was up $178.45 after nine days, lost $137.26 on the tenth, and stood at −$33.24 after 43 days. [Source: fahadacheemaa-2133481131869646989.md]

### 6. Applying today's rules to old data

Fees changed on 20 November 2026. A reader of the fee post advises keeping each fill on the fee schedule of its own date, since a fee cut alone can make an unchanged strategy look better. [Source: 0xSurferX-2129593585817243716.md, reply by @PolyEdgeFinderX] @gaserdgg lists the same gap in the NFL test. [Source: gaserdgg-2130949959415480371.md]

## A Procedure That Holds Up

@WildTraderB's five steps [Source: WildTraderB-2130217005102006629.md]:

1. **Freeze the rules.** Entry, exit, fees and limits are fixed before the run.
2. **Write the stop conditions first.** Decide what result ends the test before seeing any.
3. **Run forward on new data.** Only data created after the freeze counts.
4. **Two people sign** each key summary.
5. **One yardstick** for every strategy: the same capital and the same daily target.

Not hitting a stop condition is not a pass. A pass also needs the confidence interval to exclude zero and the paper edge to exceed the price drift before execution. The best strategy made +$228 over 8 days, hit no stop condition, and still failed both tests. [Source: WildTraderB-2130217005102006629.md]

@youngidiotfomo's five questions cover the rest [Source: youngidiotfomo-2130033899128475686.md]:

- Is it the same bet: same question, same minute, same price source?
- Could anyone have traded it, or is it the midpoint of an empty book?
- Is it every month, or one crash week?
- Is it counted by event, or by dollars from a few big days?
- Is it after both venues' fees?

## Judge on Closing Line Value Before Profit

Closing line value (CLV) compares the price taken with the fair closing price: odds taken ÷ fair closing odds − 1. In the @PinacleTerminal test, a rule's CLV carried over from one half of the season to the next (correlation 0.85) while its profit did not. [Source: PinacleTerminal-2130254912248263129.md]

- **Sample size.** At an average price of 3.59, 50 bets have a standard error of about 26 points on profit, and 557 bets about 7.7. The author says a few hundred bets give a usable CLV, against thousands for profit. [Source: PinacleTerminal-2130254912248263129.md]
- **Part of the stability is structural.** Margins differ by league and odds, and those differences persist, as the author says. A correlation of 0.85 therefore does not mean that 85% of it is skill. [Source: PinacleTerminal-2130254912248263129.md]
- **Incentive.** The author sells a tool that scores bets on CLV. The split-season test uses a public data set, so it can be repeated. [Source: PinacleTerminal-2130254912248263129.md]

**Prediction markets scored below bookmakers in one test.** @PinacleTerminal reports a backtest in which 613 bets on Kalshi and Polymarket averaged −0.7% CLV, while every other type of book averaged above zero. The post names the taker fee as one thing to check, and promotes a tool that deducts it. It gives no dates, no error margin and no figures for the other books. It also does not say whether the −0.7% is before or after fees. [Source: PinacleTerminal-2131868035690475523.md]

**Compiler analysis.** The missing detail matters, because the fee can be larger than the result. By the post's own formula a Kalshi taker pays 3.5% of the stake at 50¢. If the −0.7% is before fees, the bets were worse than it suggests. Fees by price are in [Fees, Rebates and Who Keeps the Spread](fees-rebates-and-who-keeps-the-spread.md).

**Where the closing price comes from matters.** A bettor's audit of a thin exchange found that its closing price barely moved, so it was not a usable benchmark there, and advised checking against sharp sportsbook closes. [Source: pingyujc-2131176003246731623.md] @gaserdgg names the same missing check in both tests. [Source: gaserdgg-2130949959415480371.md; gaserdgg-2131346400856178778.md]

## Dependence Shrinks the Sample

**Compiler analysis.** Three sources reach the same point from different sides, and it applies to every interval quoted in this knowledge base.

- 3,519 combos were built from 1,583 different legs, so one result moves dozens of tickets, and the author says the stated intervals are too narrow. [Source: gaserdgg-2131346400856178778.md]
- The NFL test resampled whole weeks rather than single games. [Source: gaserdgg-2130949959415480371.md]
- The public-tape method in this knowledge base resamples whole fixtures, because trades inside one match share one outcome. [Source: maker-edge-map-from-the-public-tape.md]

Count independent events, not rows.

## What These Tests Cannot Rule Out

- A null result is limited to its size and speed. @WildTraderB tested with $2,000 and says the method cannot see private triggers. [Source: WildTraderB-2130217005102006629.md]
- With 476 games, an edge under 3% per game would not show. [Source: gaserdgg-2130949959415480371.md]
- Most of the 28 failures are reported without full data. In the final table, several lines list no separate result, and one sports signal appeared twice against a threshold of 200 bets. [Source: image 2130564493252215112_3.jpg]
- Discipline is part of the test. During one live trial the author placed 48 trades by hand and lost $363.83, about ten times what the strategy itself lost. [Source: WildTraderB-2130217005102006629.md]

## Sources

- [raw/WildTraderB-2128757612770710011.md](../raw/WildTraderB-2128757612770710011.md) -- 34 strategies, results
- [raw/WildTraderB-2130217005102006629.md](../raw/WildTraderB-2130217005102006629.md) -- The five-step method and the look-ahead comparison
- [raw/WildTraderB-2130564493252215112.md](../raw/WildTraderB-2130564493252215112.md) -- The final count, and a table of all 34 in the last image
- [raw/PinacleTerminal-2130254912248263129.md](../raw/PinacleTerminal-2130254912248263129.md) -- Split-season test of 128 rules, CLV against profit
- [raw/youngidiotfomo-2130033899128475686.md](../raw/youngidiotfomo-2130033899128475686.md) -- Seven ideas, six rejected, five questions
- [raw/gaserdgg-2130949959415480371.md](../raw/gaserdgg-2130949959415480371.md) -- 21 rebalancing rules on 476 NFL games, with a list of remaining gaps
- [raw/gaserdgg-2131346400856178778.md](../raw/gaserdgg-2131346400856178778.md) -- Combos test and the settled-first bias
- [raw/warrengg_-2131439629257642025.md](../raw/warrengg_-2131439629257642025.md) -- A small filtered backtest used to pick a live bet
- [raw/0xSurferX-2129593585817243716.md](../raw/0xSurferX-2129593585817243716.md) -- A reply on fee schedules in replays
- [raw/pingyujc-2131176003246731623.md](../raw/pingyujc-2131176003246731623.md) -- Why a thin exchange's own closing price is a weak benchmark
- [raw/PinacleTerminal-2131868035690475523.md](../raw/PinacleTerminal-2131868035690475523.md) -- CLV of 613 bets on Kalshi and Polymarket. The post promotes the author's own betting tool
- [raw/SDLeoG-2132881054264402046.md](../raw/SDLeoG-2132881054264402046.md) -- Six versions of a favorite-buying rule on Kalshi commodity markets, rejected
- [raw/SDLeoG-2133607448036438396.md](../raw/SDLeoG-2133607448036438396.md) -- In-game buying on Kalshi against sportsbook prices
- [raw/DGLL7777-2133702099217391904.md](../raw/DGLL7777-2133702099217391904.md) -- A night when 1 of 19 live resting orders filled because the bot cancelled the rest, and a reply on assumed fills
- [raw/fahadacheemaa-2133481131869646989.md](../raw/fahadacheemaa-2133481131869646989.md) -- Twelve ideas written down before testing, and the one that passed and then lost

## Related

- [Maker Edge Map from the Public Tape](maker-edge-map-from-the-public-tape.md) -- An evaluator that avoids selection by scoring every trade
- [Autoresearch & AI Agent Optimization for Trading](autoresearch-and-ai-agents.md) -- Searching thousands of variants makes error 4 worse
- [Short-Cycle Crypto Markets](short-cycle-crypto-markets.md) -- Where most of the @WildTraderB tests were run
- [Simulation & Probability Modeling for Prediction Markets](simulation-and-probability-modeling.md) -- Conditioning on a later outcome is another form of look-ahead
- [Tennis In-Play Two-Sided Trading (thestingsnake Case Study)](tennis-in-play-two-sided-trading.md) -- Pair cost is known only afterwards, so filtering on it is error 1
- [Choosing a Niche by Learning Rate and Reachable Size](niche-selection-by-learning-rate.md) -- How many independent bets an edge needs
- [Cross-Venue Gaps and Settlement Rules](cross-venue-gaps-and-settlement-rules.md) -- The one idea of @youngidiotfomo's that survived
- [Polymarket Making & Trading Strategies](polymarket-trading-strategies.md) -- The strategies these tests bear on
- [Quoting Mechanics for a Polymarket Maker](quoting-mechanics-for-makers.md) -- A paper test for a quoting rule
- [In-Play Is Where Sports Flow and Maker Fills Are](in-play-sports-flow-and-maker-fills.md) -- The NFL test beside measurements on football and tennis
- [Order Caps Choose the Price Band](order-caps-choose-the-price-band.md) -- A claim by price band that needs these checks
- [Weather Trading & Data-Driven Bots](weather-trading-bots.md) -- A forecast that was good and a strategy that still lost
- [Fees, Rebates and Who Keeps the Spread](fees-rebates-and-who-keeps-the-spread.md) -- Taker fees by price on Polymarket and Kalshi
- [Buying Nearly Decided Outcomes](buying-nearly-decided-outcomes.md) -- A 100% win rate over eight days, and why it proves little
- [Crypto Strike Markets: Above, Touch and Range Contracts](crypto-strike-markets.md) -- The Kalshi bot and its 12 tested ideas

## Open Questions

- Does closing line value predict profit on Polymarket itself, where no outside sharp close exists for many markets?
- How much of the 0.85 CLV correlation remains after removing league and odds-band margins?
- What would the rejected strategies return with rebates, at a size that earns them?
- Will @youngidiotfomo publish the live result of the surviving idea, as promised?
