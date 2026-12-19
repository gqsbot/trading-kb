---
title: "Competitive Landscape & Market Evolution"
type: wiki
tags: [market-making, competition, institutional-trading, polymarket, profitability-decay]
sources: [raw/gemchange_ltd-2025313265551651240.md, raw/Mikocrypto11-2127276086677700915.md, raw/WildTraderB-2128757612770710011.md, raw/WildTraderB-2130564493252215112.md, raw/herman_m8-2130380787350466893.md, raw/jasperbellx-2125289953483698663.md, raw/gaserdgg-2130949959415480371.md, raw/herman_m8-2132225127739765163.md]
source_count: 8
last_compiled: 2026-12-19
---

# Competitive Landscape & Market Evolution

The prediction market-making landscape has undergone a rapid transformation from a niche opportunity accessible to solo developers with modest capital to an institutional arena dominated by firms with dedicated desks, equity stakes, and sub-100ms execution infrastructure. This article traces the profitability decay curve, the institutional entrants, and the signals that indicate when a trading edge has been competed away.

## The Early Window: Solo Bot Profitability (2024)

In early 2024, an anonymous developer known as @defiance_cr built a market-making bot on Polymarket with $10,000 starting capital. At peak, the bot generated $700-800 per day, roughly 2,700% annualized. He described himself as one of "3-4 serious liquidity providers" on the entire platform. The competitive landscape was, in his words, "incredibly underdeveloped compared to traditional crypto markets -- mostly individual traders clicking buttons."

This window existed because Polymarket's volume was still scaling. The platform processed $73 million in volume in 2023 and then $9 billion in 2024 -- a 120x increase -- before exceeding $13 billion in 2025. The early movers who could run even a basic algorithmic market maker faced almost no competition.

## The Institutional Invasion (2025-2026)

By February 2026, the landscape had fundamentally changed through several concurrent developments:

- **Jump Trading** reached agreements to take equity stakes in both Polymarket and Kalshi -- not just to trade on the platforms, but to own pieces of them in exchange for providing liquidity. Jump hired approximately 20 people for a dedicated prediction-markets desk.
- **DRW** began recruiting for prediction market roles, offering $200K base salaries.
- **Susquehanna (SIG)** had already been providing institutional liquidity on Kalshi since April 2024.
- An account called **"JaneStreetIndia"** (later renamed "Account88888") appeared on Polymarket and extracted $360,000 in 25 days trading 15-minute crypto markets. The attribution is speculative (anyone can pick a username), but the trading pattern was described as "unmistakably algorithmic."
- An anonymous sports market maker profiled in Polymarket's newsletter was risking up to **$300,000 on a single NFL Sunday**.

## The Concentration of Returns

The distribution of profits on Polymarket is extremely skewed. Bot accounts representing just 3.7% of addresses generate 37.4% of total transaction volume. More strikingly, 0.04% of addresses captured 71% of all realized gains, while 70% of addresses lost money.

**Where the 71% comes from, and a correction.** A chart in a later post credits DeFi Oasis (December 2025): 668 addresses with more than $1M of profit each took 71% of realized profit, out of more than 1.7 million addresses, which is the 0.04% above. [Source: image 2128757612770710011_0.jpg] The text of that post says 1,668 addresses. Its author corrected this to 668 five days later. [Source: WildTraderB-2128757612770710011.md; WildTraderB-2130564493252215112.md] The correction lists 668 next to a newer analysis of 2.5 million wallets (April 2026), but the chart credits that analysis to a different author, Andrey Sergeenkov. The two studies should not be mixed. The newer one finds 84.1% of wallets losing money, with a median result of −$1, against the 70% of addresses quoted above. [Source: image 2128757612770710011_0.jpg; WildTraderB-2130564493252215112.md]

This Pareto-extreme distribution reflects the compounding advantages that accrue to the most sophisticated participants: better probability models, faster execution, and deeper capital all reinforce each other.

## Profitability Decay Metrics

The compression of the competitive edge is quantifiable:

- **Arbitrage window duration**: The average arbitrage window compressed from 12.3 seconds in 2024 to 2.7 seconds in Q1 2026.
- **Speed concentration**: 73% of arbitrage profits are now captured by sub-100ms bots.
- **The @defiance_cr endpoint**: By February 2026, the developer who was earning $700-800/day in 2024 open-sourced his bot with the note: "this bot is NOT profitable in current market conditions due to increased competition."

The competitive frontier has moved from "can you run a bot" to "can you run a bot that processes NLP on live news feeds faster than Jump Trading's 20-person desk."

## Open-Sourcing as Signal

The decision by @defiance_cr to open-source his previously profitable bot is a significant market signal. When a trader open-sources a strategy, it typically indicates one of two things: the edge has been fully competed away, or the trader is moving to a qualitatively different strategy. In this case, the former was explicitly stated.

This pattern -- build, extract, watch competition compress margins, then release -- is a common lifecycle in algorithmic trading. The open-sourcing itself can accelerate the final compression, as it arms a new wave of entrants who collectively absorb the remaining scraps of edge while providing liquidity to institutional players.

## The Remaining Edge

According to the source, the remaining edge belongs to participants who can simultaneously:

1. **Price events more accurately** than the market (superior probability models, faster information processing, proprietary data).
2. **Manage the unique risk structure** of binary outcomes (logit transformation, jump-diffusion calibration, terminal settlement mechanics, no delta-hedging).
3. **Execute at institutional quality** (sub-10ms latency, robust kill switches, capital-efficient CTF splitting, cross-market hedging across thousands of correlated contracts).

The era where $10K and a Python script could compete is over. The firms that understood this first already have their 20-person desks built.

## The Reward Structure as Moat

Polymarket distributes roughly $12 million annually in liquidity rewards. The reward formula uses a quadratic spread function that penalizes orders far from midpoint, and two-sided quoting earns approximately 3x the rewards of single-sided. Institutional market makers optimize against these reward parameters, effectively subsidizing their spread risk with platform incentives -- a feedback loop that further disadvantages smaller participants who cannot maintain continuous two-sided quotes.

## Counter-Evidence: A Niche Wallet Without Visible Decay

A tennis-only wallet's realized PnL before fees ran Jun +$34,695, Jul +$139,634, Aug +$82,177, Sep +$111,645, Oct +$148,274 and Nov (to the 28th) +$111,735, with no visible decline over six months. Rebates of $134,084 made up about 30% of its +$444,580 net, against $312,513 in fees. [Source: Mikocrypto11-2127276086677700915.md; image 2127276086677700915_1.png] This sits beside the decay narrative above rather than refuting it: it is one wallet, selected for its success, in one niche, over six months, and unverified. It is consistent with the point that rebates act as a moat, since the analysis says only "a fast, rebate-earning operation" keeps the edge. That reading needs the rebates to be maker rebates, and replies under the post disagree: one claims they were taker rebates, with about $1 of maker rebates, while another calls them maker rebates. The wallet's profile, shown in a video attached to the post, puts lifetime PnL at +$627,503 on $40.3M of volume, which matches the before-fees figure, not the net. [Source: Mikocrypto11-2127276086677700915.md; image 2127276086677700915_0.jpg] See [Tennis In-Play Two-Sided Trading](tennis-in-play-two-sided-trading.md).

## The Picture in December 2026

**Copying the leaders does not work at small size.** @WildTraderB rebuilt 34 strategies from leading wallets. Of the 28 tested to a verdict, none reliably made $5 a day on $2,000. Copying one wallet with zero delay still lost $4,936 in a 62-day simulation. [Source: WildTraderB-2130564493252215112.md; WildTraderB-2128757612770710011.md]

**Few winners last.** Of 21 top wallets checked over 60 days, 6 were profitable in every week and month, and 4 more in at least 75% of weeks. They were concentrated in BTC 5-minute markets. [Source: WildTraderB-2128757612770710011.md]

**Decay, with numbers.** [Source: WildTraderB-2128757612770710011.md; WildTraderB-2130564493252215112.md]

- The wallet ohanism, up $528,000 in total, went from $107,000 a week to $2,300 and stopped.
- A momentum strategy's return fell from +3.17% in the first half of an 8-day test to +0.40% in the second, and to −1.00% in the last three days.
- The wallet Bonereaper's rebate rate fell from a 60-day average of 50.2% to 32.6% in November.
- The wallet completion, which trades crypto price levels, peaked at $574,193 of total profit on 15 January 2026 and had lost $25,839 in 2026 by 12 December. See [Crypto Strike Markets](crypto-strike-markets.md). [Source: herman_m8-2132225127739765163.md; image 2132225127739765163_2.png]

**Counter-example.** The twin wallets almach and bosona made money in every month from May to early December 2026, about $582,000 each, with 812,000 and 828,000 fills. [Source: herman_m8-2130380787350466893.md; image 2130380787350466893_1.png] That fits the scale argument in this article rather than the decay one.

**The open-sourced bot.** A post about the public `poly-maker` repository says its author made $700–800 a day at the peak from liquidity rewards. [Source: jasperbellx-2125289953483698663.md] That is the income this article reports for @defiance_cr, so it is probably the same bot, and it would mean the early income was mostly platform rewards rather than spread. The repository has since been updated for the current exchange version and the new rebates. [Source: image 2125289953483698663_1.png] See [Quoting Mechanics for a Polymarket Maker](quoting-mechanics-for-makers.md).

**Institutions as index makers.** On 8 December 2026 S&P Dow Jones Indices and Kalshi launched two indices for each of the 30 NBA teams, built from Kalshi prices. They are benchmarks and cannot be traded yet. [Source: gaserdgg-2130949959415480371.md]

## Sources
- [raw/gemchange_ltd-2025313265551651240.md](../raw/gemchange_ltd-2025313265551651240.md) -- Provided the full narrative of profitability decay from @defiance_cr's $10K bot to Jump Trading's equity stakes, all competitive landscape data, arbitrage window compression metrics, and the institutional entrant timeline
- [raw/Mikocrypto11-2127276086677700915.md](../raw/Mikocrypto11-2127276086677700915.md) -- Monthly PnL, fee and rebate totals for a tennis-only wallet (tables in the attached image)
- [raw/WildTraderB-2128757612770710011.md](../raw/WildTraderB-2128757612770710011.md) -- Wallet persistence, copy-trading loss, and the chart crediting the 668 addresses
- [raw/WildTraderB-2130564493252215112.md](../raw/WildTraderB-2130564493252215112.md) -- Correction from 1,668 to 668 addresses; rebate and decay figures
- [raw/herman_m8-2130380787350466893.md](../raw/herman_m8-2130380787350466893.md) -- Monthly results of two high-volume crypto wallets
- [raw/jasperbellx-2125289953483698663.md](../raw/jasperbellx-2125289953483698663.md) -- The open-sourced maker bot
- [raw/gaserdgg-2130949959415480371.md](../raw/gaserdgg-2130949959415480371.md) -- Launch of the S&P Kalshi basketball indices
- [raw/herman_m8-2132225127739765163.md](../raw/herman_m8-2132225127739765163.md) -- A crypto strike wallet that has lost money in 2026. The post's wallet link carries a referral code

## Related
- [data-infrastructure-production-systems.md](data-infrastructure-production-systems.md) -- The production systems and infrastructure that institutional competitors deploy
- [Tennis In-Play Two-Sided Trading](tennis-in-play-two-sided-trading.md) -- Monthly PnL and fee/rebate split of a niche sports bot, set against the decay narrative
- [Latency Arbitrage Bots on Polymarket](latency-arbitrage-bots.md) -- Edge-compression data (12s to 2.7s) that corroborates the timeline here
- [Polymarket Making & Trading Strategies](polymarket-trading-strategies.md) -- The maker strategies whose economics this competition shapes
- [Fees, Rebates and Who Keeps the Spread](fees-rebates-and-who-keeps-the-spread.md) -- Rebate tiers since 2026-11-20 and reward minimums; records a contradiction with the moat section here [Source: generated exploration 2026-12-04]
- [Choosing a Niche by Learning Rate and Reachable Size](niche-selection-by-learning-rate.md) -- Where a small account can gather evidence; records a tension with the concentration figures here [Source: generated exploration 2026-12-04]
- [Short-Cycle Crypto Markets](short-cycle-crypto-markets.md) -- Where the lasting winners are concentrated
- [Quoting Mechanics for a Polymarket Maker](quoting-mechanics-for-makers.md) -- How the open-sourced bot works
- [Weather Trading & Data-Driven Bots](weather-trading-bots.md) -- A niche where the reported edge may have decayed
- [Crypto Strike Markets: Above, Touch and Range Contracts](crypto-strike-markets.md) -- A 40-month record that turned negative in 2026

## Open Questions
- What is the precise market share breakdown between Jump, DRW, SIG, and unattributed algorithmic accounts on Polymarket as of 2026?
- Has the "Account88888" strategy continued to be profitable beyond the initial 25-day window, or did its returns also compress?
- What is the current survival rate for new market-making bots entering the Polymarket ecosystem?
- How does the $12M annual reward pool compare to total market-making profits, and does it represent the majority of margin for smaller participants?
- Was the early maker income of $700–800 a day spread, rewards or both? Two sources describe it differently.
