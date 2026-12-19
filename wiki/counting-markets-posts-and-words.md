---
title: "Counting Markets: Posts and Spoken Words"
type: wiki
tags: [polymarket, social-media, mention-markets, market-making, probability-modeling, wallet-analysis, ai-agents]
status: draft
sources: [raw/herman_m8-2132942830003712487.md, raw/herman_m8-2133302499855479061.md, raw/danielsapkota-2132886581056835614.md, raw/0xSurferX-2129593585817243716.md]
source_count: 4
last_compiled: 2026-12-19
---

# Counting Markets: Posts and Spoken Words

Some Polymarket markets ask for a count: how many times Elon Musk will post this week, or whether a speaker will say "corn" at a rally. Three sources describe traders who made money in them, and credit prices worked out from past behavior. Two are other people's wallets, where that explanation is the post author's guess. They are reported at +$145,969 and +$127,103 after fees, across everything they trade. The first put 95.2% of the money in its closed positions into Musk post counts. The second's closed positions made $96.5K on words and $54.6K on other markets, before fees. The third is a maker who says an AI-built quoter earned "a few grand". [Source: herman_m8-2132942830003712487.md; image 2132942830003712487_0.png; herman_m8-2133302499855479061.md; image 2133302499855479061_2.png; danielsapkota-2132886581056835614.md]

## How These Markets Pay

- **Post counts.** The possible totals are cut into ranges, called brackets, such as 120–139 and 140–159. Each bracket is its own contract and pays $1 if the final count lands in it. Most windows last two to seven days. [Source: image 2132942830003712487_0.png]
- **Word markets.** Each word is a contract that pays $1 if the speaker says it at least once, or at least a stated number of times. In the one wallet studied here, 384 of 490 word events were Donald Trump's. It also traded markets on Fed chairs, sports announcers and others. [Source: herman_m8-2133302499855479061.md; image 2133302499855479061_2.png]

## Pricing a Count

The simplest model is the Poisson distribution. It assumes events arrive at a steady average rate, and it needs only that rate, the time left and the count so far. For a single word, the chance of hearing it at least once is `1 − e^(−rate × time left)`. @herman_m8 uses this model to explain both wallets and calls it "our reconstruction". The wallets' real models are unknown. [Source: image 2132942830003712487_0.png; image 2133302499855479061_2.png]

**A steady rate is too simple for posts.** @danielsapkota found that people are predictable in when they post and very inconsistent in how much. The quoter therefore used a negative binomial distribution, which lets the rate itself vary and gives more weight to very low and very high totals. [Source: danielsapkota-2132886581056835614.md] @herman_m8's note says the same of Musk: real posting comes in bursts, so unlikely brackets are priced too low. [Source: image 2132942830003712487_0.png]

**Compiler analysis.** The note prints the Poisson formula and then explains the profit by posting that a Poisson model does not capture. Someone who priced the outer brackets with the printed formula would undervalue them too.

## A Wallet That Trades the Musk Brackets

"bipbipbop" made 516,712 fills between 16 November 2025 and 14 December 2026, and 95.2% of the money in its closed positions went into 258 Musk post-count events. These are real trades by somebody else's wallet, taken from public data by @herman_m8 and not checked here. [Source: herman_m8-2132942830003712487.md; image 2132942830003712487_0.png]

| Item | Amount |
|---|---|
| Trading profit | +$165,317 |
| Fees, after $70,898 of refunds | −$52,678 |
| Rebates and liquidity rewards | +$33,330 |
| Profit after fees | +$145,969 |

Twelve of 14 calendar months were positive after fees, and the largest fall from a peak was $11,379. [Source: image 2132942830003712487_0.png]

**By entry price, before fees, all markets.** The return is computed here. [Source: image 2132942830003712487_0.png]

| Entry price | Positions | Closed in profit | Money used | Profit | Return |
|---|---|---|---|---|---|
| 95¢ and up | 3,431 | 2,331 | $7.66M | −$139.5K | −1.8% |
| 20–95¢ | 2,146 | 1,364 | $5.36M | +$19.6K | +0.4% |
| 5–20¢ | 637 | 303 | $0.21M | +$42.5K | about +20% |
| Under 5¢ | 1,458 | 911 | $68.2K | +$195.6K | +287% |

In the Musk markets, Yes positions made $379.0K and No positions lost $254.3K. The note calls the No side the cost of quoting every bracket: when the count lands in a bracket where the wallet holds No, about 95¢ a share is gone. [Source: image 2132942830003712487_0.png]

**Compiler analysis.**

- **The cheap trades may not stand on their own.** The gains under 5¢ and the losses at 95¢ and up come from one book that trades every bracket. The post names the loss as "the catch", but it is larger than the wallet's profit before fees on all closed positions, $118,200.
- **Most cheap positions were not winning tickets.** Of those bought under 5¢, 62% closed in profit. Tokens that cheap rarely pay $1, so most were probably sold after a rise.
- **A figure does not fit.** The note reports a $6,814 gain on one bracket in May. The wallet's profile shows a biggest win of $4,936.73. [Source: image 2132942830003712487_0.png; image 2132942830003712487_2.jpg] The profile may count wins differently.
- **The label is the author's.** Nothing in the post links the wallet to the firm Two Sigma.

## A Maker Outside the Musk Markets

@danielsapkota asked the AI coding agent Codex in July 2026 to build a market-making strategy from a database of trades, order books, social posts and news. The target was to match the order book's accuracy without looking at the book. Most categories turned out to be priced well. Post-count markets on people other than Musk were an exception: other makers there only outbid each other and had no price of their own. [Source: danielsapkota-2132886581056835614.md]

**What it earned.** The author reports "a few grand" of real money, and second place among 2,700 wallets by shares traded in four of these markets. [Source: danielsapkota-2132886581056835614.md] A profit chart labeled "DEFIANCE-EXPERIMENT" runs from about −$1,400 in early August to a peak near $5,400 in October, and ends at $4,550. [Source: image 2132886581056835614_0.jpg]

**How it improved.** A maker can check each fill by seeing where the price stands a minute later. In the first week of August the bot lost $2.75 within 60 seconds for every $100 of orders filled. The author fed those fills back into the system and says the cost was $0.70 two weeks later. [Source: danielsapkota-2132886581056835614.md]

**Compiler analysis.**

- The chart attached to the post does not reach $0.70. It shows a 14-day weighted average that falls from about $2.75 on 8 August to about $0.85 on 23 August, then rises to about $0.98 on 28 August. [Source: image 2132886581056835614_1.jpg] The $0.70 may be a figure without averaging.
- The cost was still a loss after one minute. The profit must come from the spread, from later price moves or settlement, or from rewards. The post does not say which. One reader makes a similar objection. [Source: danielsapkota-2132886581056835614.md, reply by @syrupfund]
- A lower cost can also come from quoting wider or less often. The post gives no trading volume over time.
- The profit chart ends in October, and the post of 15 December does not mention later results. The author is promoting a trading platform.

A reader expects the edge to shrink once more bots quote these markets. The author agrees that the bot has to keep adapting. [Source: danielsapkota-2132886581056835614.md, with a reply by @grimhorn_sonar]

## A Wallet That Buys Words

"Quarrelsome-Branch" has traded since September 2024. @herman_m8 reports +$127,103 after fees to 15 December 2026, with all 28 calendar months positive and a largest fall of $2,117. These are real trades by somebody else's wallet and were not checked here. [Source: herman_m8-2133302499855479061.md; image 2133302499855479061_2.png]

| Closed positions | Positions | Profit before fees |
|---|---|---|
| Words, Donald Trump | 2,421 | +$79,696 |
| Words, sports announcers | 197 | +$9,283 |
| Words, Fed chairs | 94 | +$2,867 |
| Words, others | 227 | +$4,630 |
| Everything else: awards, Google's "Year in Search", geopolitics | 1,572 | +$54.6K |

[Source: image 2133302499855479061_2.png]

**Word markets by entry price, before fees.** The return is computed here. [Source: image 2133302499855479061_2.png]

| Entry price | Positions | Closed in profit | Money used | Profit | Return |
|---|---|---|---|---|---|
| 90¢ and up | 120 | 107 | $49.7K | +$0.7K | +1% |
| 70–90¢ | 176 | 144 | $39.0K | +$5.4K | +14% |
| 40–70¢ | 918 | 702 | $85.8K | +$33.3K | +39% |
| 10–40¢ | 1,366 | 781 | $60.5K | +$50.6K | +84% |
| Under 10¢ | 359 | 102 | $4.8K | +$6.6K | +138% |

The author's reading is that people price a word by how likely it sounds, while old transcripts show it is said more often. The sizes are small: the median word position is $30. The worst one lost $514. [Source: image 2133302499855479061_2.png]

**One example.** At a Nebraska rally in October 2026, "Corn" fell from 50¢ to 6¢ during the speech while the wallet kept buying. It paid 20.8¢ on average, put in $622 and made $2,267. [Source: image 2133302499855479061_2.png] This is a trade picked because it worked. Buying more as the price falls loses the whole stake when the word is never said.

**Compiler analysis.**

- **The headline credits too much to speeches.** Word markets made $96.5K of the $151.1K earned on closed positions, or 64%. Trump's words alone made 53%.
- **The closed positions add up to more than the total.** $151.1K is about $26,000 above the profile's trading profit of $124,928. Open positions, worth $114.8K on the profile, may be standing at a loss. [Source: image 2133302499855479061_2.png; image 2133302499855479061_0.jpg]
- **This wallet's stakes were small.** Over 28 months its closed word positions took $239.7K in total, about $490 an event. The note calls size the wallet's risk control, so this does not show how much money word markets could absorb. [Source: herman_m8-2133302499855479061.md; image 2133302499855479061_2.png]

## What the Three Records Do and Do Not Show

**Compiler analysis.**

- **Where they agree.** All three are explained by a price built from past counts. Only @danielsapkota describes their own method. For the two wallets it is @herman_m8's guess. Both wallets made their best returns on cheap contracts. That is the opposite of several data sets in [Order Caps Choose the Price Band](order-caps-choose-the-price-band.md).
- **How they were chosen.** Both wallets were picked because they won, and the third account comes from the trader. None of the three shows how many people tried the same thing and lost.
- **Evidence builds slowly.** The wallets traded about four or five events a week each. One final count settles every bracket in a post-count event. Words in one speech settle separately but are probably related, so counting each one as an independent bet would overstate the evidence. See [Choosing a Niche by Learning Rate and Reachable Size](niche-selection-by-learning-rate.md).
- **Fees differ by period.** The taker rate on word markets fell from 0.04 to 0.01 on 20 November 2026. Polymarket extended fees to nearly all categories only on 30 March 2026. If word markets were among those added then, about 19 of the word wallet's 28 months carried no taker fee, and at most about eight fall under the 0.04 rate. The table is in [Fees, Rebates and Who Keeps the Spread](fees-rebates-and-who-keeps-the-spread.md). [Source: 0xSurferX-2129593585817243716.md; outputs/explore-2026-12-04-data/web-research-brief.md]

## Sources

- [raw/herman_m8-2132942830003712487.md](../raw/herman_m8-2132942830003712487.md) -- Record of the Musk post-count wallet "bipbipbop", in the attached note. The post's wallet link carries a referral code
- [raw/herman_m8-2133302499855479061.md](../raw/herman_m8-2133302499855479061.md) -- Record of the word-market wallet "Quarrelsome-Branch", in the attached note. The post's wallet link carries a referral code
- [raw/danielsapkota-2132886581056835614.md](../raw/danielsapkota-2132886581056835614.md) -- An AI-built maker in post-count markets, its count model and its cost per fill. The post promotes the author's trading platform
- [raw/0xSurferX-2129593585817243716.md](../raw/0xSurferX-2129593585817243716.md) -- The taker rate on word markets before and after 20 November 2026. The post promotes the author's arbitrage bot guide
- [outputs/explore-2026-12-04-data/web-research-brief.md](../outputs/explore-2026-12-04-data/web-research-brief.md) -- The date fees were extended to nearly all categories

## Related

- [Order Caps Choose the Price Band](order-caps-choose-the-price-band.md) -- Evidence for and against cheap tokens elsewhere
- [Quoting Mechanics for a Polymarket Maker](quoting-mechanics-for-makers.md) -- How a maker places quotes around a fair price
- [Choosing a Niche by Learning Rate and Reachable Size](niche-selection-by-learning-rate.md) -- How slowly a few events a week build evidence
- [Fees, Rebates and Who Keeps the Spread](fees-rebates-and-who-keeps-the-spread.md) -- Fee rates by category and rebate shares by wallet
- [Simulation & Probability Modeling for Prediction Markets](simulation-and-probability-modeling.md) -- Other ways to turn a model into a price
- [Autoresearch & AI Agent Optimization for Trading](autoresearch-and-ai-agents.md) -- AI agents that improve a strategy against a score
- [Buying Nearly Decided Outcomes](buying-nearly-decided-outcomes.md) -- Contracts bought at 95¢ and above in other markets
- [Data Infrastructure & Production Trading Systems](data-infrastructure-production-systems.md) -- Checking a wallet's tables against its profile
- [Polymarket Making & Trading Strategies](polymarket-trading-strategies.md) -- These results beside other strategies
- [Crypto Strike Markets: Above, Touch and Range Contracts](crypto-strike-markets.md) -- Ladders of contracts on a price instead of a count

## Open Questions

- Does a negative binomial model beat the market price on Musk's post counts, or only in markets that fewer people watch?
- What would "bipbipbop" have earned without rebates, rewards and fee refunds?
- How much is Quarrelsome-Branch's open book really worth, and what does it hold?
- Did @danielsapkota's bot stay profitable after October 2026?
- What exactly counts as a post, or as saying a word, in the venue's rules?
