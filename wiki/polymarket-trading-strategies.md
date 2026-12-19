---
title: "Polymarket Making & Trading Strategies"
type: wiki
tags: [polymarket, market-making, prediction-markets, trading-strategies, pnl-analysis, quantitative-trading]
sources: [raw/runes_leo-2043319977244008509.md, raw/runes_leo-2040805394021589090.md, raw/gemchange_ltd-1981372754315161615.md, raw/qwerty_ytrevvq-2002825218453356843.md, raw/runes_leo-2026824251165258235.md, raw/Mikocrypto11-2127276086677700915.md, raw/WildTraderB-2128757612770710011.md, raw/WildTraderB-2130564493252215112.md, raw/gaserdgg-2130949959415480371.md, raw/gaserdgg-2131346400856178778.md, raw/youngidiotfomo-2130033899128475686.md, raw/pingyujc-2131176003246731623.md, raw/0xSurferX-2129593585817243716.md, raw/Mikocrypto11-2129091265736458549.md, raw/jasperbellx-2125289953483698663.md, raw/herman_m8-2131858427744027080.md, raw/SDLeoG-2133607448036438396.md, raw/fahadacheemaa-2133481131869646989.md, raw/herman_m8-2132541132852576530.md, raw/herman_m8-2132225127739765163.md, raw/herman_m8-2132942830003712487.md, raw/herman_m8-2133302499855479061.md]
source_count: 22
last_compiled: 2026-12-19
---

# Polymarket Making & Trading Strategies

Polymarket is an onchain prediction market platform. As of 29 March 2026, Leo (@runes_leo) counted 7,880 markets visible through site navigation, in 11 major categories and 164 subcategories. The API listed 38,637 in total, including unclassified and dormant ones. This article covers practical market-making approaches, the two maker strategies Leo thinks can survive, category-level PnL analysis, and the tooling ecosystem for traders. [Source: runes_leo-2040805394021589090.md; runes_leo-2043319977244008509.md]

## Two Market-Making Paths

Leo (@runes_leo) tried 10 versions of Polymarket market-making bots, and all of them failed. Leo's view is that roughly two approaches can survive. Leo tried both and made neither work, because both got stuck on **fill rate**, the share of orders that actually trade. [Source: runes_leo-2043319977244008509.md; image 2043319977244008509_0.jpg]

### Path 1: High-Frequency Bilateral Market Making

- Place orders on both sides of the book, earning spread plus rebate
- Revenue comes from spread capture and volume-based rebates, not directional bets
- Reportedly, these accounts do not try to balance positions; directional PnL roughly breaks even, and income comes from spread + rebate. This is second-hand: Leo relays it from a chat-group member who cited conversations with market makers on Reddit [Source: runes_leo-2043319977244008509.md]
- This mirrors CEX high-frequency market-making models
- **Barrier to entry**: in Leo's view it takes a Rust engine, low-latency servers, and custom matching logic, so it is not something an individual trader can casually set up [Source: runes_leo-2043319977244008509.md]

### Path 2: Directional Maker

- Form a directional view first, then place limit orders (maker) instead of crossing the spread (taker), saving taker fees
- Essentially a taker strategy wearing a maker shell
- **Requires 60%+ win rate** to be sustainable

### The Fill Rate Problem

Leo tried both paths and hit the same wall: fill rate. Order execution speed and infrastructure could not keep up, orders were not filled, capital turnover stalled, and rebates could not cover costs. After Polymarket's fee curve revision (circa March 2026), the taker model became even harder. The post says pure taker trading is getting harder and harder; the picture attached to it goes further and says takers have no way to survive. [Source: runes_leo-2043319977244008509.md; image 2043319977244008509_0.jpg]

## Polymarket Market Categories and PnL Landscape

Leo mapped Polymarket's navigation-visible markets by category, using the site navigation and the Gamma API, Polymarket's market-data interface (data as of 2026-03-29). Separately, Leo ranked profitable addresses by category using on-chain transaction data (as of 2026-03-20). [Source: runes_leo-2040805394021589090.md]

### Platform Scale

- **7,880** markets visible via site navigation (11 major categories, 164 subcategories)
- **38,637** total markets via API (includes unclassified and dormant markets)
- **34,564** markets used for address-level PnL classification

### Category PnL Rankings (Top 10 Addresses per Category)

| Category | Top 1 PnL | Top 10 Threshold | Profitable Addresses | Notes |
|----------|-----------|-------------------|---------------------|-------|
| Crypto | $5.73M | High | 22,000 | Ceiling far ahead of all others; most competitive |
| Sports | ~$2M | $145K | -- | Only 5% of visible markets but strong head profits |
| Politics | Low | $16K | 5,528 | High participation, low head profits (1/14 of Crypto threshold) |
| Science | <$800 | -- | 53 | Almost no competition, but almost no liquidity |

Key finding: Crypto's top earner ($5.73M) was nearly 3x the top Sports earner (~$2M). Politics, despite massive participation during election seasons, had a surprisingly low top-10 threshold of just $16K -- 1/14th of Crypto's. Science was the most extreme: only 53 profitable addresses total, top earner under $800. [Source: runes_leo-2040805394021589090.md]

In replies, a reader asked whether Crypto leads because its data is the most transparent. Leo answered that transparency is only part of it; what matters more is high frequency, fast capital turnover and settlement, and market makers active in the market, conditions that Crypto and Sports both meet. In the same thread Leo told another reader that posting a limit order (挂限价单) makes you a maker, and a third reader added the caveat that matters: a limit order is a maker order only if it rests on the book and fills passively, and one that crosses the spread on arrival is a taker. [Source: runes_leo-2040805394021589090.md]

### Leo's Personal Coverage

Leo had been trading in Crypto price prediction, weather temperature, and Musk-related markets, which Leo says cover only 14% of the whole platform's markets. The remaining 86% included box office, music charts, GDP prediction, esports, and economic indicators. [Source: runes_leo-2040805394021589090.md]

## Category Selection Framework for Quantitative Strategies

Leo developed a three-round iterative framework for selecting which Polymarket categories to trade algorithmically.

### Three Rounds of Iteration

1. **Official categories** (Sports / Politics / Crypto / Culture / Economics) -- Too coarse. Same-category markets have wildly different data sources, settlement frequency, and pricing logic (e.g., NHL season championship vs. CS2 single-round kills).
2. **Data source grouping** (Binance feeds / Weather API / ESPN / News events / On-chain data) -- Better, since same-source markets can reuse strategy infrastructure. But blind spots remain for unknown APIs.
3. **Data source accessibility tiers** (Open API / Semi-structured requiring scraping / Black box requiring insider info) -- Most actionable. Answers: "Which categories can I start on right now?"

### Three Conditions for Quantitative Viability

Any Polymarket category is amenable to quantitative strategies if it meets:

1. **Structured data source** -- API or database, not news headlines
2. **Data frequency >= daily** -- supports daily market settlement verification
3. **Historical data >= 6 months** -- sufficient for backtesting

### Promising Categories Identified

| Category | Data Source | Frequency | Notes |
|----------|-----------|-----------|-------|
| Box Office | Box Office Mojo | Daily | Cleanest data, most transparent settlement. Ranked #1 priority, but orderbook liquidity clearly lower than Crypto/Politics |
| Music Charts | Spotify API | Real-time | Data public, but orderbook liquidity lower than Crypto/Politics |
| GDP/Economic Indicators | Atlanta Fed GDPNow | Weekly | Ready-made benchmark source |
| Esports | PandaScore | Real-time | Good data quality, people already trading this |
| Weather | Open-Meteo (ICON/ECMWF/GFS) | Hourly | Leo was actively working on this |
| Economic Indicators | CPI/Unemployment/Retail Sales | Not stated | Broader economic markets |
| Entertainment | Oscars/Grammys | Not stated | Lower priority |

Leo's prioritization logic: data accessibility x liquidity x personal capability match. [Source: runes_leo-2040805394021589090.md]

## Polymarket Tooling Ecosystem

Gemchanger (@gemchange_ltd) compiled a practitioner-tested guide to Polymarket tools, categorized by function. Tools marked with * are ones the author personally uses. The lists below all come from this October 2025 post, and the descriptions are the author's. [Source: gemchange_ltd-1981372754315161615.md; image 1981372754315161615_0.jpg]

### Core Accounts

- **@Polymarket*** -- The platform itself
- **@PolymarketTrade*** -- Track profitable traders for copy-trading signals
- **@PolymarketIntel*** -- News feed; missing events costs money
- **@PolymarketBuild*** -- New tool releases

### AI Assistance

- **@Munar_AI***, **@trypolyagent**, **@polytaleai** -- AI assistants for research, market analysis, noise filtering; the author suggests picking one
- **@polybroapp** -- Quantum signals; "when it says fade, consider fading"
- **@tradefoxai** -- Best liquidity aggregation across platforms
- **@Ravenai_** -- Meta-analysis for multi-step-ahead thinking
- **@rainmakerdotfun** -- Sports betting specific

### Data and Analytics

- **@PolymarketEco*** -- Directory of all tools
- **@layerhub*** and **@PolyAlertHub*** -- Whale and smart money tracking
- **@pizzintwatch*** -- Pentagon pizza orders as a predictor of military action; the author says it "works sometimes"
- **@Polysights*** -- AI-based anti-revenge-trading tool
- **@hash_dive*** -- "Smart Scores" providing statistical edge
- **@NevuaMarkets*** -- Instant alerts
- **@polyfactual*** and **@Polynoob_** -- Weekly streams and a complete guide for beginners
- **@poly_data** and **@markiumpro** -- Raw data for custom analysis
- **@polyscope_** -- Free monitoring dashboard

### Trading Terminals and Bots

- **@OstiumLabs** -- Long/short TradFi assets onchain with leverage
- **@fliprbot** -- Leverage for prediction markets (liquidation risk)
- **@tryokbet, @PolyxBot, @bankrbot** -- Telegram/Twitter bots for trading away from desk
- **@polymtrade, @polyswipe_app, @BetlyTrade** -- Mobile terminals
- **@polyburg*** -- Contrarian signal catching
- **@sportstensor** -- Collective intelligence for sports markets
- **@StandDOTtrade, @auramoney** -- Advanced all-in-one terminals

### Communities

- **@zscdao*** -- Network of real traders
- **@predictionarc*** -- Largest community, supported by Polymarket, good for beginners

## Favorite-Longshot Bias Exploitation (RN1 Case Study)

Leo (@runes_leo) reverse-engineered the strategy of RN1, a Polymarket Top 12 account that earned $5.1M PnL over 6 months with $56.6M in trading volume across 17,809 markets. Leo's key finding: RN1's edge was not prediction accuracy but exploiting Polymarket's **systematic pricing errors**. [Source: runes_leo-2026824251165258235.md]

### RN1's Strategy

RN1 is a market maker, not a bettor. 91.4% of trades were maker (limit orders), with 530K maker buys ($56.58M) vs only 64 maker sells ($70K). The strategy: place buy orders on both YES and NO sides, earn the spread, then hold 88.5% of positions to settlement. Median trade size: $17. Category split: football (72%), other sports (18%), tennis (7%), esports (3%); Leo describes the account as focused on European football. Trading peaks at UTC 17:00-23:00 (European match windows). [Source: runes_leo-2026824251165258235.md]

### The Favorite-Longshot Bias

Leo concludes that Polymarket systematically underprices favorites and overprices longshots. The evidence is one profitable account's own entries: 3,188 settled markets that RN1 traded, a subset of its 17,809. It is not a platform-wide sample. [Source: runes_leo-2026824251165258235.md]

A later measurement by this project found 98% of RN1's fills in-play over 31 days to 4 December 2026, about 7% of the account's lifetime volume. Leo's table comes from an earlier six-month window, published in February 2026, which was not re-measured. If RN1 traded the same way then, the prices below describe the leader and the trailer of a live match, not the pre-match favorite and longshot. See [In-Play Is Where Sports Flow and Maker Fills Are](in-play-sports-flow-and-maker-fills.md). [Source: generated exploration 2026-12-04]

| Entry Price | Implied Win Rate | Actual Win Rate | Edge |
|---|---|---|---|
| $0.60-0.70 | ~65% | 79.8% | +14.8% |
| $0.70-0.80 | ~75% | 89.1% | +14.1% |
| $0.10-0.30 | ~20% | Below implied | Negative |

**By league (all positive ROI):**
- English Premier League: 13.8% ROI
- Serie A: 10.7%
- Ligue 1: 10.1%
- La Liga: 9.4%

Overall: $3.98M invested, +$290K PnL, 7.3% ROI, 60.9% win rate across the analyzed subset.

### Why the Bias Persists

Leo gives two structural reasons:
1. **Polymarket's pricing mechanism**: Traditional betting uses 3-way pricing (win/draw/lose, probabilities sum to ~100% + vig). Polymarket opens separate YES/NO markets for each outcome, each with its own vig. Hot favorites get squeezed by triple vig layers.
2. **Retail "lottery ticket" behavior**: Spending $5 at 10x odds feels more exciting than $70 at 1.4x. Retail chases longshots → longshots overpriced → favorites underpriced.

In February 2026 Leo argued that these causes are structural, not temporary, and that the bias would probably persist as long as Polymarket prices sports with independent 2-way markets. Leo sounded less sure days later, in the replies described below. [Source: runes_leo-2026824251165258235.md]

### Leo's Extracted Strategy

From RN1's 17,809 markets, Leo filtered to the optimal subset:
- Only European football (EPL, Serie A, Ligue 1, La Liga)
- Only favorites: Polymarket price $0.50-0.85
- Use Pinnacle (which Leo calls one of the most accurate bookmakers) as reference — only enter when the Polymarket price is significantly below Pinnacle's
- First scan: 32 qualifying signals on day one

**Replies under the RN1 article.** Asked whether RN1 might be a market maker, Leo agreed. Another reader asked why RN1 still quotes the longshot side if that side has negative edge; Leo said it trades both sides to earn the spread and to control one-sided inventory risk. On Pinnacle, Leo said the study worked backwards from on-chain data, that Pinnacle's data quality was still under study, and that RN1's profits show its data source must be good. The article does not show which data source RN1 uses, so the Pinnacle anchor above is Leo's filter. A few days after publication, one reader said the price gap seemed gone when they ran the strategy with openclaw; Leo replied that it is probably dynamic and may be filled quickly, and that Leo had not been following it lately. [Source: runes_leo-2026824251165258235.md]

## Two-Sided In-Play Tennis (thestingsnake Case Study)

A tennis-only wallet reportedly netted +$444,580 (May to 28 Nov 2026) by buying both players at different moments of live matches, paying $312,513 in taker fees and receiving $134,084 in rebates. Only 3,256 of its 8,420 two-sided matches ended with a pair cost below $1 (+$1,001,367 before fees); the other 5,164 lost $495,225. [Source: Mikocrypto11-2127276086677700915.md; image 2127276086677700915_1.png] Full breakdown: [Tennis In-Play Two-Sided Trading](tennis-in-play-two-sided-trading.md).

**Compared with RN1.** Both wallets buy both sides, and both lose on cheap entries while profiting on favorites. The mechanisms differ: RN1 is 91.4% maker and holds 88.5% of positions to settlement [Source: runes_leo-2026824251165258235.md], while the tennis wallet pays substantial taker fees and is reported to sell many legs early. [Source: Mikocrypto11-2127276086677700915.md; image 2127276086677700915_1.png]

**A tension with the fill-rate section above, unresolved:**

> Leo (raw/runes_leo-2043319977244008509.md) says that after the ~March 2026 fee-curve revision, pure taker trading is getting harder and harder.
> The tennis analysis (raw/Mikocrypto11-2127276086677700915.md and its image) reports a wallet that paid $312,513 in taker fees after that revision and stayed profitable; its figures imply +$310,496 even without rebates.

**Compiler analysis.** The two can both hold, because this is one wallet selected for its success. It is almost a pure taker, as shown below, so maker income does not explain its result. Its profit depends on the measure. On 4 December 2026 the leaderboard showed $314,917 and the wallet's profile $632,405. The profile figure minus the post's $312,513 of fees is $319,892, close to the leaderboard. Adding the $134,702 of taker rebates on the profile to the leaderboard figure gives $449,619, close to the post's +$444,580. The two would therefore agree if the leaderboard leaves rebates out, which was not checked. [Source: Mikocrypto11-2127276086677700915.md; generated exploration 2026-12-04; outputs/explore-2026-12-04-data/wallets-FINAL-summary.json]

The post calls the $134K "liquidity rebates", and its sheet says only "rebates". Replies under the post disagree: one claims they were taker rebates, with about $1 of maker rebates, which would make the wallet close to a pure taker; another calls them maker rebates. The author also agreed with a reader that the bot's edge comes from speed. [Source: Mikocrypto11-2127276086677700915.md] This project's check of 4 December 2026 supports the first reply. The wallet's profile showed $134,702 of taker rebates and $1.00 of maker rebates over its lifetime, and 99.2% of its fills were taker fills. [Source: generated exploration 2026-12-04; outputs/explore-2026-12-04-data/wallets-FINAL-summary.json] Details: "Replies Under the Post" in [Tennis In-Play Two-Sided Trading](tennis-in-play-two-sided-trading.md).

## Copy-Trading as a Third Path

Qwerty (@qwerty_ytrevvq) argues that copying bots on Polymarket is a "fast way to lose money" and advocates instead for copying real human traders with smart automation. The approach selects traders with proven track records (the example trader had $217K net profit across 3,332 predictions, mostly political events, with reputation since 2024). [Source: qwerty_ytrevvq-2002825218453356843.md]

**Key principle:** Don't copy blindly. Add entry/exit logic on top of the signal:

- Trader buys at price X. Bot checks: if price already up Y% → skip (too late). If price is down → buy (better entry). If price is flat → follow.
- Always set your own take-profit. Don't ride trades to the end with the trader.
- "We care about the ENTRY. After that, set your own TP."

Qwerty presents this as an alternative to copying bots: signals from a human trader, automated execution, and one's own exits. At the time of the post, December 2025, Qwerty was only starting to test the software with small size and gave no results, so whether it is viable is unknown. [Source: qwerty_ytrevvq-2002825218453356843.md]

## What Late-2026 Tests Say About These Strategies

| Strategy | Result | Source |
|---|---|---|
| Copy a top wallet's trades | −$4,936 in a 62-day simulation, even with zero delay | WildTraderB-2128757612770710011.md |
| Buy at 99¢ when the result looks certain | 1.67% flipped against a 1% limit; −$123.47 in a replay of 62,970 trades | WildTraderB-2128757612770710011.md |
| The same idea in sports, one wallet's own record | 0.28% of positions at 99¢ and up lost; +$437,557 after fees over ten months, all prices together | herman_m8-2131858427744027080.md; image 2131858427744027080_1.png |
| Follow Binance momentum in 5-minute markets | +1.80% in eight days of paper trading, with an interval that includes zero; within one second of the signal the price moved 1.48¢, more than the 1.02¢ paper edge; a stricter retest lost 3.86% | WildTraderB-2130564493252215112.md; image 2130564493252215112_2.jpg; image 2130564493252215112_3.jpg |
| Rebalance NFL positions during the game | none of 21 rules beat holding after costs, in a backtest of 476 games | gaserdgg-2130949959415480371.md |
| Buy during the game when sportsbooks rate the outcome higher | lost 13.7% per dollar on 73 bets with gaps of 6¢ or more, in a backtest on another exchange (Kalshi); see [In-Play Is Where Sports Flow and Maker Fills Are](in-play-sports-flow-and-maker-fills.md) | SDLeoG-2133607448036438396.md |
| Sell 3–10¢ long shots | won more than 9 in 10, still lost | youngidiotfomo-2130033899128475686.md |
| Buy football outcomes during the match and sell most of them before the end | +$431,533 after fees in under five months, one wallet's own record; see [In-Play Is Where Sports Flow and Maker Fills Are](in-play-sports-flow-and-maker-fills.md) | herman_m8-2132541132852576530.md; image 2132541132852576530_2.jpg |
| Buy the likelier side of crypto price levels on Polymarket | +$537,968 after fees in 40 months for one whole wallet, its own record, all prices and market types together; entries at 60¢ and above made about +$449,000 of it. 2026 to 12 December: −$25,839; see [Crypto Strike Markets](crypto-strike-markets.md) | herman_m8-2132225127739765163.md; image 2132225127739765163_2.png |
| The same idea as a bot on Kalshi | −$33.24 on 703 paper trades and −$86.44 on 41 real ones; see [Crypto Strike Markets](crypto-strike-markets.md) | fahadacheemaa-2133481131869646989.md |
| Trade on how often someone will post or say a word | +$145,969 and +$127,103 after fees for two whole wallets, their own records, other markets included; before fees, the first made +$124,702 on post counts and the second +$96,477 on words; see [Counting Markets: Posts and Spoken Words](counting-markets-posts-and-words.md) | herman_m8-2132942830003712487.md; image 2132942830003712487_0.png; herman_m8-2133302499855479061.md; image 2133302499855479061_2.png |
| Rest orders before the game, with a model | +28.4% (95% interval about ±15 points) on 178 of the author's own real-money positions over about two months, on another exchange (Novig) | pingyujc-2131176003246731623.md |

The copy-trading result bears on the third path above. @WildTraderB copied trades mechanically, while @qwerty_ytrevvq argues for copying human traders with one's own entry and exit rules. The test does not settle that version. [Source: WildTraderB-2128757612770710011.md; qwerty_ytrevvq-2002825218453356843.md]

**Compiler analysis.** The two 99¢ rows do not measure the same thing. One is a replay on public data. The other is the reported real-money record of somebody else's wallet, and a wallet that makes a good story has usually won. They are compared in [Buying Nearly Decided Outcomes](buying-nearly-decided-outcomes.md). The same caution applies to every row that rests on one wallet's own record.

**Combos (parlays).** Market makers quote tickets of two or three outcomes on request. @gaserdgg collected 3,511 indicative $1 quotes over about three days in December 2026 and accepted none of them. The median price was 5.0% above fair value after the fee, and 1.1% before it. Two-leg tickets cost 4.2% over fair and three-leg tickets 6.5%. On paper, buying each of the 2,166 quoted tickets whose games had had time to finish would have returned −0.5% after fees, with a 95% interval from −11.3% to +10.5%. The author calls that interval too narrow, because many tickets share the same legs. Tickets built from one game were not tested. [Source: gaserdgg-2131346400856178778.md]

**Rebates after the fee change.** The open question below about the rebate schedule is answered in [Fees, Rebates and Who Keeps the Spread](fees-rebates-and-who-keeps-the-spread.md): no maker rebate under $200,000 of weighted volume in 30 days, then 3% to 15%. [Source: 0xSurferX-2129593585817243716.md]

## More Open-Source Projects

Listed by @Mikocrypto11, who warns that many free bots became outdated as Polymarket's API was updated, and that some no longer run properly. The author also advises against putting your wallet key into someone else's code before reviewing it, and against skipping paper trading. None was reviewed here. [Source: Mikocrypto11-2129091265736458549.md; image 2129091265736458549_0.jpg]

| Project | Described as |
|---|---|
| `caiovicentino/polymarket-mcp-server` | 45 tools that let an AI agent read markets and place orders |
| `chainstacklabs/polymarket-alpha-bot` | finds opportunities and manages positions |
| `JLowo/gengar_polymarket_bot` | a bot for ETH 5-minute markets, with Kelly sizing and loss limits |
| `jaybit-exe/polymarket-bot-research` | paper tests of short-cycle bots, including the failures |
| `Jon-Becker/prediction-market-analysis` | a large public data set for Polymarket and Kalshi |

The maker bot `warproxxx/poly-maker` is covered in [Quoting Mechanics for a Polymarket Maker](quoting-mechanics-for-makers.md). [Source: jasperbellx-2125289953483698663.md]

## Sources

- [raw/runes_leo-2043319977244008509.md](../raw/runes_leo-2043319977244008509.md) -- Ten failed market-making versions, the two paths Leo thinks can survive, fill rate bottleneck, fee curve impact. The post carries a referral link
- [raw/runes_leo-2040805394021589090.md](../raw/runes_leo-2040805394021589090.md) -- Category map of the 7,880 navigation-visible markets (11 categories, 164 subcategories), API total of 38,637, PnL analysis by category, three-round category selection framework, quantitative viability criteria, research priorities. Replies: why Crypto leads, and a reader's correction of when a limit order counts as maker
- [raw/gemchange_ltd-1981372754315161615.md](../raw/gemchange_ltd-1981372754315161615.md) -- Comprehensive Polymarket tooling ecosystem guide with practitioner ratings across AI, data, trading, and community categories
- [raw/qwerty_ytrevvq-2002825218453356843.md](../raw/qwerty_ytrevvq-2002825218453356843.md) -- Copy-trading approach: follow real human traders with automated entry/exit logic, not blind bot copying
- [raw/runes_leo-2026824251165258235.md](../raw/runes_leo-2026824251165258235.md) -- RN1 case study: $5.1M PnL from favorite-longshot bias exploitation, 91.4% maker, European football focus, structural pricing reasons the bias persists. Replies: Leo on two-sided quoting, the unverified Pinnacle link, and a reader's report that the gap had closed
- [raw/Mikocrypto11-2127276086677700915.md](../raw/Mikocrypto11-2127276086677700915.md) -- Tennis wallet case study: two-sided in-play buying, taker fees against rebates, PnL by pair cost and by entry price (tables in the attached image). Replies dispute the rebate type
- [raw/WildTraderB-2128757612770710011.md](../raw/WildTraderB-2128757612770710011.md) -- Copy-trading and 99¢ tests
- [raw/WildTraderB-2130564493252215112.md](../raw/WildTraderB-2130564493252215112.md) -- Momentum strategy: final figures
- [raw/gaserdgg-2130949959415480371.md](../raw/gaserdgg-2130949959415480371.md) -- In-game rebalancing on NFL markets
- [raw/gaserdgg-2131346400856178778.md](../raw/gaserdgg-2131346400856178778.md) -- Price of Combos over fair value
- [raw/youngidiotfomo-2130033899128475686.md](../raw/youngidiotfomo-2130033899128475686.md) -- Selling long shots
- [raw/pingyujc-2131176003246731623.md](../raw/pingyujc-2131176003246731623.md) -- Resting against taking with one model
- [raw/0xSurferX-2129593585817243716.md](../raw/0xSurferX-2129593585817243716.md) -- Rebate tiers of 20 November 2026
- [raw/Mikocrypto11-2129091265736458549.md](../raw/Mikocrypto11-2129091265736458549.md) -- Five open-source projects
- [raw/jasperbellx-2125289953483698663.md](../raw/jasperbellx-2125289953483698663.md) -- The poly-maker repository
- [raw/herman_m8-2131858427744027080.md](../raw/herman_m8-2131858427744027080.md) -- Record of a sports wallet that buys mostly at 95¢ and above. The post's wallet link carries a referral code
- [raw/SDLeoG-2133607448036438396.md](../raw/SDLeoG-2133607448036438396.md) -- In-game buying on Kalshi against sportsbook prices
- [raw/herman_m8-2132541132852576530.md](../raw/herman_m8-2132541132852576530.md) -- Total of an in-play football wallet. The post's wallet link carries a referral code
- [raw/herman_m8-2132225127739765163.md](../raw/herman_m8-2132225127739765163.md) -- Total of a crypto strike wallet. The post's wallet link carries a referral code
- [raw/herman_m8-2132942830003712487.md](../raw/herman_m8-2132942830003712487.md) -- Total of a post-count wallet. The post's wallet link carries a referral code
- [raw/herman_m8-2133302499855479061.md](../raw/herman_m8-2133302499855479061.md) -- Total of a word-market wallet. The post's wallet link carries a referral code
- [raw/fahadacheemaa-2133481131869646989.md](../raw/fahadacheemaa-2133481131869646989.md) -- Paper and live totals of a Kalshi strike bot
- [outputs/explore-2026-12-04-data/wallets-FINAL-summary.json](../outputs/explore-2026-12-04-data/wallets-FINAL-summary.json) -- The tennis wallet's profile and leaderboard figures and its taker share, read on 4 December 2026

## Related

- [Autoresearch & AI Agent Optimization for Trading](autoresearch-and-ai-agents.md) -- The Paradigm hackathon used a simulated prediction market-making challenge; autoresearch methods could potentially be applied to optimize the real Polymarket strategies described here
- [Tennis In-Play Two-Sided Trading](tennis-in-play-two-sided-trading.md) -- In-play two-leg tennis trading: an almost pure taker counterpart to RN1, with a favorite-longshot-like entry-price pattern
- [Arbitrage Detection & Mathematical Foundations](arbitrage-detection-mathematical-foundations.md) -- Simultaneous buy-both arbitrage, the locked version of the two-sided strategies described here
- [Latency Arbitrage Bots on Polymarket](latency-arbitrage-bots.md) -- Four bot types that extend this strategy taxonomy
- [Competitive Landscape & Market Evolution](competitive-landscape-market-evolution.md) -- How institutional entry erodes the maker strategies described here
- [In-Play Is Where Sports Flow and Maker Fills Are](in-play-sports-flow-and-maker-fills.md) -- Measured 2026-12-04: 98% of RN1's fills over the previous 31 days were in-play; records a contradiction with the RN1 section here [Source: generated exploration 2026-12-04]
- [Fees, Rebates and Who Keeps the Spread](fees-rebates-and-who-keeps-the-spread.md) -- RN1's month split into trading profit and rebates [Source: generated exploration 2026-12-04]
- [Order Caps Choose the Price Band](order-caps-choose-the-price-band.md) -- Return by entry price across RN1, the tennis wallet, thin markets and Kalshi [Source: generated exploration 2026-12-04]
- [Maker Edge Map from the Public Tape](maker-edge-map-from-the-public-tape.md) -- RN1 and all makers scored at settlement from the public tape [Source: generated exploration 2026-12-04]
- [Choosing a Niche by Learning Rate and Reachable Size](niche-selection-by-learning-rate.md) -- Extends the category selection framework with learning rate and reachable size [Source: generated exploration 2026-12-04]
- [Testing a Strategy Without Fooling Yourself](testing-a-strategy-without-fooling-yourself.md) -- How the strategies in the table above were tested
- [Quoting Mechanics for a Polymarket Maker](quoting-mechanics-for-makers.md) -- Where to center, how wide, and when to pull
- [Short-Cycle Crypto Markets](short-cycle-crypto-markets.md) -- The markets most bots target
- [Weather Trading & Data-Driven Bots](weather-trading-bots.md) -- The category where a forecast was expected to give an edge
- [Simulation & Probability Modeling for Prediction Markets](simulation-and-probability-modeling.md) -- Pricing tickets whose outcomes are related
- [Financial Mathematics Applied to Prediction Markets](financial-mathematics-for-trading.md) -- The theory behind sizing and inventory
- [Buying Nearly Decided Outcomes](buying-nearly-decided-outcomes.md) -- The 99¢ strategy in detail, with the evidence on both sides
- [Crypto Strike Markets: Above, Touch and Range Contracts](crypto-strike-markets.md) -- Two opposite records from buying the likelier side
- [Counting Markets: Posts and Spoken Words](counting-markets-posts-and-words.md) -- Markets on post counts and speeches, and who profits there

## Open Questions

- Can the HF bilateral market-making path become accessible to smaller teams as Rust tooling and cloud latency improve, or does it remain structurally gatekept?
- What is the actual rebate schedule post-fee-curve revision, and at what daily volume does rebate income become meaningful?
- How sustainable are the Crypto category's outsized returns ($5.73M top earner) as more quantitative participants enter?
- Box Office and Spotify markets have clean data but low liquidity -- is there a chicken-and-egg problem where quant strategies need liquidity that only arrives with more quant strategies?
- In April 2026 Leo listed weather market making (moving from taker to maker) as a direction to try, and a week later said all 10 of their market-making versions had failed. Did Leo ever run it on weather, and would it work under the current fees?
- Which of the 30,757 "invisible" markets (API total minus navigation visible) contain untapped opportunities, and why are they not surfaced in navigation?
- Are same-game combos mispriced, given that makers must estimate how the outcomes are related?
