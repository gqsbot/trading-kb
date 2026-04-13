---
title: "Polymarket Making & Trading Strategies"
type: wiki
tags: [polymarket, market-making, prediction-markets, trading-strategies, pnl-analysis, quantitative-trading]
sources: [raw/runes_leo-2043319977244008509.md, raw/runes_leo-2040805394021589090.md, raw/gemchange_ltd-1981372754315161615.md]
last_compiled: 2026-04-12
---

# Polymarket Making & Trading Strategies

Polymarket is the dominant onchain prediction market platform, with 38,637 total markets via API (7,880 visible through site navigation) spanning 11 major categories and 164 subcategories as of March 2026. This article covers practical market-making approaches, the two viable maker strategies, category-level PnL analysis, and the tooling ecosystem for traders.

## Two Viable Market-Making Paths

Leo (@runes_leo) tested 10 versions of Polymarket market-making bots before concluding that only two approaches are viable. Both face the same core bottleneck: **fill rate**.

### Path 1: High-Frequency Bilateral Market Making

- Place orders on both sides of the book, earning spread plus rebate
- Revenue comes from spread capture and volume-based rebates, not directional bets
- Positions do not need to be balanced; directional PnL roughly breaks even, with income from spread + rebate
- This mirrors CEX high-frequency market-making models
- **Barrier to entry**: requires a Rust engine, low-latency server infrastructure, and custom matching logic. Not accessible to individual traders.

### Path 2: Directional Maker

- Form a directional view first, then place limit orders (maker) instead of crossing the spread (taker), saving taker fees
- Essentially a taker strategy wearing a maker shell
- **Requires 60%+ win rate** to be sustainable

### The Fill Rate Problem

Leo tried both paths and hit the same wall: fill rate. Order execution speed and infrastructure could not keep up, orders were not filled, capital turnover stalled, and rebates could not cover costs. After Polymarket's fee curve revision (circa March 2026), the taker model became even harder -- pure taker strategies are increasingly unviable.

## Polymarket Market Categories and PnL Landscape

Leo's analysis (data as of 2026-03-20 to 2026-03-29) mapped the entire Polymarket platform by category and profitability using on-chain transaction data.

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

Key finding: Crypto's top earner ($5.73M) was nearly 3x the top Sports earner (~$2M). Politics, despite massive participation during election seasons, had a surprisingly low top-10 threshold of just $16K -- 1/14th of Crypto's. Science was the most extreme: only 53 profitable addresses total, top earner under $800.

### Leo's Personal Coverage

Leo had been trading in Crypto price prediction, weather temperature, and Musk-related markets, covering only 14% of the platform's visible markets. The remaining 86% included box office, music charts, GDP prediction, esports, and economic indicators.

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
| Box Office | Box Office Mojo | Daily | Cleanest data, most transparent settlement. Ranked #1 priority. |
| Music Charts | Spotify API | Real-time | Data public, but orderbook liquidity lower than Crypto/Politics |
| GDP/Economic Indicators | Atlanta Fed GDPNow | Weekly | Ready-made benchmark source |
| Esports | PandaScore | Real-time | Good data quality, people already trading this |
| Weather | Open-Meteo (ICON/ECMWF/GFS) | Hourly | Leo was actively working on this |
| Economic Indicators | CPI/Unemployment/Retail Sales | Varies | Broader economic markets |
| Entertainment | Oscars/Grammys | Event-based | Lower priority |

Leo's prioritization logic: data accessibility x liquidity x personal capability match.

## Polymarket Tooling Ecosystem

Gemchanger (@gemchange_ltd) compiled a practitioner-tested guide to Polymarket tools, categorized by function. Tools marked with * are ones the author personally uses.

### Core Accounts

- **@Polymarket** -- The platform itself
- **@PolymarketTrade*** -- Track profitable traders for copy-trading signals
- **@PolymarketIntel*** -- News feed; missing events costs money
- **@PolymarketBuild** -- New tool releases

### AI Assistance

- **@Munar_AI, @trypolyagent, @polytaleai** -- AI assistants for research, market analysis, noise filtering
- **@polybroapp** -- Quantum signals; "when it says fade, consider fading"
- **@tradefoxai** -- Best liquidity aggregation across platforms
- **@Ravenai_** -- Meta-analysis for multi-step-ahead thinking
- **@rainmakerdotfun** -- Sports betting specific

### Data and Analytics

- **@PolymarketEco*** -- Directory of all tools
- **@layerhub*** and **@PolyAlertHub*** -- Whale and smart money tracking
- **@pizzintwatch*** -- Pentagon pizza orders as military action predictor
- **@Polysights*** -- AI-based anti-revenge-trading tool
- **@hash_dive*** -- "Smart Scores" providing statistical edge
- **@NevuaMarkets*** -- Instant alerts
- **@polyfactual*** and **@Polynoob_*** -- Weekly streams and beginner guides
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

## Sources

- [raw/runes_leo-2043319977244008509.md](../raw/runes_leo-2043319977244008509.md) -- Two viable market-making paths, fill rate bottleneck, fee curve impact, HF vs directional maker analysis
- [raw/runes_leo-2040805394021589090.md](../raw/runes_leo-2040805394021589090.md) -- Platform-wide category map (11 categories, 164 subcategories, 7,880/38,637 markets), PnL analysis by category, three-round category selection framework, quantitative viability criteria, research priorities
- [raw/gemchange_ltd-1981372754315161615.md](../raw/gemchange_ltd-1981372754315161615.md) -- Comprehensive Polymarket tooling ecosystem guide with practitioner ratings across AI, data, trading, and community categories

## Related

- [Autoresearch & AI Agent Optimization for Trading](autoresearch-and-ai-agents.md) -- The Paradigm hackathon used a simulated prediction market-making challenge; autoresearch methods could potentially be applied to optimize the real Polymarket strategies described here

## Open Questions

- Can the HF bilateral market-making path become accessible to smaller teams as Rust tooling and cloud latency improve, or does it remain structurally gatekept?
- What is the actual rebate schedule post-fee-curve revision, and at what daily volume does rebate income become meaningful?
- How sustainable are the Crypto category's outsized returns ($5.73M top earner) as more quantitative participants enter?
- Box Office and Spotify markets have clean data but low liquidity -- is there a chicken-and-egg problem where quant strategies need liquidity that only arrives with more quant strategies?
- How does Leo's weather maker strategy (transitioning from taker to maker) perform after the fee curve change?
- Which of the 30,757 "invisible" markets (API total minus navigation visible) contain untapped opportunities, and why are they not surfaced in navigation?
